import json
import logging
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Union
from zoneinfo import ZoneInfo

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx
from pydantic import BaseModel, Field

from app.ai.payo import make_payo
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
MANILA_TZ = ZoneInfo("Asia/Manila")
logger = logging.getLogger(__name__)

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


def _parse_iso_datetime_to_manila(value: str) -> datetime:
    normalized = value[:-1] + "+00:00" if value.endswith(("Z", "z")) else value
    parsed = datetime.fromisoformat(normalized)
    if parsed.tzinfo is not None:
        return parsed.astimezone(MANILA_TZ)
    return parsed


def _parse_optional_time(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    text = value.strip()
    if not text:
        raise HTTPException(status_code=422, detail="Time values must not be blank.")
    if len(text) >= 16 and "T" in text:
        try:
            parsed = _parse_iso_datetime_to_manila(text)
        except ValueError as exc:
            raise HTTPException(
                status_code=422,
                detail="Time values must be HH:mm or a valid ISO 8601 datetime.",
            ) from exc
        text = parsed.strftime("%H:%M")
    elif not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", text):
        raise HTTPException(
            status_code=422,
            detail="Time values must be HH:mm or a valid ISO 8601 datetime.",
        )
    try:
        hour, minute = (int(part) for part in text.split(":", 1))
        if 0 <= hour <= 23 and 0 <= minute <= 59:
            return f"{hour:02d}:{minute:02d}"
    except (TypeError, ValueError):
        pass
    raise HTTPException(
        status_code=422,
        detail="Time values must be HH:mm or a valid ISO 8601 datetime.",
    )


def _hour_value(hourly: dict[str, Any], date: str, time: str, key: str) -> Any:
    times = hourly.get("time", [])
    values = hourly.get(key, [])
    if not isinstance(times, list) or not isinstance(values, list):
        return None
    target_prefix = f"{date}T{time}"
    for index, timestamp in enumerate(times):
        if isinstance(timestamp, str) and timestamp.startswith(target_prefix):
            if index < len(values):
                return values[index]
    if time:
        wanted_hour = int(time.split(":", 1)[0])
        candidates = []
        for index, timestamp in enumerate(times):
            if isinstance(timestamp, str) and timestamp.startswith(date) and index < len(values):
                try:
                    hour = int(timestamp[11:13])
                    candidates.append((abs(hour - wanted_hour), values[index]))
                except (TypeError, ValueError):
                    continue
        if candidates:
            candidates.sort(key=lambda item: item[0])
            return candidates[0][1]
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

    `leave` and `return` accept an HH:mm time (or an ISO datetime from Week 3 clients).
    """
    if not city.strip():
        raise HTTPException(status_code=422, detail="Query parameter 'city' must not be blank.")
    city_info = _resolve_city(city)
    language = _normalize_language(lang)
    leave_time = _parse_optional_time(leave)
    return_time = _parse_optional_time(return_)

    date = datetime.now(MANILA_TZ).strftime("%Y-%m-%d")
    for time_value in (leave, return_):
        if time_value and "T" in time_value:
            date = _parse_iso_datetime_to_manila(time_value.strip()).strftime("%Y-%m-%d")
            break

    hourly: dict[str, Any] = {}
    try:
        hourly = _get_hourly_forecast(city_info)
    except (
        ForecastUnavailableError,
        httpx.HTTPError,
        OSError,
        RuntimeError,
        ValueError,
    ) as exc:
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
            if isinstance(timestamp, str) and timestamp.startswith(date) and index < len(rain_values):
                chance = rain_values[index]
                if isinstance(chance, (int, float)) and not isinstance(chance, bool):
                    iso_time = timestamp if "+" in timestamp else f"{timestamp}+08:00"
                    rain_items.append({"time": iso_time, "chance_percent": chance})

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

    leave_rain = _hour_value(hourly, date, leave_time, "precipitation_probability") if leave_time else None
    return_rain = _hour_value(hourly, date, return_time, "precipitation_probability") if return_time else None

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

    result = make_payo(facts)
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

