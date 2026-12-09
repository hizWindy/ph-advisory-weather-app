
from datetime import datetime, timedelta, timezone

from app.data.report import (
    build_city_reports,
    check_gaps,
    check_odd_values,
)


NOW = datetime(2026, 12, 8, 12, 0, tzinfo=timezone.utc)
FRESH_FETCH = NOW - timedelta(minutes=15)
OLD_FETCH = NOW - timedelta(hours=2)


def make_row(
    city_id="manila",
    city_name="Manila",
    forecast_time=None,
    temperature=30.0,
    feels_like=32.0,
    rain_chance=30,
    weather_code=1,
    fetched_at=FRESH_FETCH,
):
    """Create a forecast database row for testing."""

    return (
        city_id,
        city_name,
        forecast_time or NOW,
        temperature,
        feels_like,
        rain_chance,
        weather_code,
        fetched_at,
    )


def test_build_city_reports_includes_all_cities():
    """Every registered city should appear, even without forecasts."""

    rows = [
        make_row(),
        (
            "cebu",
            "Cebu City",
            None,
            None,
            None,
            None,
            None,
            None,
        ),
    ]

    reports = build_city_reports(rows, now=NOW)

    assert len(reports) == 2
    assert reports[0]["city_id"] == "manila"
    assert reports[1]["city_id"] == "cebu"



def test_hours_saved_counts_records_from_all_fetch_batches():
    """Older saved records should not be excluded from the count."""

    old_forecast_time = NOW - timedelta(hours=2)
    new_forecast_time = NOW - timedelta(hours=1)

    rows = [
        make_row(
            forecast_time=old_forecast_time,
            fetched_at=OLD_FETCH,
        ),
        make_row(
            forecast_time=new_forecast_time,
            fetched_at=FRESH_FETCH,
        ),
    ]

    reports = build_city_reports(rows, now=NOW)
    report = reports[0]

    assert report["hours_saved"] == 2
    assert report["newest_fetched_at"] == FRESH_FETCH
    assert report["status"] == "HEALTHY"



def test_old_data_is_marked():
    """Data older than one hour should be marked OLD DATA."""

    rows = [
        make_row(
            fetched_at=OLD_FETCH,
        )
    ]

    reports = build_city_reports(rows, now=NOW)

    assert reports[0]["status"] == "OLD DATA"


def test_fresh_data_is_marked_healthy():
    """Recent data without issues should be marked HEALTHY."""

    rows = [
        make_row(
            fetched_at=FRESH_FETCH,
        )
    ]

    reports = build_city_reports(rows, now=NOW)

    assert reports[0]["status"] == "HEALTHY"


def test_missing_hours_are_detected():
    """Missing hourly forecast intervals should be reported."""

    records = [
        {
            "forecast_time": NOW,
        },
        {
            "forecast_time": NOW + timedelta(hours=2),
        },
    ]

    gaps = check_gaps(records)

    assert len(gaps) == 1
    assert "1 missing hour(s)" in gaps[0]


def test_odd_values_are_detected():
    """Suspicious weather values should be reported."""

    records = [
        {
            "forecast_time": NOW,
            "temperature": -100,
            "feels_like": 30,
            "rain_chance": 150,
            "weather_code": 999,
        }
    ]

    issues = check_odd_values(records)

    assert any("Temperature" in issue for issue in issues)
    assert any("Rain probability" in issue for issue in issues)
    assert any("weather code" in issue.lower() for issue in issues)


def test_city_without_forecasts_is_marked_no_data():
    """A registered city without forecast records should be identified."""

    rows = [
        (
            "davao",
            "Davao City",
            None,
            None,
            None,
            None,
            None,
            None,
        )
    ]

    reports = build_city_reports(rows, now=NOW)

    assert reports[0]["hours_saved"] == 0
    assert reports[0]["newest_fetched_at"] is None
    assert reports[0]["status"] == "NO DATA"


def test_gap_free_records_have_no_gaps():
    """Consecutive hourly forecasts should have no gaps."""

    records = [
        {
            "forecast_time": NOW,
        },
        {
            "forecast_time": NOW + timedelta(hours=1),
        },
        {
            "forecast_time": NOW + timedelta(hours=2),
        },
    ]

    assert check_gaps(records) == []
