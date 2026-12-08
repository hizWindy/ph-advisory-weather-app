"""Forecast retrieval and 7-day summary aggregation for GET /forecast."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable, Mapping, Sequence
from datetime import datetime, timedelta, timezone, tzinfo
import math
from pathlib import Path
import sys
from typing import Any
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.rules import is_rainy, rainy_hours

# Ensure backend/ is importable so scripts.fetch_forecast resolves regardless of cwd.
_BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from scripts import fetch_forecast as fetch_forecast_script  # noqa: E402

FORECAST_DAYS = 7
STALE_AFTER = timedelta(hours=3)

HEAT_MAG_INGAT_THRESHOLD = 33
HEAT_DELIKADO_THRESHOLD = 42
HEAT_LEVEL_OK = "OK"
HEAT_LEVEL_MAG_INGAT = "Mag-ingat"
HEAT_LEVEL_DELIKADO = "Delikado"

DAY_HEAT_START_MINUTE = 8 * 60
DAY_HEAT_END_MINUTE = 17 * 60

_TIME_KEYS = ("time", "forecast_time", "timestamp")
_TEMP_KEYS = ("temperature_2m", "temperature")
_FEELS_LIKE_KEYS = ("apparent_temperature", "feels_like")
_RAIN_KEYS = ("precipitation_probability", "rain_chance", "chance_percent")
_CONTAINER_KEYS = ("hourly", "forecasts", "rows", "hours", "data")


class CityNotFoundError(LookupError):
    """Raised when a requested city ID or name does not exist in cities.json."""


class ForecastUnavailableError(RuntimeError):
    """Raised when forecast data cannot be retrieved or parsed."""


def _is_finite_number(value: Any) -> bool:
    """Return True when value is a finite int or float (excluding bool)."""
    return (
        not isinstance(value, bool)
        and isinstance(value, (int, float))
        and math.isfinite(value)
    )


def _first_present(mapping: Mapping[str, Any], keys: tuple[str, ...]) -> Any:
    """Return the first key present in mapping whose value is not None."""
    for key in keys:
        if key in mapping and mapping[key] is not None:
            return mapping[key]
    return None


def _first_sequence(mapping: Mapping[str, Any], keys: tuple[str, ...]) -> Sequence[Any] | None:
    """Return the first non-string Sequence found for any key in mapping."""
    for key in keys:
        value = mapping.get(key)
        if isinstance(value, Sequence) and not isinstance(value, (str, bytes)):
            return value
    return None


def _classify_heat(feels_like: float | None) -> str | None:
    """Map a feels-like temperature (°C) to OK, Mag-ingat, or Delikado."""
    if not _is_finite_number(feels_like):
        return None
    if feels_like >= HEAT_DELIKADO_THRESHOLD:
        return HEAT_LEVEL_DELIKADO
    if feels_like >= HEAT_MAG_INGAT_THRESHOLD:
        return HEAT_LEVEL_MAG_INGAT
    return HEAT_LEVEL_OK


def _resolve_timezone(tz_name: str | None) -> tzinfo | None:
    """Resolve an IANA timezone name, falling back to fixed UTC+8 for Asia/Manila."""
    if not tz_name:
        return None
    try:
        return ZoneInfo(tz_name)
    except ZoneInfoNotFoundError:
        if tz_name == "Asia/Manila":
            return timezone(timedelta(hours=8), name="Asia/Manila")
        return None


def _parse_datetime(value: Any, local_tz: tzinfo | None) -> tuple[str, str, int, int] | None:
    """Extract (iso_str, date_str, hour, minute) in local time from a timestamp."""
    if isinstance(value, datetime):
        dt = value.astimezone(local_tz) if value.tzinfo and local_tz else value
        return (
            dt.isoformat(timespec="minutes"),
            dt.strftime("%Y-%m-%d"),
            dt.hour,
            dt.minute,
        )

    if not isinstance(value, str):
        return None

    text = value.strip()
    if len(text) < 10:
        return None

    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        # Handle bare YYYY-MM-DD strings if encountered without a time component.
        return (text, text[:10], 0, 0) if len(text) == 10 else None

    if dt.tzinfo is not None and local_tz is not None:
        dt = dt.astimezone(local_tz)
        return (
            dt.isoformat(timespec="minutes"),
            dt.strftime("%Y-%m-%d"),
            dt.hour,
            dt.minute,
        )

    return (
        text,
        dt.strftime("%Y-%m-%d"),
        dt.hour,
        dt.minute,
    )


def _parse_fetched_at(value: Any) -> datetime | None:
    """Parse a fetched_at datetime or ISO string into a UTC-aware datetime."""
    if isinstance(value, datetime):
        return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)
    if isinstance(value, str) and value.strip():
        try:
            dt = datetime.fromisoformat(value.strip())
        except ValueError:
            return None
        return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)
    return None


def _determine_stale(payload: Any, rows: Sequence[Mapping[str, Any]], now: datetime | None = None) -> bool:
    """Determine whether the forecast data should be marked as stale."""
    if isinstance(payload, Mapping) and isinstance(payload.get("stale"), bool):
        return payload["stale"]

    fetched_candidates: list[datetime] = []
    if isinstance(payload, Mapping) and payload.get("fetched_at") is not None:
        parsed = _parse_fetched_at(payload["fetched_at"])
        if parsed is not None:
            fetched_candidates.append(parsed)

    for row in rows:
        parsed = _parse_fetched_at(row.get("fetched_at"))
        if parsed is not None:
            fetched_candidates.append(parsed)

    if not fetched_candidates:
        return False

    reference_now = now or datetime.now(timezone.utc)
    oldest_fetch = min(fetched_candidates)
    return (reference_now - oldest_fetch) > STALE_AFTER


def _columnar_to_rows(columnar: Mapping[str, Any]) -> list[dict[str, Any]]:
    """Convert an Open-Meteo columnar hourly mapping into a list of hour dicts."""
    times = _first_sequence(columnar, _TIME_KEYS)
    if times is None:
        return []

    temps = _first_sequence(columnar, _TEMP_KEYS) or []
    feels_like = _first_sequence(columnar, _FEELS_LIKE_KEYS) or []
    rain_chances = _first_sequence(columnar, _RAIN_KEYS) or []

    rows: list[dict[str, Any]] = []
    for idx, timestamp in enumerate(times):
        rows.append(
            {
                "time": timestamp,
                "temperature_2m": temps[idx] if idx < len(temps) else None,
                "apparent_temperature": feels_like[idx] if idx < len(feels_like) else None,
                "precipitation_probability": rain_chances[idx] if idx < len(rain_chances) else None,
            }
        )
    return rows


def _normalize_raw_forecast(raw: Any) -> tuple[list[dict[str, Any]], bool]:
    """Normalize MJ's get_forecast() or fetch_forecast() output into (rows, stale)."""
    explicit_stale: bool | None = None
    payload = raw

    if isinstance(raw, tuple) and len(raw) == 2 and isinstance(raw[1], bool):
        payload, explicit_stale = raw

    rows: list[dict[str, Any]] = []
    if isinstance(payload, Mapping):
        container = _first_present(payload, _CONTAINER_KEYS)
        if isinstance(container, Mapping):
            rows = _columnar_to_rows(container)
        elif isinstance(container, Iterable) and not isinstance(container, (str, bytes)):
            rows = [dict(item) for item in container if isinstance(item, Mapping)]
        elif _first_sequence(payload, _TIME_KEYS) is not None:
            rows = _columnar_to_rows(payload)
    elif isinstance(payload, Iterable) and not isinstance(payload, (str, bytes)):
        rows = [dict(item) for item in payload if isinstance(item, Mapping)]
    else:
        raise ForecastUnavailableError("Unexpected forecast data format.")

    stale = explicit_stale if explicit_stale is not None else _determine_stale(payload, rows)
    return rows, stale


def resolve_city(city_query: str) -> dict[str, Any]:
    """Resolve a city ID or name from cities.json, raising CityNotFoundError if absent."""
    needle = city_query.strip()
    if not needle:
        raise CityNotFoundError(f"City '{city_query}' was not found.")

    city = fetch_forecast_script.get_city_by_id(needle.lower())
    if city is not None:
        return city

    cities_path = getattr(fetch_forecast_script, "CITY_LIST_PATH", None)
    if cities_path and Path(cities_path).exists():
        import json

        with Path(cities_path).open("r", encoding="utf-8") as file:
            cities = json.load(file)
        lowered = needle.lower()
        for entry in cities:
            if not isinstance(entry, Mapping):
                continue
            if (
                str(entry.get("id", "")).lower() == lowered
                or str(entry.get("name", "")).lower() == lowered
            ):
                return dict(entry)

    raise CityNotFoundError(f"City with id or name '{city_query}' was not found.")


def get_forecast(city: str | Mapping[str, Any]) -> dict[str, Any]:
    """Call MJ's get_forecast() if present, else fall back to fetch_forecast()."""
    city_record = resolve_city(city) if isinstance(city, str) else dict(city)

    mj_get_forecast = getattr(fetch_forecast_script, "get_forecast", None)
    if callable(mj_get_forecast):
        return mj_get_forecast(city_record["id"])

    hourly = fetch_forecast_script.fetch_forecast(city_record)
    return {"hourly": hourly, "stale": False}


def _summarize_day(date_str: str, entries: list[dict[str, Any]]) -> dict[str, Any]:
    """Compute high, low, max_rain_chance, rainy_hours, and heat_level for one day."""
    temps = [entry["temp"] for entry in entries if _is_finite_number(entry["temp"])]
    rain_chances = [entry["rain"] for entry in entries if _is_finite_number(entry["rain"])]
    daytime_feels_like = [
        entry["feels_like"]
        for entry in entries
        if _is_finite_number(entry["feels_like"])
        and DAY_HEAT_START_MINUTE <= entry["minute_of_day"] <= DAY_HEAT_END_MINUTE
    ]

    rain_entries = [
        {
            "time": entry["iso_time"],
            "precipitation_probability": entry["rain"],
        }
        for entry in entries
    ]

    return {
        "date": date_str,
        "high": max(temps) if temps else None,
        "low": min(temps) if temps else None,
        "max_rain_chance": max(rain_chances) if rain_chances else None,
        "rainy_hours": rainy_hours(rain_entries),
        "heat_level": _classify_heat(max(daytime_feels_like)) if daytime_feels_like else None,
    }


def build_seven_day_forecast(city_query: str) -> dict[str, Any]:
    """Fetch forecast data for a city and summarize it into 7 daily entries plus stale."""
    city_record = resolve_city(city_query)
    raw = get_forecast(city_record["id"])
    rows, stale = _normalize_raw_forecast(raw)

    if not rows:
        raise ForecastUnavailableError(
            f"No hourly forecast entries returned for city '{city_record['id']}'."
        )

    local_tz = _resolve_timezone(city_record.get("timezone") or "Asia/Manila")
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)

    for row in rows:
        parsed = _parse_datetime(_first_present(row, _TIME_KEYS), local_tz)
        if parsed is None:
            continue
        iso_time, date_str, hour, minute = parsed
        grouped[date_str].append(
            {
                "iso_time": iso_time,
                "minute_of_day": hour * 60 + minute,
                "temp": _first_present(row, _TEMP_KEYS),
                "feels_like": _first_present(row, _FEELS_LIKE_KEYS),
                "rain": _first_present(row, _RAIN_KEYS),
            }
        )

    sorted_dates = sorted(grouped.keys())[:FORECAST_DAYS]
    if not sorted_dates:
        raise ForecastUnavailableError(
            f"Forecast data for '{city_record['id']}' contained no valid timestamps."
        )

    days = [_summarize_day(date_str, grouped[date_str]) for date_str in sorted_dates]
    return {
        "city": city_record["id"],
        "stale": stale,
        "days": days,
    }


def build_advice_facts(
    city_query: str,
    language: str,
    leave_time: str | None = None,
    return_time: str | None = None,
) -> dict[str, Any]:
    """Build the advice-contract facts from the first available forecast day."""
    city_record = resolve_city(city_query)
    rows, _ = _normalize_raw_forecast(get_forecast(city_record["id"]))
    if not rows:
        raise ForecastUnavailableError(
            f"No hourly forecast entries returned for city '{city_record['id']}'."
        )

    local_tz = _resolve_timezone(city_record.get("timezone") or "Asia/Manila")
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)

    for row in rows:
        parsed = _parse_datetime(_first_present(row, _TIME_KEYS), local_tz)
        if parsed is None:
            continue
        iso_time, date_str, hour, minute = parsed
        grouped[date_str].append(
            {
                "iso_time": iso_time,
                "time": f"{hour:02d}:{minute:02d}",
                "minute_of_day": hour * 60 + minute,
                "temp": _first_present(row, _TEMP_KEYS),
                "feels_like": _first_present(row, _FEELS_LIKE_KEYS),
                "rain": _first_present(row, _RAIN_KEYS),
            }
        )

    if not grouped:
        raise ForecastUnavailableError(
            f"Forecast data for '{city_record['id']}' contained no valid timestamps."
        )

    date_str = min(grouped)
    entries = grouped[date_str]
    rain_by_hour: list[dict[str, Any]] = []
    for entry in entries:
        chance = entry["rain"]
        if not _is_finite_number(chance) or not 0 <= chance <= 100:
            continue
        local_time = datetime.fromisoformat(entry["iso_time"])
        if local_time.tzinfo is None and local_tz is not None:
            local_time = local_time.replace(tzinfo=local_tz)
        rain_by_hour.append(
            {
                "time": local_time.isoformat(timespec="seconds"),
                "chance_percent": chance,
            }
        )

    def rain_at(time_value: str | None) -> int | float | None:
        if time_value is None:
            return None
        for entry in entries:
            chance = entry["rain"]
            if entry["time"] == time_value and _is_finite_number(chance) and 0 <= chance <= 100:
                return chance
        return None

    leave_chance = rain_at(leave_time)
    return_chance = rain_at(return_time)
    heat_level = _summarize_day(date_str, entries)["heat_level"]

    return {
        "city": city_record.get("name", city_record["id"]),
        "date": date_str,
        "language": language,
        "rain_chance_by_hour": rain_by_hour,
        "leave_time": leave_time,
        "rain_chance_at_leave_percent": leave_chance,
        "rainy_at_leave": is_rainy(leave_chance) if leave_chance is not None else None,
        "return_time": return_time,
        "rain_chance_at_return_percent": return_chance,
        "rainy_at_return": is_rainy(return_chance) if return_chance is not None else None,
        "heat_level": heat_level,
    }
