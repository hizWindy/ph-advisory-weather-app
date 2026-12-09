from scripts import fetch_forecast
from scripts.fetch_forecast import get_city_by_id, validate_forecast


def test_valid_forecast_has_no_warnings():
    hourly = {
        "time": ["2026-11-14T00:00", "2026-11-14T01:00"],
        "temperature_2m": [27, 26.5],
        "precipitation_probability": [0, 100],
    }

    assert validate_forecast(hourly) == []


def test_rain_probability_over_100_is_flagged():
    # Simulated forecast data with an invalid rain probability
    hourly = {
        "time": ["2026-11-14T00:00"],
        "temperature_2m": [27],
        "precipitation_probability": [120],
    }

    assert validate_forecast(hourly) == [
        "Rain probability out of range at index 0: 120%."
    ]


def test_missing_values_and_short_arrays_are_flagged():
    hourly = {
        "time": ["2026-11-14T00:00", "2026-11-14T01:00"],
        "temperature_2m": [None],
        "precipitation_probability": [50, None],
    }

    warnings = validate_forecast(hourly)

    assert "temperature_2m has 1 values, but time has 2 values." in warnings
    assert "Missing temperature at index 0." in warnings
    assert "Missing temperature at index 1." in warnings
    assert "Missing rain probability at index 1." in warnings


def test_missing_hourly_arrays_are_flagged():
    warnings = validate_forecast({})

    assert "Missing or invalid time array." in warnings
    assert "Forecast time array is empty." in warnings


def test_get_city_by_id_reads_the_city_list():
    city = get_city_by_id("manila")

    assert city is not None
    assert city["timezone"] == "Asia/Manila"
    assert get_city_by_id("not-a-real-city") is None


def test_fetch_forecast_uses_ten_second_timeout(monkeypatch):
    captured = {}

    class FakeResponse:
        def raise_for_status(self):
            pass

        def json(self):
            return {"hourly": {"time": ["2026-12-02T00:00"]}}

    def fake_get(url, *, params, timeout):
        captured["timeout"] = timeout
        return FakeResponse()

    monkeypatch.setattr(fetch_forecast.httpx, "get", fake_get)
    fetch_forecast.fetch_forecast(
        {
            "latitude": 14.6,
            "longitude": 121.0,
            "timezone": "Asia/Manila",
        }
    )

    assert captured["timeout"] == 10.0
