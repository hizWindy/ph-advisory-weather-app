import pytest

from app.rules import RAINY_THRESHOLD, is_rainy, rainy_hours


def test_rainy_threshold_constant():
    assert RAINY_THRESHOLD == 60


@pytest.mark.parametrize(
    ("rain_chance", "expected"),
    [
        # Rules doc examples (docs/rules.md Section 3)
        (75, True),   # Example 4: Rain chance is 75% -> Rainy
        (40, False),  # Example 5: Rain chance is 40% -> Not Rainy
        # Boundary and edge cases
        (59, False),
        (59.9, False),
        (60, True),
        (60.0, True),
        (100, True),
        (0, False),
        (None, False),
        (float("nan"), False),
    ],
)
def test_is_rainy(rain_chance, expected):
    assert is_rainy(rain_chance) is expected


def test_rainy_hours_with_rules_doc_examples_and_boundaries():
    hours = [
        {"time": "2026-11-12T08:00", "precipitation_probability": 40},   # Rules doc Example 5
        {"time": "2026-11-12T09:00", "precipitation_probability": 59},   # Just below limit
        {"time": "2026-11-12T10:00", "precipitation_probability": 60},   # Exact limit
        {"time": "2026-11-12T15:00", "precipitation_probability": 75},   # Rules doc Example 4
        {"time": "2026-11-12T18:00", "precipitation_probability": 100},  # Maximum
        {"time": "2026-11-12T20:00", "precipitation_probability": None}, # Missing value
        {"time": "2026-11-12T21:00"},                                    # Missing key
    ]

    result = rainy_hours(hours)

    assert result == [
        {"time": "2026-11-12T10:00", "precipitation_probability": 60},
        {"time": "2026-11-12T15:00", "precipitation_probability": 75},
        {"time": "2026-11-12T18:00", "precipitation_probability": 100},
    ]


def test_rainy_hours_supports_rain_chance_and_chance_percent_keys():
    by_rain_chance = [
        {"time": "08:00", "rain_chance": 59},
        {"time": "17:00", "rain_chance": 60},
    ]
    assert rainy_hours(by_rain_chance) == [{"time": "17:00", "rain_chance": 60}]

    by_chance_percent = [
        {"time": "2026-11-12T07:00:00+08:00", "chance_percent": 40},
        {"time": "2026-11-12T18:00:00+08:00", "chance_percent": 75},
    ]
    assert rainy_hours(by_chance_percent) == [
        {"time": "2026-11-12T18:00:00+08:00", "chance_percent": 75}
    ]


def test_rainy_hours_with_open_meteo_columnar_dict():
    hourly = {
        "time": [
            "2026-11-12T08:00",
            "2026-11-12T09:00",
            "2026-11-12T10:00",
            "2026-11-12T15:00",
            "2026-11-12T18:00",
            "2026-11-12T19:00",
        ],
        "precipitation_probability": [40, 59, 60, 75, 100, None],
    }

    assert rainy_hours(hourly) == [
        {"time": "2026-11-12T10:00", "precipitation_probability": 60},
        {"time": "2026-11-12T15:00", "precipitation_probability": 75},
        {"time": "2026-11-12T18:00", "precipitation_probability": 100},
    ]


def test_rainy_hours_with_numeric_list_and_missing_values():
    assert rainy_hours([40, 59, 60, 75, 100, None]) == [60, 75, 100]
    assert rainy_hours([0, 40, 59]) == []
    assert rainy_hours([]) == []
    assert rainy_hours(None) == []
