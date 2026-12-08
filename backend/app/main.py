import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional
from zoneinfo import ZoneInfo

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx

from ai.advice import make_payo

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

# Enable CORS for frontend clients (e.g. React/Vite running locally)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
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


def _normalize_language(lang: Optional[str]) -> str:
    value = (lang or "fil").strip().lower()
    return "english" if value in {"en", "eng", "english"} else "taglish"


def _parse_optional_time(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    text = value.strip()
    if len(text) >= 16 and "T" in text:
        text = text.split("T", 1)[1][:5]
    if len(text) >= 10 and "-" in text[:10]:
        text = text.split("T", 1)[1][:5] if "T" in text else text[-5:]
    try:
        hour, minute = (int(part) for part in text.split(":", 1))
        if 0 <= hour <= 23 and 0 <= minute <= 59:
            return f"{hour:02d}:{minute:02d}"
    except (TypeError, ValueError):
        return None
    return None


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
    response = httpx.get(
        "https://api.open-meteo.com/v1/forecast",
        params={
            "latitude": city["latitude"],
            "longitude": city["longitude"],
            "hourly": "temperature_2m,apparent_temperature,precipitation_probability",
            "forecast_days": 7,
            "timezone": city.get("timezone", "Asia/Manila"),
        },
        timeout=20.0,
    )
    response.raise_for_status()
    data = response.json()
    hourly = data.get("hourly") if isinstance(data, dict) else None
    if not isinstance(hourly, dict):
        raise ValueError("Forecast response did not contain hourly data.")
    return hourly


@app.get("/payo", tags=["Advisory"])
def get_payo(
    city: str,
    lang: Optional[str] = "fil",
    leave: Optional[str] = None,
    return_: Optional[str] = Query(None, alias="return"),
):
    """
    Build the advice facts, call the advice function, and return text, source and facts.

    `leave` and `return` accept an HH:mm time (or an ISO datetime from Week 3 clients).
    """
    city_info = _resolve_city(city)
    language = _normalize_language(lang)
    leave_time = _parse_optional_time(leave)
    return_time = _parse_optional_time(return_)

    date = datetime.now(ZoneInfo("Asia/Manila")).strftime("%Y-%m-%d")
    if leave and len(leave.strip()) >= 10 and "-" in leave.strip()[:10]:
        date = leave.strip()[:10]
    elif return_ and len(return_.strip()) >= 10 and "-" in return_.strip()[:10]:
        date = return_.strip()[:10]

    hourly: dict[str, Any] = {}
    try:
        hourly = _get_hourly_forecast(city_info)
    except Exception:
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
        "return_time": return_time,
        "rain_chance_at_return_percent": return_rain,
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

