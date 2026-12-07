"""Offline tests for Ticket #57 deterministic backup payo generation."""

from __future__ import annotations

import json
import re
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.ai.backup import backup_payo
from app.ai.fact_check import check_payo
from app.ai.payo import PayoConfigurationError, make_payo

BACKEND_DIR = Path(__file__).resolve().parents[1]
SAMPLES_FILE = BACKEND_DIR / "ai" / "samples.md"


def _first_sample_facts() -> dict:
    source = SAMPLES_FILE.read_text(encoding="utf-8")
    section = re.split(r"(?=^## Case \d+)", source, flags=re.MULTILINE)
    for item in section:
        match = re.search(r"### Facts in\s*```json\s*(.*?)\s*```", item, re.DOTALL)
        if match:
            return json.loads(match.group(1))
    raise AssertionError("No JSON facts found in samples.md")


def _facts(heat: str, lang: str, rain: str) -> dict:
    facts = _first_sample_facts()
    facts["heat_level"] = heat
    facts["language"] = lang
    facts["leave_time"] = None
    facts["rain_chance_at_leave_percent"] = None
    facts["return_time"] = None
    facts["rain_chance_at_return_percent"] = None

    if rain == "high":
        facts["rain_chance_by_hour"] = [
            {"time": "2026-11-16T17:00:00+08:00", "chance_percent": 70}
        ]
    elif rain == "zero":
        facts["rain_chance_by_hour"] = [
            {"time": "2026-11-16T08:00:00+08:00", "chance_percent": 0},
            {"time": "2026-11-16T12:00:00+08:00", "chance_percent": 0},
        ]
    elif rain == "low":
        facts["rain_chance_by_hour"] = [
            {"time": "2026-11-16T08:00:00+08:00", "chance_percent": 10},
            {"time": "2026-11-16T12:00:00+08:00", "chance_percent": 25},
        ]
    elif rain == "missing":
        facts["rain_chance_by_hour"] = []
    else:
        raise AssertionError(f"Unknown rain scenario: {rain}")
    return facts


def _sentence_count(text: str) -> int:
    return len(re.findall(r"[.!?]+(?:[\"'’”)]*)?(?=\s|$)", text.strip()))


@pytest.mark.parametrize("lang", ["taglish", "english"])
@pytest.mark.parametrize("heat", ["OK", "Mag-ingat", "Delikado"])
@pytest.mark.parametrize("rain", ["high", "zero"])
def test_backup_covers_rain_and_no_rain_for_each_heat_and_language(heat, lang, rain):
    text = backup_payo(_facts(heat, lang, rain), lang)
    assert text
    assert 2 <= _sentence_count(text) < 3
    assert check_payo(text, _facts(heat, lang, rain))
    if rain == "high":
        assert "5 PM" in text
        if lang == "taglish":
            assert "chance ng ulan" in text
            assert "payong" in text
        else:
            assert "chance of rain" in text
            assert "umbrella" in text
    else:
        if lang == "taglish":
            assert "Walang ulan na forecast" in text
        else:
            assert "No rain is forecast" in text


@pytest.mark.parametrize("lang", ["taglish", "english"])
@pytest.mark.parametrize("heat", ["OK", "Mag-ingat", "Delikado"])
def test_backup_handles_low_and_missing_rain_data(heat, lang):
    low = backup_payo(_facts(heat, lang, "low"), lang)
    missing = backup_payo(_facts(heat, lang, "missing"), lang)
    assert 2 <= _sentence_count(low) < 3
    assert 2 <= _sentence_count(missing) < 3
    assert check_payo(low, _facts(heat, lang, "low"))
    assert check_payo(missing, _facts(heat, lang, "missing"))
    if lang == "taglish":
        assert "Mababa lang ang chance ng ulan" in low
        assert "Walang available na rain forecast" in missing
    else:
        assert "chance of rain is low" in low
        assert "not available right now" in missing


def test_backup_uses_leave_and_return_context_and_formats_time():
    facts = _facts("OK", "taglish", "low")
    facts["leave_time"] = "07:00"
    facts["rain_chance_at_leave_percent"] = 15
    facts["return_time"] = "17:00"
    facts["rain_chance_at_return_percent"] = 75
    facts["rain_chance_by_hour"] = [
        {"time": "2026-11-16T07:00:00+08:00", "chance_percent": 15},
        {"time": "2026-11-16T17:00:00+08:00", "chance_percent": 75},
    ]
    text = backup_payo(facts, "taglish")
    assert "uwian mo ng 5 PM" in text


def test_backup_rejects_unsupported_language():
    with pytest.raises(ValueError, match="lang must be"):
        backup_payo(_facts("OK", "taglish", "low"), "filipino")


def test_make_payo_returns_ai_source_when_model_succeeds(monkeypatch):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test system prompt")

    class FakeModel:
        def invoke(self, messages):
            return SimpleNamespace(
                content="Mataas ang chance ng ulan bandang 5 PM. Magdala ka ng payong, ha.",
                response_metadata={"finish_reason": "stop"},
            )

    result = make_payo(_facts("OK", "taglish", "high"), model=FakeModel())
    assert result["message_source"] == "ai"
    assert result["payo"].startswith("Mataas ang chance")


def test_make_payo_falls_back_when_api_key_or_model_configuration_is_missing(monkeypatch):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test system prompt")

    def missing_key_model():
        raise PayoConfigurationError("OPENROUTER_API_KEY is missing")

    monkeypatch.setattr(payo_module, "_build_model", missing_key_model)
    facts = _facts("Mag-ingat", "taglish", "low")
    result = make_payo(facts)
    assert result["message_source"] == "backup"
    assert "Based sa heat level" in result["payo"]



def test_turning_off_api_key_returns_backup_instead_of_crashing(monkeypatch):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test system prompt")
    monkeypatch.setattr(payo_module, "load_dotenv", lambda **kwargs: None)
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)

    facts = _facts("OK", "english", "high")
    result = make_payo(facts)
    assert result["message_source"] == "backup"
    assert "chance of rain" in result["payo"]

def test_make_payo_falls_back_on_timeout(monkeypatch):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test system prompt")

    class TimeoutModel:
        def invoke(self, messages):
            raise TimeoutError("simulated timeout")

    facts = _facts("Delikado", "english", "high")
    result = make_payo(facts, model=TimeoutModel())
    assert result["message_source"] == "backup"
    assert "heat is dangerous" in result["payo"]
    assert "chance of rain" in result["payo"]


def test_make_payo_falls_back_on_empty_or_truncated_model_response(monkeypatch):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test system prompt")

    class EmptyModel:
        def invoke(self, messages):
            return SimpleNamespace(content="", response_metadata={"finish_reason": "stop"})

    class TruncatedModel:
        def invoke(self, messages):
            return SimpleNamespace(
                content="Mataas ang chance ng ulan bandang 5 PM. Magdala ka ng payong.",
                response_metadata={"finish_reason": "length"},
            )

    facts = _facts("OK", "taglish", "high")
    assert make_payo(facts, model=EmptyModel())["message_source"] == "backup"
    assert make_payo(facts, model=TruncatedModel())["message_source"] == "backup"


def test_make_payo_does_not_hide_invalid_facts_with_backup():
    facts = _facts("OK", "taglish", "low")
    facts["heat_level"] = "Extreme"
    with pytest.raises(ValueError, match="heat_level"):
        make_payo(facts)
