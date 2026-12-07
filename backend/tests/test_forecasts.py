
import json
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path

import pytest

from app.data import forecasts


# ============================================================
# SAMPLE DATA CONFIGURATION
# ============================================================

SAMPLE_PATH = (
    Path(__file__).resolve().parents[1]
    / "data"
    / "samples"
    / "manila.json"
)


# ============================================================
# PYTEST FIXTURES
# ============================================================

@pytest.fixture
def sample_document():
    """Load Manila sample JSON without making an API request."""

    with SAMPLE_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


@pytest.fixture
def sample_hourly(sample_document):
    """Return hourly forecast data from the Manila sample."""

    hourly = sample_document.get("hourly")

    assert isinstance(hourly, dict)

    return hourly


@pytest.fixture
def manila_city(sample_document):
    """Build city information using the sample file."""

    return {
        "id": "manila",
        "name": "Manila",
        "latitude": sample_document["latitude"],
        "longitude": sample_document["longitude"],
        "timezone": sample_document["timezone"],
    }


@pytest.fixture
def fetched_at():
    """Provide a fixed UTC timestamp for predictable tests."""

    return datetime(2026, 12, 7, 0, 0, tzinfo=timezone.utc)


# ============================================================
# SAMPLE FILE TESTS
# ============================================================

def test_manila_sample_file_exists():
    """Check that the Manila sample JSON file exists."""

    assert SAMPLE_PATH.exists()


def test_manila_sample_contains_required_fields(sample_hourly):
    """Check that the sample contains required forecast arrays."""

    required_fields = [
        "time",
        "temperature_2m",
        "apparent_temperature",
        "precipitation_probability",
        "weather_code",
    ]

    for field in required_fields:
        assert field in sample_hourly
        assert isinstance(sample_hourly[field], list)

    assert len(sample_hourly["time"]) > 0


def test_sample_forecasts_are_processed_without_internet(
    sample_hourly,
    manila_city,
    fetched_at,
    monkeypatch,
):
    """Process sample forecasts without making an internet request."""

    monkeypatch.setattr(
        forecasts.httpx,
        "get",
        lambda *args, **kwargs: pytest.fail(
            "A real HTTP request was attempted during testing."
        ),
    )

    rows, warnings, skipped = forecasts.build_forecast_rows(
        manila_city,
        sample_hourly,
        fetched_at,
    )

    total_hours = len(sample_hourly["time"])

    assert total_hours > 0
    assert len(rows) + skipped == total_hours
    assert isinstance(warnings, list)
    assert isinstance(rows, list)


# ============================================================
# FORECAST VALIDATION TESTS
# ============================================================

def test_rain_chance_above_100_is_skipped(
    sample_hourly,
    manila_city,
    fetched_at,
):
    """Skip an hourly forecast with rain probability above 100."""

    hourly = deepcopy(sample_hourly)

    hourly["precipitation_probability"][0] = 120

    rows, warnings, skipped = forecasts.build_forecast_rows(
        manila_city,
        hourly,
        fetched_at,
    )

    assert skipped >= 1

    assert any(
        "Rain chance is outside 0-100: 120" in warning
        for warning in warnings
    )


def test_missing_temperature_is_skipped(
    sample_hourly,
    manila_city,
    fetched_at,
):
    """Skip an hourly forecast with missing temperature."""

    hourly = deepcopy(sample_hourly)

    hourly["temperature_2m"][0] = None

    rows, warnings, skipped = forecasts.build_forecast_rows(
        manila_city,
        hourly,
        fetched_at,
    )

    assert skipped >= 1

    assert any(
        "Missing temperature" in warning
        for warning in warnings
    )


def test_missing_rain_chance_is_skipped(
    sample_hourly,
    manila_city,
    fetched_at,
):
    """Skip an hourly forecast with missing rain probability."""

    hourly = deepcopy(sample_hourly)

    hourly["precipitation_probability"][0] = None

    rows, warnings, skipped = forecasts.build_forecast_rows(
        manila_city,
        hourly,
        fetched_at,
    )

    assert skipped >= 1

    assert any(
        "Missing rain chance" in warning
        for warning in warnings
    )


def test_missing_feels_like_is_skipped(
    sample_hourly,
    manila_city,
    fetched_at,
):
    """Skip an hourly forecast with missing feels-like temperature."""

    hourly = deepcopy(sample_hourly)

    hourly["apparent_temperature"][0] = None

    rows, warnings, skipped = forecasts.build_forecast_rows(
        manila_city,
        hourly,
        fetched_at,
    )

    assert skipped >= 1

    assert any(
        "Missing feels_like temperature" in warning
        for warning in warnings
    )


def test_missing_weather_code_is_skipped(
    sample_hourly,
    manila_city,
    fetched_at,
):
    """Skip an hourly forecast with missing weather code."""

    hourly = deepcopy(sample_hourly)

    hourly["weather_code"][0] = None

    rows, warnings, skipped = forecasts.build_forecast_rows(
        manila_city,
        hourly,
        fetched_at,
    )

    assert skipped >= 1

    assert any(
        "Missing weather code" in warning
        for warning in warnings
    )


# ============================================================
# DATABASE UPSERT TESTS
# ============================================================

def test_save_forecasts_uses_upsert(monkeypatch, fetched_at):
    """Verify that database saving uses PostgreSQL UPSERT."""

    class FakeCursor:
        def __init__(self):
            self.sql = None
            self.rows = []

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc_value, traceback):
            return False

        def executemany(self, sql, rows):
            self.sql = sql
            self.rows = list(rows)

    class FakeConnection:
        def __init__(self):
            self.fake_cursor = FakeCursor()
            self.committed = False
            self.closed = False

        def cursor(self):
            return self.fake_cursor

        def commit(self):
            self.committed = True

        def rollback(self):
            pass

        def close(self):
            self.closed = True

    fake_connection = FakeConnection()

    monkeypatch.setattr(
        forecasts,
        "get_db_connection",
        lambda: fake_connection,
    )

    test_rows = [
        (
            "manila",
            fetched_at,
            28.0,
            30.0,
            60,
            3,
            fetched_at,
        )
    ]

    saved = forecasts.save_forecasts(test_rows)

    assert saved == 1

    assert "ON CONFLICT (city_id, forecast_time)" in (
        fake_connection.fake_cursor.sql
    )

    assert "DO UPDATE SET" in fake_connection.fake_cursor.sql

    assert fake_connection.fake_cursor.rows == test_rows
    assert fake_connection.committed is True
    assert fake_connection.closed is True


def test_empty_forecast_list_does_not_connect_to_database(monkeypatch):
    """Do not connect to PostgreSQL when there are no records."""

    monkeypatch.setattr(
        forecasts,
        "get_db_connection",
        lambda: pytest.fail(
            "Database connection should not be attempted."
        ),
    )

    assert forecasts.save_forecasts([]) == 0
