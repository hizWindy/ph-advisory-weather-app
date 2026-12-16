"""Offline tests for Ticket #56. These tests never call OpenRouter."""

from __future__ import annotations

import json
import re
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.ai.payo import (
    MODEL_NAME,
    load_system_prompt,
    make_payo,
    validate_facts,
)

BACKEND_DIR = Path(__file__).resolve().parents[1]
SAMPLES_FILE = BACKEND_DIR / "ai" / "samples.md"


class FakeModel:
    """Small LangChain-compatible fake; invoke() makes no network request."""

    def __init__(self, content: str, finish_reason: str = "stop"):
        self.content = content
        self.finish_reason = finish_reason
        self.calls = []

    def invoke(self, messages):
        self.calls.append(messages)
        return SimpleNamespace(
            content=self.content,
            response_metadata={"finish_reason": self.finish_reason},
        )


def load_first_three_sample_facts() -> list[dict]:
    if not SAMPLES_FILE.is_file():
        raise AssertionError(
            f"Expected Ticket #28 samples at {SAMPLES_FILE}. "
            "Keep backend/ai/samples.md in the repository before running these tests."
        )

    source = SAMPLES_FILE.read_text(encoding="utf-8")
    case_sections = re.split(r"(?=^## Case \d+)", source, flags=re.MULTILINE)
    facts_list = []
    for section in case_sections:
        match = re.search(r"### Facts in\s*```json\s*(.*?)\s*```", section, re.DOTALL)
        if match:
            facts_list.append(json.loads(match.group(1)))
        if len(facts_list) == 3:
            break

    assert len(facts_list) == 3, "Expected at least three JSON sample inputs in samples.md"
    return facts_list


def test_prompt_loads_system_prompt_and_few_shot_examples():
    prompt = load_system_prompt()
    assert "You are PH Weather Advisor" in prompt
    assert "IMPORTANT" in prompt
    assert "STYLE EXAMPLES FROM THE PROJECT SAMPLES" in prompt
    assert "Based sa heat level" in prompt


def test_make_payo_returns_two_sentence_text_for_three_samples():
    facts_samples = load_first_three_sample_facts()
    generated = [
        "Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig kapag nasa labas. Mababa lang ang chance ng ulan ng 12 PM, kaya yung init ang bantayan mo ngayon.",
        "Mataas ang chance ng ulan sa pag-alis mo ng 5 PM, kaya magdala ka ng payong. Pwede ka ring maghintay muna dahil mas mababa na ang chance ng ulan ng 7 PM.",
        "Mataas ang chance ng ulan halos buong araw, lalo na bandang 12 PM. Magdala ka ng payong o kapote kung lalabas ka.",
    ]

    for facts, answer in zip(facts_samples, generated, strict=True):
        fake = FakeModel(answer)
        result = make_payo(facts, model=fake)
        assert result["payo"] == answer
        assert result["message_source"] == "ai"
        assert len(fake.calls) == 1
        assert len(fake.calls[0]) == 2
        assert "FACTS (JSON)" in fake.calls[0][1][1]


def test_make_payo_rejects_one_sentence():
    facts = load_first_three_sample_facts()[0]
    fake = FakeModel("Mataas ang chance ng ulan sa alis mo.")
    result = make_payo(facts, model=fake)
    assert result["message_source"] == "backup"
    assert result["payo"]


def test_make_payo_rejects_truncated_response():
    facts = load_first_three_sample_facts()[0]
    fake = FakeModel(
        "Mataas ang chance ng ulan sa alis mo. Magdala ka ng payong.",
        finish_reason="length",
    )
    result = make_payo(facts, model=fake)
    assert result["message_source"] == "backup"
    assert result["payo"]


def test_validate_facts_rejects_invalid_language():
    facts = load_first_three_sample_facts()[0]
    facts["language"] = "filipino"
    with pytest.raises(ValueError, match="language"):
        validate_facts(facts)


def test_validate_facts_rejects_unsupported_extra_field():
    facts = load_first_three_sample_facts()[0]
    facts["temperature"] = 35
    with pytest.raises(ValueError, match="Unexpected facts fields"):
        validate_facts(facts)


def test_validate_facts_requires_rainy_flags():
    facts = load_first_three_sample_facts()[0]
    del facts["is_rainy_at_leave"]
    with pytest.raises(ValueError, match="is_rainy_at_leave"):
        validate_facts(facts)


def test_validate_facts_requires_rainy_flags_to_be_bool_or_null():
    facts = load_first_three_sample_facts()[0]
    facts["leave_time"] = "07:00"
    facts["rain_chance_at_leave_percent"] = 20
    facts["is_rainy_at_leave"] = 0
    with pytest.raises(ValueError, match="is_rainy_at_leave must be a boolean or null"):
        validate_facts(facts)


@pytest.mark.parametrize(
    ("chance", "flag"),
    [
        (60, False),
        (59, True),
        (None, False),
        (60, None),
    ],
)
def test_validate_facts_requires_rainy_flags_to_match_probabilities(chance, flag):
    facts = load_first_three_sample_facts()[0]
    facts["leave_time"] = "07:00" if chance is not None else None
    facts["rain_chance_at_leave_percent"] = chance
    facts["is_rainy_at_leave"] = flag

    with pytest.raises(ValueError, match="is_rainy_at_leave must match"):
        validate_facts(facts)


def test_validate_facts_accepts_rainy_threshold_boundary():
    facts = load_first_three_sample_facts()[0]
    facts["leave_time"] = "07:00"
    facts["rain_chance_at_leave_percent"] = 59
    facts["is_rainy_at_leave"] = False
    facts["return_time"] = "18:00"
    facts["rain_chance_at_return_percent"] = 60
    facts["is_rainy_at_return"] = True
    validate_facts(facts)


def test_production_model_defaults():
    from app.ai.payo import MODEL_NAME, SECONDARY_MODEL_NAME

    assert MODEL_NAME == "anthropic/claude-haiku-5.5"
    assert SECONDARY_MODEL_NAME == "openai/gpt-5.6-luna"
    assert MODEL_NAME != SECONDARY_MODEL_NAME


def test_build_model_uses_env_key_and_ten_second_timeout(monkeypatch):
    import sys
    import types

    from app.ai import payo as payo_module

    captured = {}

    class FakeChatOpenRouter:
        def __init__(self, **kwargs):
            captured.update(kwargs)

    fake_module = types.ModuleType("langchain_openrouter")
    fake_module.ChatOpenRouter = FakeChatOpenRouter
    monkeypatch.setitem(sys.modules, "langchain_openrouter", fake_module)
    monkeypatch.setattr(payo_module, "load_dotenv", lambda **kwargs: None)
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key-not-real")

    payo_module._build_model()

    assert captured["model"] == MODEL_NAME
    assert captured["api_key"] == "test-key-not-real"
    assert captured["timeout"] == 10_000
    assert captured["max_retries"] == 0


def test_build_model_requires_api_key(monkeypatch):
    from app.ai import payo as payo_module

    monkeypatch.setattr(payo_module, "load_dotenv", lambda **kwargs: None)
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    with pytest.raises(payo_module.PayoConfigurationError, match="OPENROUTER_API_KEY"):
        payo_module._build_model()


def test_live_smoke_script_reads_three_sample_facts():
    import importlib.util

    smoke_path = BACKEND_DIR / "scripts" / "smoke_test_payo.py"
    spec = importlib.util.spec_from_file_location("smoke_test_payo", smoke_path)
    assert spec is not None and spec.loader is not None
    smoke = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(smoke)
    facts_samples = smoke.load_first_three_facts()
    assert len(facts_samples) == 3
    assert all("city" in item and "heat_level" in item for item in facts_samples)
