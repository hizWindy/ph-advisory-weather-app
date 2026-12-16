"""Regression coverage for #72 with deterministic forecast data and no AI calls."""
from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.main import app, _manila_tz
from app.ai.payo import validate_facts

client = TestClient(app)


@pytest.fixture(autouse=True)
def no_live_ai(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "")


def request_facts(monkeypatch, params, times, probabilities):
    monkeypatch.setattr("app.main._get_hourly_forecast", lambda city: {
        "time": times, "precipitation_probability": probabilities,
        "apparent_temperature": [30] * len(times),
    })
    response = client.get("/payo", params={"city": "manila", **params})
    assert response.status_code == 200, response.text
    assert response.json()["source"] == "backup"
    facts = response.json()["facts"]
    validate_facts(facts)
    return facts


@pytest.mark.parametrize("params", [
    {"leave": "2026-11-16T23:00", "return": "2026-11-17T01:00"},
    {"leave": "2026-11-16T23:00", "return": "01:00"},
    {"leave": "23:00", "return": "2026-11-17T01:00"},
    {"leave": "2026-11-16T15:00Z", "return": "2026-11-16T17:00Z"},
])
def test_overnight_and_mixed_dates(monkeypatch, params):
    facts = request_facts(monkeypatch, params,
        ["2026-11-16T01:00", "2026-11-16T23:00", "2026-11-17T01:00"], [10, 20, 90])
    assert facts["date"] == "2026-11-16"
    assert facts["rain_chance_at_leave_percent"] == 20
    assert facts["is_rainy_at_leave"] is False
    assert facts["rain_chance_at_return_percent"] == 90
    assert facts["is_rainy_at_return"] is True


def test_time_only_overnight(monkeypatch):
    today = datetime.now(_manila_tz()).date()
    tomorrow = today + timedelta(days=1)
    facts = request_facts(monkeypatch, {"leave": "23:00", "return": "01:00"},
        [f"{today}T01:00", f"{today}T23:00", f"{tomorrow}T01:00"], [10, 20, 90])
    assert facts["rain_chance_at_return_percent"] == 90


@pytest.mark.parametrize("leave, expected", [("07:00", None), ("18:15", 95), ("18:59", 95)])
def test_containing_hour_or_missing(monkeypatch, leave, expected):
    facts = request_facts(monkeypatch, {"leave": f"2026-11-16T{leave}"},
        ["2026-11-16T18:00"], [95])
    assert facts["rain_chance_at_leave_percent"] == expected
    assert facts["is_rainy_at_leave"] is (True if expected is not None else None)


def test_return_date_outside_coverage(monkeypatch):
    facts = request_facts(monkeypatch, {"leave": "2026-11-16T23:00", "return": "2026-11-17T01:00"},
        ["2026-11-16T01:00", "2026-11-16T23:00"], [99, 20])
    assert facts["rain_chance_at_return_percent"] is None
    assert facts["is_rainy_at_return"] is None


@pytest.mark.parametrize("invalid", [101, -1, "80", True, float("nan"), float("inf"), None])
def test_invalid_probability_becomes_unknown(monkeypatch, invalid):
    facts = request_facts(monkeypatch, {"leave": "2026-11-16T07:00", "return": "18:00"},
        ["2026-11-16T07:00", "2026-11-16T18:00"], [invalid, 60])
    assert facts["rain_chance_at_leave_percent"] is None
    assert facts["is_rainy_at_leave"] is None
    assert facts["is_rainy_at_return"] is True
    assert len(facts["rain_chance_by_hour"]) == 1


def test_invalid_timestamp_is_ignored(monkeypatch):
    facts = request_facts(monkeypatch, {"leave": "2026-11-16T07:00"},
        ["2026-11-16T07:00bad", "2026-11-16T18:00"], [90, 20])
    assert facts["rain_chance_at_leave_percent"] is None
    assert len(facts["rain_chance_by_hour"]) == 1


@pytest.mark.parametrize("field", ["leave", "return"])
def test_date_only_selectors_are_rejected(monkeypatch, field):
    def unexpected(city):
        pytest.fail("invalid input should not fetch forecast")
    monkeypatch.setattr("app.main._get_hourly_forecast", unexpected)
    response = client.get("/payo", params={"city": "manila", field: "2026-11-16"})
    assert response.status_code == 422


def test_explicit_reversed_trip_is_rejected_before_forecast(monkeypatch):
    def unexpected(city):
        pytest.fail("invalid trip should not fetch forecast")
    monkeypatch.setattr("app.main._get_hourly_forecast", unexpected)
    response = client.get("/payo", params={"city": "manila", "leave": "2026-11-16T23:00", "return": "2026-11-16T01:00"})
    assert response.status_code == 422


@pytest.mark.parametrize("params", [
    {"leave": "9999-12-31T23:00", "return": "01:00"},
    {"leave": "23:00", "return": "0001-01-01T01:00"},
    {"leave": "9999-12-31T23:59:00Z"},
])
def test_unrepresentable_travel_dates_are_rejected(monkeypatch, params):
    def unexpected(city):
        pytest.fail("invalid trip should not fetch forecast")
    monkeypatch.setattr("app.main._get_hourly_forecast", unexpected)
    response = client.get("/payo", params={"city": "manila", **params})
    assert response.status_code == 422
