import json
from pathlib import Path
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch

from app import forecast as forecast_service
from app.ai import payo as payo_service
from app.main import app

BACKEND_DIR = Path(__file__).resolve().parents[1]
CITIES_FILE = BACKEND_DIR / "data" / "cities.json"

client = TestClient(app)


class FakeModel:
    def __init__(self, content):
        self.content = content
        self.calls = []

    def invoke(self, messages):
        self.calls.append(messages)
        return SimpleNamespace(
            content=self.content,
            response_metadata={"finish_reason": "stop"},
        )


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert data["docs"] == "/docs"
    assert data["health"] == "/health"
    assert data["cities"] == "/cities"
    assert data["forecast"] == "/forecast"


def test_root_rejects_non_get_method():
    response = client.post("/")
    assert response.status_code == 405


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert "uptime" in data
    assert isinstance(data["uptime"], int)
    assert data["uptime"] >= 0


def test_health_rejects_non_get_method():
    response = client.post("/health")
    assert response.status_code == 405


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


def test_cities_endpoint_missing_city_file_returns_500(monkeypatch, tmp_path):
    monkeypatch.setattr(
        "app.main.CITIES_FILE",
        tmp_path / "missing-cities.json",
    )

    response = client.get("/cities")

    assert response.status_code == 500
    assert "Cities configuration file not found" in response.json()["detail"]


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


def test_forecast_endpoint_uses_manila_sample_data(monkeypatch):
    sample = json.loads(
        (BACKEND_DIR / "data" / "samples" / "manila.json").read_text(
            encoding="utf-8"
        )
    )
    monkeypatch.setattr(
        forecast_service.fetch_forecast_script,
        "get_forecast",
        lambda city_id: {"hourly": sample["hourly"], "stale": False},
        raising=False,
    )

    response = client.get("/forecast?city=manila")

    assert response.status_code == 200
    data = response.json()
    assert data["city"] == "manila"
    assert data["stale"] is False
    assert [day["date"] for day in data["days"]] == sample["daily"]["time"]
    assert len(data["days"]) == 7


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
    assert "503" in forecast_get["responses"]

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


def test_forecast_endpoint_uses_saved_data_when_upstream_fails(monkeypatch):
    monkeypatch.delattr(forecast_service.fetch_forecast_script, "get_forecast", raising=False)

    def fail_fetch(city):
        raise httpx.ConnectError("upstream down")

    monkeypatch.setattr(forecast_service.fetch_forecast_script, "fetch_forecast", fail_fetch)
    sample_hourly = {
        "time": ["2026-12-02T12:00"],
        "temperature_2m": [31.0],
        "apparent_temperature": [34.0],
        "precipitation_probability": [65],
    }
    monkeypatch.setattr(
        forecast_service.saved_forecasts,
        "get_saved_forecast",
        lambda city_id: {"hourly": sample_hourly, "fetched_at": "2026-12-02T00:00:00+00:00"},
    )

    response = client.get("/forecast?city=manila")
    assert response.status_code == 200
    assert response.json()["stale"] is True


def test_forecast_endpoint_returns_503_when_upstream_and_saved_data_unavailable(monkeypatch):
    monkeypatch.delattr(forecast_service.fetch_forecast_script, "get_forecast", raising=False)
    monkeypatch.setattr(
        forecast_service.fetch_forecast_script,
        "fetch_forecast",
        lambda city: (_ for _ in ()).throw(httpx.ConnectError("upstream down")),
    )
    monkeypatch.setattr(
        forecast_service.saved_forecasts,
        "get_saved_forecast",
        lambda city_id: None,
    )

    response = client.get("/forecast?city=manila")
    assert response.status_code == 503


def test_payo_unknown_city_returns_404_and_invalid_inputs_return_422(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    with patch("app.main._get_hourly_forecast", return_value={}):
        assert client.get("/payo", params={"city": "unknown-city"}).status_code == 404
        assert client.get("/payo", params={"city": "manila", "leave": "25:61"}).status_code == 422
        assert client.get("/payo", params={"city": "manila", "lang": "klingon"}).status_code == 422


def test_payo_blank_city_returns_422(monkeypatch):
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    assert client.get("/payo", params={"city": "  "}).status_code == 422


def test_payo_taglish_no_key_returns_backup(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "")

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
    assert data["facts"]["rain_chance_at_leave_percent"] is None
    assert data["facts"]["is_rainy_at_leave"] is None
    assert data["facts"]["return_time"] == "18:00"
    assert data["facts"]["rain_chance_at_return_percent"] is None
    assert data["facts"]["is_rainy_at_return"] is None


def test_payo_endpoint_uses_sample_data_and_fake_model(monkeypatch):
    sample = json.loads(
        (BACKEND_DIR / "data" / "samples" / "manila.json").read_text(
            encoding="utf-8"
        )
    )
    fake_model = FakeModel(
        "Magdala ng payong kung lalabas ka. Mag-ingat sa init ngayon."
    )
    captured_facts = []

    monkeypatch.setattr(
        "app.main._get_hourly_forecast",
        lambda city: sample["hourly"],
    )

    def make_payo_with_fake_model(facts):
        captured_facts.append(facts)
        return payo_service.make_payo(facts, model=fake_model)

    monkeypatch.setattr("app.main.make_payo", make_payo_with_fake_model)

    response = client.get(
        "/payo",
        params={
            "city": "manila",
            "lang": "fil",
            "leave": "2026-12-02T07:00",
            "return": "2026-12-02T18:00",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["source"] == "ai"
    assert data["text"] == fake_model.content
    assert data["facts"]["city"] == "Manila"
    assert data["facts"]["date"] == "2026-12-02"
    assert data["facts"]["rain_chance_at_leave_percent"] == sample["hourly"][
        "precipitation_probability"
    ][7]
    assert data["facts"]["is_rainy_at_leave"] is (
        sample["hourly"]["precipitation_probability"][7] >= 60
    )
    assert data["facts"]["rain_chance_at_return_percent"] == sample["hourly"][
        "precipitation_probability"
    ][18]
    assert data["facts"]["is_rainy_at_return"] is (
        sample["hourly"]["precipitation_probability"][18] >= 60
    )
    assert captured_facts == [data["facts"]]
    assert len(fake_model.calls) == 1


def test_payo_english_no_key_returns_backup(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
    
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


def test_payo_returns_rain_chance_and_rainy_flags_for_travel_times(monkeypatch):
    from datetime import datetime
    from zoneinfo import ZoneInfo

    today = datetime.now(ZoneInfo("Asia/Manila")).strftime("%Y-%m-%d")
    hourly = {
        "time": [f"{today}T07:00", f"{today}T18:00"],
        "precipitation_probability": [59, 60],
        "apparent_temperature": [30, 30],
    }
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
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

    leave_only = client.get("/payo", params={"city": "manila", "leave": "18:00"})
    assert leave_only.status_code == 200
    leave_only_facts = leave_only.json()["facts"]
    assert leave_only_facts["rain_chance_at_leave_percent"] == 60
    assert leave_only_facts["is_rainy_at_leave"] is True
    assert leave_only_facts["rain_chance_at_return_percent"] is None
    assert leave_only_facts["is_rainy_at_return"] is None


def test_payo_unknown_city_returns_404():
    response = client.get("/payo", params={"city": "atlantis"})
    assert response.status_code == 404
    assert response.json()["detail"] == "City 'atlantis' was not found."


def test_payo_converts_non_manila_iso_offsets_to_manila_time(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "")

    with patch("app.main._get_hourly_forecast", return_value={}):
        utc_response = client.get(
            "/payo",
            params={
                "city": "manila",
                "leave": "2026-12-02T23:00:00Z",
                "return": "2026-12-03T10:30:00+09:00",
            },
        )
        assert utc_response.status_code == 200
        utc_facts = utc_response.json()["facts"]
        assert utc_facts["date"] == "2026-12-03"
        assert utc_facts["leave_time"] == "07:00"
        assert utc_facts["return_time"] == "09:30"

        naive_response = client.get(
            "/payo",
            params={
                "city": "manila",
                "leave": "2026-12-02T07:00",
                "return": "2026-12-02T18:00+08:00",
            },
        )
        assert naive_response.status_code == 200
        naive_facts = naive_response.json()["facts"]
        assert naive_facts["date"] == "2026-12-02"
        assert naive_facts["leave_time"] == "07:00"
        assert naive_facts["return_time"] == "18:00"


def test_payo_ai_failure_uses_backup_with_ten_second_timeout(monkeypatch, tmp_path, caplog):
    import logging
    import sys
    import types

    from ai import advice
    from app.ai import payo as payo_module

    captured = {}

    class FakeChatOpenRouter:
        def __init__(self, **kwargs):
            captured.update(kwargs)

        def invoke(self, messages):
            raise RuntimeError("provider failed with sk-or-v1-this-must-not-leak")

    openrouter_module = types.ModuleType("langchain_openrouter")
    openrouter_module.ChatOpenRouter = FakeChatOpenRouter

    monkeypatch.setitem(sys.modules, "langchain_openrouter", openrouter_module)
    monkeypatch.setattr(payo_module, "load_dotenv", lambda **kwargs: None)
    prompt_file = tmp_path / "prompt.md"
    prompt_file.write_text("## System prompt\n```text\ntest prompt\n```\n", encoding="utf-8")
    monkeypatch.setattr(payo_module, "PROMPT_FILE", prompt_file)
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key-not-real")
    monkeypatch.setenv("PAYO_PRIMARY_MODEL", "test-model")
    monkeypatch.setenv("PAYO_SECONDARY_MODEL", "")

    facts = {
        "city": "Manila",
        "date": "2026-12-02",
        "language": "taglish",
        "rain_chance_by_hour": [],
        "leave_time": None,
        "rain_chance_at_leave_percent": None,
        "is_rainy_at_leave": None,
        "return_time": None,
        "rain_chance_at_return_percent": None,
        "is_rainy_at_return": None,
        "heat_level": "OK",
    }

    with caplog.at_level(logging.WARNING):
        result = advice.make_payo(facts)

    assert result["message_source"] == "backup"
    assert result["payo"]
    assert captured["timeout"] == 10_000
    assert "sk-or-v1-this-must-not-leak" not in caplog.text

