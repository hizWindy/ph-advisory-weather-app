"""Rain classification rules for hourly weather forecasts."""

from collections.abc import Iterable, Mapping, Sequence
import math
from typing import Any

RAINY_THRESHOLD = 60

_RAIN_CHANCE_KEYS = (
    "precipitation_probability",
    "rain_chance",
    "chance_percent",
)


def is_rainy(rain_chance: int | float | None) -> bool:
    """Return True when rain_chance meets or exceeds RAINY_THRESHOLD."""
    if rain_chance is None or isinstance(rain_chance, bool):
        return False
    if not isinstance(rain_chance, (int, float)) or not math.isfinite(rain_chance):
        return False
    return rain_chance >= RAINY_THRESHOLD


def _extract_rain_chance(hour: Any) -> Any:
    """Extract the rain probability value from an hour entry, or return None."""
    if isinstance(hour, Mapping):
        for key in _RAIN_CHANCE_KEYS:
            if key in hour:
                return hour[key]
        return None
    return hour


def _rainy_hours_from_columnar(hours: Mapping[str, Any]) -> list[dict[str, Any]]:
    """Extract rainy hour dicts from an Open-Meteo style columnar mapping."""
    times = hours.get("time")
    if not isinstance(times, Sequence) or isinstance(times, (str, bytes)):
        return []

    rain_key = next(
        (
            key
            for key in _RAIN_CHANCE_KEYS
            if isinstance(hours.get(key), Sequence)
            and not isinstance(hours.get(key), (str, bytes))
        ),
        None,
    )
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
