import json
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch

from app import forecast as forecast_service
from app.main import app

BACKEND_DIR = Path(__file__).resolve().parents[1]
CITIES_FILE = BACKEND_DIR / "data" / "cities.json"

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert data["docs"] == "/docs"
    assert data["health"] == "/health"
    assert data["cities"] == "/cities"
    assert data["forecast"] == "/forecast"


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert "uptime" in data
    assert isinstance(data["uptime"], int)
    assert data["uptime"] >= 0


def test_cities_endpoint():
    response = client.get("/cities")
    assert response.status_code == 200
    data = response.json()
    assert "cities" in data
    assert isinstance(data["cities"], list)
    assert len(data["cities"]) > 0

    # Verify standard cities exist in dataset
    city_ids = [c["id"] for c in data["cities"]]
    assert "manila" in city_ids
    assert "cebu-city" in city_ids
    assert "davao-city" in city_ids

    # Check structure of the first city
    first_city = data["cities"][0]
    assert "id" in first_city
    assert "name" in first_city
    assert "latitude" in first_city
    assert "longitude" in first_city


def test_city_by_id():
    response = client.get("/cities/manila")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == "manila"
    assert data["name"] == "Manila"


def test_city_by_id_not_found():
    response = client.get("/cities/nonexistent-city-xyz")
    assert response.status_code == 404


def test_forecast_endpoint_returns_seven_days_and_stale(monkeypatch):
    sample_hourly = {
        "time": [
            f"2026-12-0{day}T{hour:02d}:00"
            for day in range(2, 9)
            for hour in (6, 12, 18)
        ],
        "temperature_2m": [26.0, 32.0, 28.0] * 7,
        "apparent_temperature": [28.0, 35.0, 30.0] * 7,
        "precipitation_probability": [10, 65, 20] * 7,
    }

    monkeypatch.setattr(
        forecast_service.fetch_forecast_script,
        "get_forecast",
        lambda city_id: {"hourly": sample_hourly, "stale": True},
        raising=False,
    )

    response = client.get("/forecast?city=manila")
    assert response.status_code == 200
    data = response.json()

    assert data["city"] == "manila"
    assert data["stale"] is True
    assert len(data["days"]) == 7

    first_day = data["days"][0]
    assert first_day == {
        "date": "2026-12-02",
        "high": 32.0,
        "low": 26.0,
        "max_rain_chance": 65,
        "rainy_hours": [
            {"time": "2026-12-02T12:00", "precipitation_probability": 65}
        ],
        "heat_level": "Mag-ingat",
    }


def test_forecast_endpoint_unknown_city_returns_404():
    response = client.get("/forecast?city=nonexistent-city-xyz")
    assert response.status_code == 404
    assert response.json()["detail"] == "City with id or name 'nonexistent-city-xyz' was not found."


def test_forecast_endpoint_works_for_every_city(monkeypatch):
    cities = json.loads(CITIES_FILE.read_text(encoding="utf-8"))
    sample_hourly = {
        "time": [
            f"2026-12-0{day}T{hour:02d}:00"
            for day in range(2, 9)
            for hour in (8, 13, 17)
        ],
        "temperature_2m": [27.0, 32.0, 29.0] * 7,
        "apparent_temperature": [30.0, 35.0, 31.0] * 7,
        "precipitation_probability": [20, 60, 15] * 7,
    }

    monkeypatch.setattr(
        forecast_service.fetch_forecast_script,
        "get_forecast",
        lambda city_id: {"hourly": sample_hourly, "stale": False},
        raising=False,
    )

    for city in cities:
        response = client.get(f"/forecast?city={city['id']}")
        assert response.status_code == 200
        data = response.json()
        assert data["city"] == city["id"]
        assert data["stale"] is False
        assert len(data["days"]) == 7
        for day in data["days"]:
            assert set(day.keys()) == {
                "date",
                "high",
                "low",
                "max_rain_chance",
                "rainy_hours",
                "heat_level",
            }


def test_forecast_cors_allows_frontend_origin(monkeypatch):
    sample_hourly = {
        "time": ["2026-12-02T12:00"],
        "temperature_2m": [31.0],
        "apparent_temperature": [34.0],
        "precipitation_probability": [20],
    }
    monkeypatch.setattr(
        forecast_service.fetch_forecast_script,
        "get_forecast",
        lambda city_id: {"hourly": sample_hourly, "stale": False},
        raising=False,
    )

    for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
        response = client.get("/forecast?city=manila", headers={"Origin": origin})
        assert response.status_code == 200
        assert response.headers.get("access-control-allow-origin") == origin

    blocked = client.get("/forecast?city=manila", headers={"Origin": "https://evil.example.com"})
    assert blocked.status_code == 200
    assert "access-control-allow-origin" not in blocked.headers


def test_swagger_openapi_includes_forecast_shape():
    docs_response = client.get("/docs")
    assert docs_response.status_code == 200

    schema = client.get("/openapi.json").json()
    forecast_get = schema["paths"]["/forecast"]["get"]
    assert "200" in forecast_get["responses"]
    assert "404" in forecast_get["responses"]

    forecast_props = schema["components"]["schemas"]["ForecastResponse"]["properties"]
    assert set(forecast_props.keys()) == {"city", "stale", "days"}

    day_props = schema["components"]["schemas"]["ForecastDay"]["properties"]
    assert set(day_props.keys()) == {
        "date",
        "high",
        "low",
        "max_rain_chance",
        "rainy_hours",
        "heat_level",
    }


def test_forecast_endpoint_blank_city_returns_422():
    response = client.get("/forecast?city=%20%20")
    assert response.status_code == 422


def test_forecast_endpoint_upstream_failure_returns_502(monkeypatch):
    monkeypatch.delattr(forecast_service.fetch_forecast_script, "get_forecast", raising=False)

    def fail_fetch(city):
        raise httpx.ConnectError("upstream down")

    monkeypatch.setattr(forecast_service.fetch_forecast_script, "fetch_forecast", fail_fetch)

    response = client.get("/forecast?city=manila")
    assert response.status_code == 502


def test_payo_taglish_no_key_returns_backup(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    with patch("app.main._get_hourly_forecast", side_effect=RuntimeError("offline")):
        response = client.get("/payo", params={
            "city": "manila",
            "lang": "fil",
            "leave": "07:00",
            "return": "18:00",
        })

    assert response.status_code == 200
    data = response.json()
    assert data["source"] == "backup"
    assert isinstance(data["text"], str)
    assert data["text"]
    assert data["facts"]["city"] == "Manila"
    assert data["facts"]["language"] == "taglish"
    assert data["facts"]["leave_time"] == "07:00"
    assert data["facts"]["return_time"] == "18:00"
    assert data["facts"]["rain_chance_at_leave_percent"] is None
    assert data["facts"]["is_rainy_at_leave"] is None
    assert data["facts"]["rain_chance_at_return_percent"] is None
    assert data["facts"]["is_rainy_at_return"] is None


def test_payo_returns_rain_chance_and_rainy_flags_for_travel_times(monkeypatch):
    from datetime import datetime
    from zoneinfo import ZoneInfo

    today = datetime.now(ZoneInfo("Asia/Manila")).strftime("%Y-%m-%d")
    hourly = {
        "time": [f"{today}T07:00", f"{today}T18:00"],
        "precipitation_probability": [59, 60],
        "apparent_temperature": [30, 30],
    }
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    monkeypatch.setattr("app.main._get_hourly_forecast", lambda city: hourly)

    response = client.get(
        "/payo",
        params={"city": "manila", "leave": "07:00", "return": "18:00"},
    )

    assert response.status_code == 200
    facts = response.json()["facts"]
    assert facts["rain_chance_at_leave_percent"] == 59
    assert facts["is_rainy_at_leave"] is False
    assert facts["rain_chance_at_return_percent"] == 60
    assert facts["is_rainy_at_return"] is True


def test_payo_accepts_iso_datetime_travel_times(monkeypatch):
    from datetime import datetime
    from zoneinfo import ZoneInfo

    today = datetime.now(ZoneInfo("Asia/Manila")).strftime("%Y-%m-%d")
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    monkeypatch.setattr(
        "app.main._get_hourly_forecast",
        lambda city: {
            "time": [f"{today}T07:00"],
            "precipitation_probability": [30],
            "apparent_temperature": [30],
        },
    )

    response = client.get(
        "/payo",
        params={"city": "manila", "leave": f"{today}T07:00:00+08:00"},
    )

    assert response.status_code == 200
    assert response.json()["facts"]["leave_time"] == "07:00"
    assert response.json()["facts"]["rain_chance_at_leave_percent"] == 30


@pytest.mark.parametrize("invalid_time", ["25:00", "7:00", "2026-02-30", "not-a-time"])
def test_payo_rejects_invalid_travel_times(invalid_time):
    response = client.get("/payo", params={"city": "manila", "leave": invalid_time})
    assert response.status_code == 422


def test_payo_english_no_key_returns_backup(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    with patch("app.main._get_hourly_forecast", side_effect=RuntimeError("offline")):
        response = client.get("/payo", params={"city": "cebu-city", "lang": "en"})

    assert response.status_code == 200
    data = response.json()
    assert data["source"] == "backup"
    assert data["facts"]["language"] == "english"
    assert data["facts"]["leave_time"] is None
    assert data["facts"]["rain_chance_at_leave_percent"] is None
    assert data["facts"]["is_rainy_at_leave"] is None
    assert data["facts"]["return_time"] is None
    assert data["facts"]["rain_chance_at_return_percent"] is None
    assert data["facts"]["is_rainy_at_return"] is None

