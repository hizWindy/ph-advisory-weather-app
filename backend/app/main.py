import json
import logging
import math
import os
import re
import time
from datetime import datetime, timedelta, timezone, tzinfo
from pathlib import Path
from typing import Any, Dict, List, Optional, Union
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx
from pydantic import BaseModel, Field

from app.ai.payo import make_payo
from app.ai.cache import PayoCache
from app import forecast as forecast_service
from app.forecast import CityNotFoundError, ForecastUnavailableError
from app.rules import is_rainy

# Load environment variables from .env if present
load_dotenv()

# Base directories
BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"
CITIES_FILE = DATA_DIR / "cities.json"

# Track server start time for uptime calculation
SERVER_START_TIME = time.time()
logger = logging.getLogger(__name__)
payo_cache = PayoCache()

# FastAPI application initialization
app = FastAPI(
    title="PH Weather Advisory API",
    description=(
        "FastAPI backend for the Philippine Weather Advisory App. "
        "Provides weather health checks, city catalogs, and weather advisory services."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


def _get_cors_origins() -> List[str]:
    """Return allowed frontend origins, plus any extra origins from env."""
    extra = os.getenv("CORS_ORIGINS") or os.getenv("FRONTEND_ORIGIN") or ""
    extra_origins = [origin.strip() for origin in extra.split(",") if origin.strip()]
    return list(dict.fromkeys([*DEFAULT_CORS_ORIGINS, *extra_origins]))


# Enable CORS for the frontend client (e.g. Vite dev/preview servers)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic Schemas for API Documentation & Validation
class HealthResponse(BaseModel):
    status: str = Field(..., description="System health status", examples=["healthy"])
    timestamp: str = Field(
        ...,
        description="Current server timestamp in ISO 8601 UTC format",
        examples=["2026-11-14T00:00:00Z"],
    )
    uptime: int = Field(
        ..., description="Server running uptime in seconds", examples=[3600]
    )


class City(BaseModel):
    id: str = Field(..., description="Unique city slug identifier", examples=["manila"])
    name: str = Field(..., description="City display name", examples=["Manila"])
    province: Optional[str] = Field(None, description="Province name", examples=["NCR"])
    region: Optional[str] = Field(
        None, description="Administrative region", examples=["National Capital Region"]
    )
    postal_code: Optional[str] = Field(
        None, description="Postal zip code", examples=["1000"]
    )
    latitude: float = Field(..., description="Latitude coordinate", examples=[14.5995])
    longitude: float = Field(..., description="Longitude coordinate", examples=[120.9842])
    timezone: Optional[str] = Field(
        "Asia/Manila", description="IANA Timezone", examples=["Asia/Manila"]
    )


class CitiesResponse(BaseModel):
    cities: List[City] = Field(..., description="List of supported Philippine cities")


class RainyHour(BaseModel):
    time: str = Field(..., description="ISO 8601 timestamp in local city time", examples=["2026-12-02T14:00"])
    precipitation_probability: Union[int, float] = Field(
        ..., description="Precipitation probability percentage (0-100)", examples=[75]
    )


class ForecastDay(BaseModel):
    date: str = Field(..., description="Forecast date in YYYY-MM-DD format", examples=["2026-12-02"])
    high: Optional[Union[int, float]] = Field(None, description="Highest temperature (°C) for the day", examples=[31.1])
    low: Optional[Union[int, float]] = Field(None, description="Lowest temperature (°C) for the day", examples=[24.1])
    max_rain_chance: Optional[Union[int, float]] = Field(
        None, description="Maximum hourly precipitation probability (%) for the day", examples=[75]
    )
    rainy_hours: List[RainyHour] = Field(
        default_factory=list,
        description="Hourly entries where precipitation_probability meets or exceeds 60%",
    )
    heat_level: Optional[str] = Field(
        None,
        description="Daytime (08:00-17:00) peak heat level: OK, Mag-ingat, or Delikado",
        examples=["Mag-ingat"],
    )


class ForecastResponse(BaseModel):
    city: str = Field(..., description="Canonical city slug identifier", examples=["manila"])
    stale: bool = Field(..., description="Whether the forecast data is stale/cached past freshness", examples=[False])
    days: List[ForecastDay] = Field(..., description="7-day summarized forecast entries")


class ErrorResponse(BaseModel):
    detail: str = Field(
        ...,
        description="Human-readable error explanation",
        examples=["City with id or name 'xyz' was not found."],
    )


@app.get("/", tags=["General"])
def read_root():
    """
    API Root endpoint providing service information and helpful navigation links.
    """
    return {
        "message": "Welcome to the PH Weather Advisory API",
        "docs": "/docs",
        "health": "/health",
        "cities": "/cities",
        "forecast": "/forecast",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def get_health():
    """
    Health check endpoint returning service status, current UTC timestamp, and uptime in seconds.
    """
    uptime_seconds = int(time.time() - SERVER_START_TIME)
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    return {
        "status": "healthy",
        "timestamp": now_utc,
        "uptime": uptime_seconds,
    }


@app.get("/cities", response_model=CitiesResponse, tags=["Cities"])
def get_cities():
    """
    Returns the list of Philippine cities loaded from MJ's cities.json.
    """
    if not CITIES_FILE.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Cities configuration file not found at: {CITIES_FILE}",
        )

    try:
        with open(CITIES_FILE, "r", encoding="utf-8") as file:
            cities_data = json.load(file)

        if not isinstance(cities_data, list):
            raise ValueError("cities.json format invalid: expected a JSON array")

        return {"cities": cities_data}
    except Exception as exc:
        logger.error("Failed to read city catalog (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=500,
            detail="Error reading cities data.",
        )


@app.get("/cities/{city_id}", response_model=City, tags=["Cities"])
def get_city_by_id(city_id: str):
    """
    Retrieve details for a specific city by its ID or slug (e.g. 'manila', 'cebu-city', 'davao-city').
    """
    if not CITIES_FILE.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Cities configuration file not found at: {CITIES_FILE}",
        )

    try:
        with open(CITIES_FILE, "r", encoding="utf-8") as file:
            cities_data = json.load(file)

        for city in cities_data:
            if (
                city.get("id") == city_id
                or city.get("name", "").lower() == city_id.lower()
            ):
                return city

        raise HTTPException(
            status_code=404,
            detail=f"City with id or name '{city_id}' was not found.",
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Failed to read city details (%s).", type(exc).__name__)
        raise HTTPException(
            status_code=500,
            detail="Error reading city data.",
        )


@app.get(
    "/forecast",
    response_model=ForecastResponse,
    responses={
        404: {"model": ErrorResponse, "description": "City not found"},
        503: {"model": ErrorResponse, "description": "Forecast service unavailable"},
    },
    tags=["Forecast"],
)
def get_forecast(
    city: str = Query(..., min_length=1, description="City ID or name (e.g. 'manila')"),
):
    """
    Return a 7-day summarized forecast (high, low, max rain chance, rainy hours, heat level, and stale flag) for a city.
    """
    if not city.strip():
        raise HTTPException(
            status_code=422,
            detail="Query parameter 'city' must not be blank.",
        )

    try:
        return forecast_service.build_seven_day_forecast(city)
    except CityNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except (httpx.HTTPError, ForecastUnavailableError, ValueError, OSError) as exc:
        logger.error(
            "Forecast unavailable for city %s (%s).",
            city,
            type(exc).__name__,
        )
        raise HTTPException(
            status_code=503,
            detail="Forecast service is unavailable and no saved forecast is available.",
        )


def _normalize_language(lang: Optional[str]) -> str:
    value = (lang or "fil").strip().lower()
    if value in {"fil", "tl", "taglish"}:
        return "taglish"
    if value in {"en", "eng", "english"}:
        return "english"
    raise HTTPException(status_code=422, detail="Unsupported language.")


_TRAVEL_TIME_ERROR_DETAIL = (
    "leave and return must be valid HH:mm times or ISO 8601 date-times."
)


def _manila_tz() -> tzinfo:
    """Return Asia/Manila timezone, falling back to fixed UTC+8 if tzdata is missing."""
    try:
        return ZoneInfo("Asia/Manila")
    except ZoneInfoNotFoundError:
        return timezone(timedelta(hours=8), name="Asia/Manila")


def _parse_optional_travel_input(
    value: Optional[str],
    manila_tz: Optional[tzinfo] = None,
) -> tuple[Optional[str], Optional[str]]:
    """Parse an optional leave/return parameter into (YYYY-MM-DD, HH:mm) in Asia/Manila."""
    if value is None:
        return None, None
    text = value.strip()
    if not text:
        return None, None
    if re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", text):
        return None, text
    if "T" not in text and "t" not in text and " " not in text:
        raise HTTPException(
            status_code=422,
            detail=_TRAVEL_TIME_ERROR_DETAIL,
        )
    iso_text = f"{text[:-1]}+00:00" if text.endswith(("Z", "z")) else text
    try:
        parsed = datetime.fromisoformat(iso_text)
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=_TRAVEL_TIME_ERROR_DETAIL,
        ) from exc
    try:
        if parsed.tzinfo is not None:
            parsed = parsed.astimezone(manila_tz or _manila_tz())
    except (ValueError, OverflowError) as exc:
        raise HTTPException(status_code=422, detail=_TRAVEL_TIME_ERROR_DETAIL) from exc
    return parsed.date().isoformat(), parsed.strftime("%H:%M")


def _parse_optional_time(value: Optional[str]) -> Optional[str]:
    return _parse_optional_travel_input(value)[1]


def _resolve_travel_dates(
    leave_date: Optional[str], leave_time: Optional[str],
    return_date: Optional[str], return_time: Optional[str],
    today: str,
) -> tuple[str, str, str]:
    """Resolve each leg in Manila time, preserving explicit dates."""
    anchor = leave_date or return_date or today
    resolved_leave = leave_date or anchor
    resolved_return = return_date or anchor
    if leave_time and return_time:
        try:
            if return_time < leave_time:
                if return_date is None:
                    resolved_return = (datetime.fromisoformat(resolved_leave) + timedelta(days=1)).date().isoformat()
                elif leave_date is None:
                    resolved_leave = (datetime.fromisoformat(resolved_return) - timedelta(days=1)).date().isoformat()
        except (ValueError, OverflowError) as exc:
            raise HTTPException(status_code=422, detail=_TRAVEL_TIME_ERROR_DETAIL) from exc
        if (resolved_return, return_time) < (resolved_leave, leave_time):
            raise HTTPException(status_code=422, detail="return must not be before leave.")
    # The existing advice contract describes one day: the departure day,
    # or the return day when departure is omitted. No new required fields.
    date = resolved_leave if leave_time or leave_date else resolved_return
    return date, resolved_leave, resolved_return


def _forecast_timestamp(value: Any) -> Optional[datetime]:
    """Normalize a provider hourly timestamp to Manila, rejecting malformed dates."""
    if not isinstance(value, str) or "T" not in value:
        return None
    try:
        parsed = datetime.fromisoformat(value)
        tz = _manila_tz()
        return parsed.replace(tzinfo=tz) if parsed.tzinfo is None else parsed.astimezone(tz)
    except (ValueError, OverflowError):
        return None


def _valid_rain_probability(value: Any) -> Optional[Union[int, float]]:
    if (
        isinstance(value, bool)
        or not isinstance(value, (int, float))
        or not 0 <= value <= 100
        or not math.isfinite(value)
    ):
        return None
    return value


def _hour_value(hourly: dict[str, Any], date: str, time: str, key: str) -> Any:
    """Use only the requested hourly bucket; do not substitute distant hours."""
    times = hourly.get("time", [])
    values = hourly.get(key, [])
    if not isinstance(times, list) or not isinstance(values, list):
        return None
    for timestamp, value in zip(times, values):
        parsed = _forecast_timestamp(timestamp)
        if parsed is not None and parsed.strftime("%Y-%m-%dT%H:%M") == f"{date}T{time[:2]}:00":
            return value
    return None


def _resolve_city(city_id: str) -> dict[str, Any]:
    if not CITIES_FILE.exists():
        raise HTTPException(status_code=500, detail="Cities configuration file was not found.")
    with open(CITIES_FILE, "r", encoding="utf-8") as file:
        cities = json.load(file)
    if not isinstance(cities, list):
        raise HTTPException(status_code=500, detail="Cities configuration file is invalid.")
    normalized = city_id.strip().lower()
    for city in cities:
        if city.get("id", "").lower() == normalized or city.get("name", "").lower() == normalized:
            return city
    raise HTTPException(status_code=404, detail=f"City '{city_id}' was not found.")


def _get_hourly_forecast(city: dict[str, Any]) -> dict[str, Any]:
    data = forecast_service.get_forecast(city)
    hourly = data.get("hourly") if isinstance(data, dict) else None
    if not isinstance(hourly, dict):
        raise ValueError("Forecast response did not contain hourly data.")
    return hourly


@app.get("/payo", tags=["Advisory"])
def get_payo(
    city: str = Query(..., min_length=1),
    lang: Optional[str] = "fil",
    leave: Optional[str] = None,
    return_: Optional[str] = Query(None, alias="return"),
):
    """
    Build the advice facts, call the advice function, and return text, source and facts.

    `leave` and `return` accept HH:mm or full ISO datetimes.
    """
    if not city.strip():
        raise HTTPException(
            status_code=422,
            detail="Query parameter 'city' must not be blank.",
        )
    manila_tz = _manila_tz()
    city_info = _resolve_city(city)
    language = _normalize_language(lang)
    leave_date, leave_time = _parse_optional_travel_input(leave, manila_tz)
    return_date, return_time = _parse_optional_travel_input(return_, manila_tz)

    date, resolved_leave_date, resolved_return_date = _resolve_travel_dates(
        leave_date, leave_time, return_date, return_time,
        datetime.now(manila_tz).date().isoformat(),
    )

    hourly: dict[str, Any] = {}
    try:
        hourly = _get_hourly_forecast(city_info)
        if not isinstance(hourly, dict):
            hourly = {}
    except Exception as exc:
        logger.warning(
            "Weather data unavailable while creating payo for city %s (%s); using backup facts.",
            city_info["id"],
            type(exc).__name__,
        )
        hourly = {}

    rain_items = []
    times = hourly.get("time", []) if isinstance(hourly, dict) else []
    rain_values = hourly.get("precipitation_probability", []) if isinstance(hourly, dict) else []
    if isinstance(times, list) and isinstance(rain_values, list):
        for index, timestamp in enumerate(times):
            parsed = _forecast_timestamp(timestamp)
            if parsed is not None and parsed.date().isoformat() == date and index < len(rain_values):
                chance = _valid_rain_probability(rain_values[index])
                if chance is not None:
                    rain_items.append({"time": parsed.isoformat(), "chance_percent": chance})

    heat_values = hourly.get("apparent_temperature", []) if isinstance(hourly, dict) else []
    heat_values_for_date = []
    if isinstance(times, list) and isinstance(heat_values, list):
        for index, timestamp in enumerate(times):
            if isinstance(timestamp, str) and timestamp.startswith(date) and index < len(heat_values):
                value = heat_values[index]
                if isinstance(value, (int, float)) and not isinstance(value, bool):
                    heat_values_for_date.append(value)

    if heat_values_for_date:
        feels_like = max(heat_values_for_date)
        if feels_like >= 42:
            heat_level = "Delikado"
        elif feels_like >= 33:
            heat_level = "Mag-ingat"
        else:
            heat_level = "OK"
    else:
        heat_level = "OK"

    leave_rain = _valid_rain_probability(
        _hour_value(hourly, resolved_leave_date, leave_time, "precipitation_probability")
    ) if leave_time else None
    return_rain = _valid_rain_probability(
        _hour_value(hourly, resolved_return_date, return_time, "precipitation_probability")
    ) if return_time else None

    facts = {
        "city": city_info["name"],
        "date": date,
        "language": language,
        "rain_chance_by_hour": rain_items,
        "leave_time": leave_time,
        "rain_chance_at_leave_percent": leave_rain,
        "is_rainy_at_leave": is_rainy(leave_rain) if leave_rain is not None else None,
        "return_time": return_time,
        "rain_chance_at_return_percent": return_rain,
        "is_rainy_at_return": is_rainy(return_rain) if return_rain is not None else None,
        "heat_level": heat_level,
    }

    result = payo_cache.get_or_create(
        facts, make_payo,
        travel_dates=(resolved_leave_date if leave_time else None,
                      resolved_return_date if return_time else None),
    )
    if isinstance(result, dict):
        text = result.get("payo", result.get("text", ""))
        source = result.get("message_source", result.get("source", "backup"))
    else:
        text = str(result)
        source = "ai"
    if not isinstance(text, str) or not text.strip():
        text = (
            "Magdala ng tubig at tignan ang latest forecast bago ka umalis."
            if language == "taglish"
            else "Drink water and check the latest forecast before heading out."
        )
        source = "backup"
    return {
        "text": text,
        "source": source if source in {"ai", "backup"} else "backup",
        "facts": facts,
    }

