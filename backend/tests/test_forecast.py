"""Tests for 7-day forecast aggregation, heat level, rainy hours, and staleness."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
from pathlib import Path

import pytest

from app import forecast
from app.forecast import CityNotFoundError, ForecastUnavailableError

BACKEND_DIR = Path(__file__).resolve().parents[1]
MANILA_SAMPLE = BACKEND_DIR / "data" / "samples" / "manila.json"


def _make_seven_day_hourly() -> dict[str, list]:
    """Create 7 days of hourly Open-Meteo style forecast data."""
    times: list[str] = []
    temps: list[float] = []
    feels: list[float] = []
    rain: list[int] = []

    base_day = datetime(2026, 12, 2, 0, 0)
    for day_idx in range(7):
        day = base_day + timedelta(days=day_idx)
        for hour in range(24):
            dt = day + timedelta(hours=hour)
            times.append(dt.strftime("%Y-%m-%dT%H:%M"))
            temps.append(25.0 + day_idx + (6.0 if 11 <= hour <= 15 else 0.0))

            # Vary daytime feels-like temperature across the three tiers.
            if day_idx == 0 and hour == 13:
                feels.append(32.5)  # OK (< 33)
            elif day_idx == 1 and hour == 13:
                feels.append(41.5)  # Mag-ingat (33 <= t < 42)
            elif day_idx == 2 and hour == 14:
                feels.append(42.0)  # Delikado (>= 42)
            elif hour == 6:
                feels.append(45.0)  # Outside 08:00-17:00 window, ignored for day heat level
            else:
                feels.append(30.0)

            # Day 0 has 2 rainy hours (60 and 85); Day 1 stays below 60%.
            if day_idx == 0 and hour == 14:
                rain.append(60)
            elif day_idx == 0 and hour == 15:
                rain.append(85)
            elif day_idx == 1 and hour == 16:
                rain.append(55)
            else:
                rain.append(20)

    return {
        "time": times,
        "temperature_2m": temps,
        "apparent_temperature": feels,
        "precipitation_probability": rain,
    }


def test_build_seven_day_forecast_calls_mj_get_forecast_when_present(monkeypatch):
    called_with: list[str] = []
    hourly = _make_seven_day_hourly()

    def fake_mj_get_forecast(city_id: str):
        called_with.append(city_id)
        return {"hourly": hourly, "stale": True}

    monkeypatch.setattr(
        forecast.fetch_forecast_script,
        "get_forecast",
        fake_mj_get_forecast,
        raising=False,
    )

    result = forecast.build_seven_day_forecast("Manila")

    assert called_with == ["manila"]
    assert result["city"] == "manila"
    assert result["stale"] is True
    assert len(result["days"]) == 7

    day0 = result["days"][0]
    assert day0 == {
        "date": "2026-12-02",
        "high": 31.0,
        "low": 25.0,
        "max_rain_chance": 85,
        "rainy_hours": [
            {"time": "2026-12-02T14:00", "precipitation_probability": 60},
            {"time": "2026-12-02T15:00", "precipitation_probability": 85},
        ],
        "heat_level": "OK",
    }

    day1 = result["days"][1]
    assert day1["date"] == "2026-12-03"
    assert day1["high"] == 32.0
    assert day1["low"] == 26.0
    assert day1["max_rain_chance"] == 55
    assert day1["rainy_hours"] == []
    assert day1["heat_level"] == "Mag-ingat"

    day2 = result["days"][2]
    assert day2["heat_level"] == "Delikado"


def test_build_seven_day_forecast_falls_back_to_fetch_forecast(monkeypatch):
    called_cities: list[dict] = []
    hourly = _make_seven_day_hourly()

    monkeypatch.delattr(forecast.fetch_forecast_script, "get_forecast", raising=False)

    def fake_fetch_forecast(city: dict):
        called_cities.append(city)
        return hourly

    monkeypatch.setattr(forecast.fetch_forecast_script, "fetch_forecast", fake_fetch_forecast)

    result = forecast.build_seven_day_forecast("manila")

    assert len(called_cities) == 1
    assert called_cities[0]["id"] == "manila"
    assert result["city"] == "manila"
    assert result["stale"] is False
    assert len(result["days"]) == 7


def test_build_seven_day_forecast_supports_db_rows_and_fetched_at_staleness(monkeypatch):
    stale_time = datetime.now(timezone.utc) - timedelta(hours=5)
    rows = [
        {
            "forecast_time": "2026-12-02T00:00:00+00:00",  # 08:00 Asia/Manila
            "temperature": 29.0,
            "feels_like": 34.0,
            "rain_chance": 40,
            "fetched_at": stale_time.isoformat(),
        },
        {
            "forecast_time": "2026-12-02T09:00:00+00:00",  # 17:00 Asia/Manila
            "temperature": 31.5,
            "feels_like": 36.0,
            "rain_chance": 70,
            "fetched_at": stale_time.isoformat(),
        },
    ]

    monkeypatch.setattr(
        forecast.fetch_forecast_script,
        "get_forecast",
        lambda city_id: rows,
        raising=False,
    )

    result = forecast.build_seven_day_forecast("manila")

    assert result["stale"] is True
    assert result["days"] == [
        {
            "date": "2026-12-02",
            "high": 31.5,
            "low": 29.0,
            "max_rain_chance": 70,
            "rainy_hours": [
                {
                    "time": "2026-12-02T17:00+08:00",
                    "precipitation_probability": 70,
                }
            ],
            "heat_level": "Mag-ingat",
        }
    ]


def test_build_seven_day_forecast_with_manila_sample(monkeypatch):
    sample = json.loads(MANILA_SAMPLE.read_text(encoding="utf-8"))
    monkeypatch.setattr(
        forecast.fetch_forecast_script,
        "get_forecast",
        lambda city_id: {"hourly": sample["hourly"], "stale": False},
        raising=False,
    )

    result = forecast.build_seven_day_forecast("manila")

    assert result["city"] == "manila"
    assert result["stale"] is False
    assert len(result["days"]) == 7
    assert [day["date"] for day in result["days"]] == sample["daily"]["time"]
    for day in result["days"]:
        assert day["high"] is not None
        assert day["low"] is not None
        assert day["high"] >= day["low"]
        assert day["max_rain_chance"] is not None
        assert day["heat_level"] in {"OK", "Mag-ingat", "Delikado"}


def test_build_seven_day_forecast_unknown_city_raises():
    with pytest.raises(CityNotFoundError):
        forecast.build_seven_day_forecast("atlantis")


def test_build_seven_day_forecast_empty_payload_raises(monkeypatch):
    monkeypatch.setattr(
        forecast.fetch_forecast_script,
        "get_forecast",
        lambda city_id: {"hourly": {"time": []}, "stale": False},
        raising=False,
    )

    with pytest.raises(ForecastUnavailableError):
        forecast.build_seven_day_forecast("manila")
