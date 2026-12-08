import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path
import re
from typing import Any, Dict, List, Literal, Optional, Union

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx
from pydantic import BaseModel, Field

from app import forecast as forecast_service
from app.forecast import CityNotFoundError, ForecastUnavailableError

# Load environment variables from .env if present
load_dotenv()

# Base directories
BACKEND_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BACKEND_DIR / "data"
CITIES_FILE = DATA_DIR / "cities.json"

# Track server start time for uptime calculation
SERVER_START_TIME = time.time()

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


class AdviceRainHour(BaseModel):
    time: str = Field(..., description="Forecast time in the city's local timezone")
    chance_percent: Union[int, float] = Field(..., ge=0, le=100)


class AdviceFacts(BaseModel):
    city: str
    date: str
    language: Literal["taglish", "english"]
    rain_chance_by_hour: List[AdviceRainHour]
    leave_time: Optional[str]
    rain_chance_at_leave_percent: Optional[Union[int, float]]
    rainy_at_leave: Optional[bool]
    return_time: Optional[str]
    rain_chance_at_return_percent: Optional[Union[int, float]]
    rainy_at_return: Optional[bool]
    heat_level: Optional[str]


class AdviceResponse(BaseModel):
    payo: str
    message_source: Literal["ai", "backup"]
    facts: AdviceFacts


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
        raise HTTPException(
            status_code=500,
            detail=f"Error reading cities data: {str(exc)}",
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
        raise HTTPException(
            status_code=500,
            detail=f"Error reading city data: {str(exc)}",
        )


@app.get(
    "/forecast",
    response_model=ForecastResponse,
    responses={
        404: {"model": ErrorResponse, "description": "City not found"},
        502: {"model": ErrorResponse, "description": "Forecast service unavailable"},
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
    except (
        httpx.HTTPError,
        ForecastUnavailableError,
        ValueError,
        OSError,
    ) as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to retrieve forecast for '{city}': {str(exc)}",
        )


def _validate_advice_time(value: str | None, parameter: str) -> None:
    if value is not None and not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value):
        raise HTTPException(
            status_code=422,
            detail=(
                f"Query parameter '{parameter}' must be a valid 24-hour time "
                "in HH:mm format (for example, 07:00)."
            ),
        )


def _format_advice_time(value: str) -> str:
    return datetime.strptime(value, "%H:%M").strftime("%I:%M %p").lstrip("0")


def _backup_payo(facts: dict[str, Any]) -> str:
    is_taglish = facts["language"] == "taglish"
    travel_points = []
    for label, time_key, chance_key in (
        ("alis", "leave_time", "rain_chance_at_leave_percent"),
        ("uwian", "return_time", "rain_chance_at_return_percent"),
    ):
        travel_time = facts[time_key]
        chance = facts[chance_key]
        if travel_time is None or chance is None:
            continue
        formatted_time = _format_advice_time(travel_time)
        if is_taglish:
            travel_points.append(
                f"{chance}% ang chance ng ulan sa {label} mo ng {formatted_time}"
            )
        else:
            name = "departure" if label == "alis" else "return"
            travel_points.append(
                f"rain chance is {chance}% at your {formatted_time} {name}"
            )

    if not travel_points:
        if is_taglish:
            return "I-check ang hourly forecast bago bumiyahe. Magdala ng payong kung kailangan."
        return "Check the hourly forecast before you travel. Bring an umbrella if needed."

    statement = "; ".join(travel_points) + "."
    should_bring_umbrella = facts["rainy_at_leave"] is True or facts["rainy_at_return"] is True
    if is_taglish:
        suggestion = "Magdala ka ng payong sa biyahe." if should_bring_umbrella else "I-check ulit ang forecast bago bumiyahe."
    else:
        suggestion = "Bring an umbrella for your trip." if should_bring_umbrella else "Check the forecast again before you travel."
    return f"{statement} {suggestion}"


@app.get(
    "/payo",
    response_model=AdviceResponse,
    responses={
        404: {"model": ErrorResponse, "description": "City not found"},
        422: {"model": ErrorResponse, "description": "Invalid time or query parameter"},
        502: {"model": ErrorResponse, "description": "Forecast service unavailable"},
    },
    tags=["Advice"],
)
def get_payo(
    city: str = Query(..., min_length=1, description="City ID or name (e.g. 'manila')"),
    leave_time: Optional[str] = Query(None, alias="leave", description="Departure time in 24-hour HH:mm format"),
    return_time: Optional[str] = Query(None, alias="return", description="Return time in 24-hour HH:mm format"),
    language: str = Query("taglish", alias="lang", description="Advice language: taglish or english"),
):
    """Return weather advice and the forecast facts used to generate it."""
    if not city.strip():
        raise HTTPException(status_code=422, detail="Query parameter 'city' must not be blank.")
    _validate_advice_time(leave_time, "leave")
    _validate_advice_time(return_time, "return")
    if language not in {"taglish", "english"}:
        raise HTTPException(
            status_code=422,
            detail="Query parameter 'lang' must be 'taglish' or 'english'.",
        )

    try:
        facts = forecast_service.build_advice_facts(
            city,
            language,
            leave_time=leave_time,
            return_time=return_time,
        )
        return {
            "payo": _backup_payo(facts),
            "message_source": "backup",
            "facts": facts,
        }
    except CityNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except (
        httpx.HTTPError,
        ForecastUnavailableError,
        ValueError,
        OSError,
    ) as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to retrieve forecast for '{city}': {str(exc)}",
        )

