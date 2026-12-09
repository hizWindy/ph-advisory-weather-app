"""Rain and heat classification rules for hourly weather forecasts."""

from collections.abc import Iterable, Iterator, Mapping, Sequence
from datetime import datetime, time as dt_time
import math
import re
from typing import Any

RAINY_THRESHOLD = 60

HEAT_MAG_INGAT_THRESHOLD = 33
HEAT_DELIKADO_THRESHOLD = 42

HEAT_LEVEL_OK = "OK"
HEAT_LEVEL_MAG_INGAT = "Mag-ingat"
HEAT_LEVEL_DELIKADO = "Delikado"

DAY_HEAT_START_HOUR = 8
DAY_HEAT_END_HOUR = 17

_RAIN_CHANCE_KEYS = (
    "precipitation_probability",
    "rain_chance",
    "chance_percent",
)

_FEELS_LIKE_KEYS = (
    "apparent_temperature",
    "feels_like",
)

_TIME_KEYS = (
    "time",
    "timestamp",
    "hour",
)

_TWELVE_HOUR_RE = re.compile(
    r"^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(am|pm)$",
    re.IGNORECASE,
)
_TWENTY_FOUR_HOUR_RE = re.compile(
    r"^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:[Zz]|[+-]\d{2}:?\d{2})?$"
)


def _is_finite_number(value: Any) -> bool:
    """Return True when value is a finite int or float (excluding bool)."""
    return (
        not isinstance(value, bool)
        and isinstance(value, (int, float))
        and math.isfinite(value)
    )


def _extract_field(
    entry: Any,
    keys: tuple[str, ...],
    *,
    fallback_scalar: bool = False,
) -> Any:
    """Extract the first matching key from a mapping entry, or None."""
    if isinstance(entry, Mapping):
        for key in keys:
            if key in entry:
                return entry[key]
        return None
    return entry if fallback_scalar else None


def _find_sequence_key(mapping: Mapping[str, Any], keys: tuple[str, ...]) -> str | None:
    """Return the first key whose value in mapping is a non-string Sequence."""
    return next(
        (
            key
            for key in keys
            if isinstance(mapping.get(key), Sequence)
            and not isinstance(mapping.get(key), (str, bytes))
        ),
        None,
    )


def is_rainy(rain_chance: int | float | None) -> bool:
    """Return True when rain_chance meets or exceeds RAINY_THRESHOLD."""
    if not _is_finite_number(rain_chance):
        return False
    return rain_chance >= RAINY_THRESHOLD


def _extract_rain_chance(hour: Any) -> Any:
    """Extract the rain probability value from an hour entry, or return None."""
    return _extract_field(hour, _RAIN_CHANCE_KEYS, fallback_scalar=True)


def _rainy_hours_from_columnar(hours: Mapping[str, Any]) -> list[dict[str, Any]]:
    """Extract rainy hour dicts from an Open-Meteo style columnar mapping."""
    times = hours.get("time")
    if not isinstance(times, Sequence) or isinstance(times, (str, bytes)):
        return []

    rain_key = _find_sequence_key(hours, _RAIN_CHANCE_KEYS)
    if rain_key is None:
        return []

    return [
        {"time": timestamp, rain_key: chance}
        for timestamp, chance in zip(times, hours[rain_key])
        if is_rainy(chance)
    ]


def rainy_hours(hours: Iterable[Any] | Mapping[str, Any] | None) -> list[Any]:
    """Return the rainy hours of a day based on RAINY_THRESHOLD."""
    if hours is None or isinstance(hours, (str, bytes)):
        return []

    if isinstance(hours, Mapping):
        if "time" in hours:
            return _rainy_hours_from_columnar(hours)
        return [hour for hour, chance in hours.items() if is_rainy(chance)]

    return [hour for hour in hours if is_rainy(_extract_rain_chance(hour))]


def heat_level(feels_like: int | float | None) -> str | None:
    """Classify feels-like temperature (°C) into OK, Mag-ingat, or Delikado."""
    if not _is_finite_number(feels_like):
        return None
    if feels_like >= HEAT_DELIKADO_THRESHOLD:
        return HEAT_LEVEL_DELIKADO
    if feels_like >= HEAT_MAG_INGAT_THRESHOLD:
        return HEAT_LEVEL_MAG_INGAT
    return HEAT_LEVEL_OK


def _parse_hour_minute(value: Any) -> tuple[int, int] | None:
    """Parse an hour/timestamp value into a (hour, minute) 24-hour tuple."""
    if isinstance(value, (datetime, dt_time)):
        return (value.hour, value.minute)

    if isinstance(value, int) and not isinstance(value, bool):
        return (value, 0) if 0 <= value <= 23 else None

    if not isinstance(value, str):
        return None

    text = value.strip()
    if not text:
        return None

    match = _TWELVE_HOUR_RE.match(text)
    if match:
        hour_num = int(match.group(1))
        minute_num = int(match.group(2) or 0)
        if 1 <= hour_num <= 12 and 0 <= minute_num <= 59:
            meridiem = match.group(3).lower()
            hour_24 = (hour_num % 12) + (12 if meridiem == "pm" else 0)
            return (hour_24, minute_num)
        return None

    match = _TWENTY_FOUR_HOUR_RE.match(text)
    if match:
        hour_num = int(match.group(1))
        minute_num = int(match.group(2))
        if 0 <= hour_num <= 23 and 0 <= minute_num <= 59:
            return (hour_num, minute_num)
        return None

    # Require a time separator so bare ISO dates (YYYY-MM-DD) are not treated as 00:00.
    if "T" in text or "t" in text or " " in text:
        try:
            parsed = datetime.fromisoformat(text)
        except ValueError:
            return None
        return (parsed.hour, parsed.minute)

    return None


def _is_daytime_hour(value: Any) -> bool:
    """Return True when value falls between 8:00 AM and 5:00 PM inclusive."""
    parsed = _parse_hour_minute(value)
    if parsed is None:
        return False
    return (DAY_HEAT_START_HOUR, 0) <= parsed <= (DAY_HEAT_END_HOUR, 0)


def _iter_hour_feels_like(
    hours: Iterable[Any] | Mapping[str, Any] | None,
) -> Iterator[tuple[Any, Any]]:
    """Yield (timestamp, feels_like) pairs from supported hourly forecast shapes."""
    if hours is None or isinstance(hours, (str, bytes)):
        return

    if isinstance(hours, Mapping):
        time_key = _find_sequence_key(hours, _TIME_KEYS)
        if time_key is not None:
            feels_key = _find_sequence_key(hours, _FEELS_LIKE_KEYS)
            if feels_key is not None:
                yield from zip(hours[time_key], hours[feels_key])
            return
        if any(key in hours for key in _TIME_KEYS):
            # Single-hour mapping (or malformed columnar mapping with scalar time).
            yield (
                _extract_field(hours, _TIME_KEYS),
                _extract_field(hours, _FEELS_LIKE_KEYS),
            )
            return
        yield from hours.items()
        return

    for entry in hours:
        if isinstance(entry, Mapping):
            yield (
                _extract_field(entry, _TIME_KEYS),
                _extract_field(entry, _FEELS_LIKE_KEYS),
            )


def day_heat_level(hours: Iterable[Any] | Mapping[str, Any] | None) -> str | None:
    """Return the heat level for the hottest hour between 8:00 AM and 5:00 PM."""
    daytime_temps = [
        temp
        for timestamp, temp in _iter_hour_feels_like(hours)
        if _is_daytime_hour(timestamp) and _is_finite_number(temp)
    ]
    if not daytime_temps:
        return None
    return heat_level(max(daytime_temps))
