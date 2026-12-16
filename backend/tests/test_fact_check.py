"""Offline tests for Ticket #58 payo fact-checking."""

from __future__ import annotations

import logging
from types import SimpleNamespace

import pytest

from app.ai.fact_check import check_payo, get_payo_check_issues
from app.ai.payo import make_payo


@pytest.fixture
def facts():
    return {
        "city": "Manila",
        "date": "2026-12-02",
        "language": "taglish",
        "rain_chance_by_hour": [
            {"time": "2026-12-02T17:00:00+08:00", "chance_percent": 70},
            {"time": "2026-12-02T19:00:00+08:00", "chance_percent": 30},
        ],
        "leave_time": "17:00",
        "rain_chance_at_leave_percent": 70,
        "is_rainy_at_leave": True,
        "return_time": "19:00",
        "rain_chance_at_return_percent": 30,
        "is_rainy_at_return": False,
        "heat_level": "OK",
    }


def test_good_payo_passes_unchanged(facts):
    text = "Mataas ang chance ng ulan sa alis mo ng 5 PM. Magdala ka ng payong, ha."
    assert check_payo(text, facts) is True
    assert get_payo_check_issues(text, facts) == []


def test_24_hour_time_is_matched_to_fact_time(facts):
    text = "Mataas ang chance ng ulan sa alis mo ng 17:00. Magdala ka ng payong."
    assert check_payo(text, facts) is True


def test_rejects_made_up_number(facts):
    text = "May 95% chance ng ulan sa alis mo ng 5 PM. Magdala ka ng payong."
    issues = get_payo_check_issues(text, facts)
    assert check_payo(text, facts) is False
    assert any("number not present in facts" in issue and "95" in issue for issue in issues)



def test_timezone_offset_is_not_treated_as_a_supported_weather_number(facts):
    text = "There is an 8% chance of rain at 5 PM. Bring an umbrella."
    assert check_payo(text, facts) is False
    assert any("number not present in facts" in issue and "8" in issue for issue in get_payo_check_issues(text, facts))

def test_rejects_made_up_time(facts):
    text = "Mataas ang chance ng ulan sa alis mo ng 8 PM. Magdala ka ng payong."
    issues = get_payo_check_issues(text, facts)
    assert check_payo(text, facts) is False
    assert any("time not present in facts" in issue for issue in issues)


@pytest.mark.parametrize(
    "text",
    [
        "No classes tomorrow because of the rain. Magdala ka ng payong.",
        "There is a work suspension today. Stay safe.",
        "Walang pasok bukas dahil sa ulan. Magdala ka ng payong.",
        "Suspendido ang klase bukas. Ingat sa biyahe.",
        "Cancelled ang trabaho bukas. Manatiling ligtas.",
    ],
)
def test_rejects_class_or_work_suspension_mentions(facts, text):
    issues = get_payo_check_issues(text, facts)
    assert check_payo(text, facts) is False
    assert any("suspension" in issue for issue in issues)


def test_rejects_three_or_more_sentences(facts):
    text = (
        "Mataas ang chance ng ulan sa alis mo ng 5 PM. "
        "Magdala ka ng payong. "
        "Ingat sa biyahe."
    )
    issues = get_payo_check_issues(text, facts)
    assert check_payo(text, facts) is False
    assert any("fewer than 3" in issue for issue in issues)


def test_rejects_empty_text(facts):
    assert check_payo("  ", facts) is False


class FakeModel:
    def __init__(self, text: str):
        self.text = text

    def invoke(self, messages):
        return SimpleNamespace(
            content=self.text,
            response_metadata={"finish_reason": "stop"},
        )


def test_make_payo_uses_backup_and_logs_made_up_number(monkeypatch, facts, caplog):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test prompt")
    with caplog.at_level(logging.WARNING, logger="app.ai.payo"):
        result = make_payo(
            facts,
            model=FakeModel(
                "May 95% chance ng ulan sa alis mo ng 5 PM. Magdala ka ng payong."
            ),
        )

    assert result["message_source"] == "backup"
    assert result["payo"]
    assert "number not present in facts" in caplog.text


def test_make_payo_uses_backup_and_logs_suspension_line(monkeypatch, facts, caplog):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test prompt")
    with caplog.at_level(logging.WARNING, logger="app.ai.payo"):
        result = make_payo(
            facts,
            model=FakeModel(
                "No classes tomorrow because of the rain. Magdala ka ng payong."
            ),
        )

    assert result["message_source"] == "backup"
    assert result["payo"]
    assert "class/work suspension" in caplog.text



def test_make_payo_uses_backup_for_three_sentence_response(monkeypatch, facts, caplog):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test prompt")
    with caplog.at_level(logging.WARNING, logger="app.ai.payo"):
        result = make_payo(
            facts,
            model=FakeModel(
                "Mataas ang chance ng ulan sa alis mo ng 5 PM. "
                "Magdala ka ng payong. Ingat sa biyahe."
            ),
        )

    assert result["message_source"] == "backup"
    assert "fewer than 3" in caplog.text

def test_make_payo_returns_good_payo_unchanged(monkeypatch, facts):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_system_prompt", lambda: "test prompt")
    good_text = "Mataas ang chance ng ulan sa alis mo ng 5 PM. Magdala ka ng payong, ha."
    result = make_payo(facts, model=FakeModel(good_text))
    assert result == {"payo": good_text, "message_source": "ai"}
