import pytest

from app.rules import (
    HEAT_DELIKADO_THRESHOLD,
    HEAT_MAG_INGAT_THRESHOLD,
    RAINY_THRESHOLD,
    day_heat_level,
    heat_level,
    is_rainy,
    rainy_hours,
)


def test_threshold_constants():
    assert RAINY_THRESHOLD == 60
    assert HEAT_MAG_INGAT_THRESHOLD == 33
    assert HEAT_DELIKADO_THRESHOLD == 42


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


@pytest.mark.parametrize(
    ("feels_like", "expected"),
    [
        # Rules doc examples (docs/rules.md Section 3)
        (30, "OK"),         # Example 1: Feels like 30°C -> OK
        (38, "Mag-ingat"),  # Example 2: Feels like 38°C -> Mag-ingat
        (44, "Delikado"),   # Example 3: Feels like 44°C -> Delikado
        (41, "Mag-ingat"),  # Example 5: Feels like 41°C -> Mag-ingat
        # Boundary and decimal edge cases (docs/rules.md Section 2)
        (-5, "OK"),
        (0, "OK"),
        (32, "OK"),
        (32.9, "OK"),
        (32.99, "OK"),
        (33, "Mag-ingat"),
        (33.0, "Mag-ingat"),
        (41.5, "Mag-ingat"),
        (41.9, "Mag-ingat"),
        (41.99, "Mag-ingat"),
        (42, "Delikado"),
        (42.0, "Delikado"),
        (42.1, "Delikado"),
        # Missing / invalid inputs
        (None, None),
        (True, None),
        (False, None),
        ("35", None),
        (float("nan"), None),
        (float("inf"), None),
        (float("-inf"), None),
    ],
)
def test_heat_level(feels_like, expected):
    assert heat_level(feels_like) == expected


def test_rules_doc_five_examples():
    # 1. Feels like 30°C -> OK
    assert heat_level(30) == "OK"
    # 2. Feels like 38°C -> Mag-ingat
    assert heat_level(38) == "Mag-ingat"
    # 3. Feels like 44°C -> Delikado
    assert heat_level(44) == "Delikado"
    # 4. Rain chance is 75% -> Rainy
    assert is_rainy(75) is True
    # 5. Rain chance is 40% and feels like 41°C -> Not Rainy + Mag-ingat
    assert is_rainy(40) is False
    assert heat_level(41) == "Mag-ingat"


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


def test_day_heat_level_uses_hottest_hour_between_8am_and_5pm():
    hours = [
        {"time": "2026-11-12T07:00", "apparent_temperature": 45},  # Outside window
        {"time": "2026-11-12T08:00", "apparent_temperature": 30},  # 8am inclusive (Example 1)
        {"time": "2026-11-12T12:00", "apparent_temperature": 38},  # Hottest in window (Example 2)
        {"time": "2026-11-12T15:00", "apparent_temperature": 35},
        {"time": "2026-11-12T17:00", "apparent_temperature": 32},  # 5pm inclusive
        {"time": "2026-11-12T18:00", "apparent_temperature": 44},  # Outside window
    ]
    assert day_heat_level(hours) == "Mag-ingat"


@pytest.mark.parametrize(
    ("boundary_time", "temp", "expected"),
    [
        ("2026-11-12T07:59", 44, None),
        ("2026-11-12T08:00", 32.9, "OK"),
        ("2026-11-12T08:00", 33, "Mag-ingat"),
        ("2026-11-12T17:00", 41.5, "Mag-ingat"),
        ("2026-11-12T17:00", 42, "Delikado"),
        ("2026-11-12T17:01", 44, None),
        ("2026-11-12T17:30", 44, None),
    ],
)
def test_day_heat_level_time_and_threshold_edges(boundary_time, temp, expected):
    assert day_heat_level([{"time": boundary_time, "apparent_temperature": temp}]) == expected


def test_day_heat_level_supports_multiple_input_formats():
    # Open-Meteo columnar format with missing/NaN entries and out-of-window spike
    columnar = {
        "time": [
            "2026-11-12T07:00",
            "2026-11-12T08:00",
            "2026-11-12T11:00",
            "2026-11-12T13:00",
            "2026-11-12T17:00",
            "2026-11-12T18:00",
        ],
        "apparent_temperature": [45, None, 41.9, float("nan"), 30, 46],
    }
    assert day_heat_level(columnar) == "Mag-ingat"

    # feels_like key + timezone-aware ISO timestamps
    by_feels_like = [
        {"time": "2026-11-12T08:00:00+08:00", "feels_like": 30},
        {"time": "2026-11-12T14:00:00+08:00", "feels_like": 44},  # Example 3
    ]
    assert day_heat_level(by_feels_like) == "Delikado"

    # Mapping of time strings or hour ints to feels-like temps
    assert day_heat_level({"07:00": 45, "08:00": 32.9, "17:00": 32.5, "18:00": 45}) == "OK"
    assert day_heat_level({"8am": 33, "5pm": 42, "6pm": 30}) == "Delikado"
    assert day_heat_level([{"hour": 8, "feels_like": 41}, {"hour": 18, "feels_like": 45}]) == "Mag-ingat"


def test_day_heat_level_missing_or_empty_inputs():
    assert day_heat_level(None) is None
    assert day_heat_level([]) is None
    assert day_heat_level({}) is None
    assert day_heat_level([{"time": "2026-11-12T06:00", "apparent_temperature": 45}]) is None
    assert day_heat_level([{"time": "2026-11-12T12:00", "apparent_temperature": None}]) is None
    assert day_heat_level([{"time": "2026-11-12T12:00", "apparent_temperature": float("nan")}]) is None
    assert day_heat_level([{"time": "2026-11-12T12:00"}]) is None
    assert day_heat_level([{"apparent_temperature": 44}]) is None
