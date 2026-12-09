
import app.data.refresh_all as refresh_module


def test_refresh_all_updates_cities(monkeypatch):
    cities = [
        {"id": "manila", "name": "Manila"},
        {"id": "makati", "name": "Makati City"},
    ]

    monkeypatch.setattr(
        refresh_module,
        "get_all_cities",
        lambda: cities,
    )

    monkeypatch.setattr(
        refresh_module,
        "refresh_city",
        lambda city_id: {"saved": 168},
    )

    pauses = []

    monkeypatch.setattr(
        refresh_module.time,
        "sleep",
        lambda seconds: pauses.append(seconds),
    )

    results = refresh_module.refresh_all()

    assert results["total"] == 2
    assert len(results["updated"]) == 2
    assert len(results["skipped"]) == 0
    assert len(results["failed"]) == 0
    assert pauses == [1]


def test_refresh_all_continues_after_city_failure(monkeypatch):
    cities = [
        {"id": "manila", "name": "Manila"},
        {"id": "cebu", "name": "Cebu City"},
        {"id": "makati", "name": "Makati City"},
    ]

    processed = []

    monkeypatch.setattr(
        refresh_module,
        "get_all_cities",
        lambda: cities,
    )

    def fake_refresh(city_id):
        processed.append(city_id)

        if city_id == "cebu":
            raise RuntimeError("Simulated API failure")

        return {"saved": 168}

    monkeypatch.setattr(
        refresh_module,
        "refresh_city",
        fake_refresh,
    )

    monkeypatch.setattr(
        refresh_module.time,
        "sleep",
        lambda seconds: None,
    )

    results = refresh_module.refresh_all()

    assert processed == ["manila", "cebu", "makati"]
    assert len(results["updated"]) == 2
    assert len(results["failed"]) == 1
    assert results["failed"][0]["city_id"] == "cebu"


def test_refresh_all_skips_city_with_no_saved_records(monkeypatch):
    cities = [
        {"id": "manila", "name": "Manila"},
    ]

    monkeypatch.setattr(
        refresh_module,
        "get_all_cities",
        lambda: cities,
    )

    monkeypatch.setattr(
        refresh_module,
        "refresh_city",
        lambda city_id: {"saved": 0},
    )

    results = refresh_module.refresh_all()

    assert len(results["updated"]) == 0
    assert len(results["skipped"]) == 1
    assert len(results["failed"]) == 0


def test_refresh_all_handles_empty_city_list(monkeypatch):
    monkeypatch.setattr(
        refresh_module,
        "get_all_cities",
        lambda: [],
    )

    results = refresh_module.refresh_all()

    assert results["total"] == 0
    assert results["updated"] == []
    assert results["skipped"] == []
    assert results["failed"] == []
