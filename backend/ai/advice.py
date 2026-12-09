"""Generate weather advice from the documented facts contract."""

from __future__ import annotations

import json
import importlib
import logging
import os
from pathlib import Path
from typing import Any, Mapping


PROMPT_FILE = Path(__file__).resolve().parent / "prompts.md"
logger = logging.getLogger(__name__)


def _backup_payo(facts: Mapping[str, Any]) -> str:
    language = str(facts.get("language", "taglish")).lower()
    english = language in {"english", "en"}

    heat = facts.get("heat_level")
    leave_rain = facts.get("rain_chance_at_leave_percent")
    return_rain = facts.get("rain_chance_at_return_percent")
    leave = facts.get("leave_time")
    return_time = facts.get("return_time")

    def time_text(value: Any) -> str:
        if not isinstance(value, str):
            return ""
        try:
            hour, minute = (int(part) for part in value.split(":", 1))
            suffix = "AM" if hour < 12 else "PM"
            display_hour = hour % 12 or 12
            return f"{display_hour}:{minute:02d} {suffix}"
        except (TypeError, ValueError):
            return value

    if english:
        parts = []
        if heat == "Delikado":
            parts.append("The heat level is Delikado today. Avoid unnecessary outdoor activity and hydrate frequently.")
        elif heat == "Mag-ingat":
            parts.append("The heat level is Mag-ingat today. Drink water and take breaks in the shade.")
        else:
            parts.append("The heat level is OK today.")

        rain_text = None
        if isinstance(return_rain, (int, float)) and return_time:
            rain_text = f"There is a {int(return_rain)}% chance of rain at your {time_text(return_time)} return."
        elif isinstance(leave_rain, (int, float)) and leave:
            rain_text = f"There is a {int(leave_rain)}% chance of rain at your {time_text(leave)} departure."
        if rain_text:
            parts.append(rain_text)
            if isinstance(return_rain, (int, float)) and return_rain >= 60:
                parts[-1] += " Bring an umbrella."
            elif isinstance(leave_rain, (int, float)) and leave_rain >= 60:
                parts[-1] += " Bring an umbrella."
        else:
            parts.append("Check the latest forecast before heading out.")
        return " ".join(parts[:3])

    parts = []
    if heat == "Delikado":
        parts.append("Based sa heat level, delikado ang init ngayon. Iwasan muna ang unnecessary na paglabas at uminom ng tubig nang regular.")
    elif heat == "Mag-ingat":
        parts.append("Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim.")
    else:
        parts.append("Based sa heat level, okay naman ang init ngayon.")

    rain_text = None
    if isinstance(return_rain, (int, float)) and return_time:
        rain_text = f"May {int(return_rain)}% chance ng ulan sa uwian mo ng {time_text(return_time)}."
    elif isinstance(leave_rain, (int, float)) and leave:
        rain_text = f"May {int(leave_rain)}% chance ng ulan sa alis mo ng {time_text(leave)}."
    if rain_text:
        parts.append(rain_text)
        if (isinstance(return_rain, (int, float)) and return_rain >= 60) or (
            isinstance(leave_rain, (int, float)) and leave_rain >= 60
        ):
            parts[-1] += " Magdala ka ng payong."
    else:
        parts.append("Tignan muna ang latest forecast bago ka umalis.")
    return " ".join(parts[:3])


def make_payo(facts: dict[str, Any]) -> dict[str, Any]:
    """Return {payo, message_source}; AI failures always use backup text."""

    api_key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if not api_key:
        logger.warning("OPENROUTER_API_KEY is not configured; using local payo backup.")
        return {"payo": _backup_payo(facts), "message_source": "backup"}

    try:
        messages_module = importlib.import_module("langchain_core.messages")
        HumanMessage = getattr(messages_module, "HumanMessage")
        SystemMessage = getattr(messages_module, "SystemMessage")
        ChatOpenRouter = getattr(importlib.import_module("langchain_openrouter"), "ChatOpenRouter")
    except (ImportError, RuntimeError) as error:
        logger.warning(
            "AI payo integration is unavailable (%s); using local backup.",
            type(error).__name__,
        )
        return {"payo": _backup_payo(facts), "message_source": "backup"}

    model_ids = os.getenv("OPENROUTER_MODELS", "").strip()
    model_id = model_ids.split(",")[0].strip() if model_ids else os.getenv(
        "OPENROUTER_MODEL",
        "openai/gpt-oss-20b:free",
    ).strip()
    if not model_id:
        logger.warning("AI payo model is not configured; using local backup.")
        return {"payo": _backup_payo(facts), "message_source": "backup"}

    try:
        system_prompt = PROMPT_FILE.read_text(encoding="utf-8")
        model = ChatOpenRouter(
            model=model_id,
            api_key=api_key,
            temperature=0.2,
            max_tokens=1024,
            timeout=10_000,
        )
        language = "Taglish" if facts.get("language") in {"taglish", "fil"} else "English"
        user_message = (
            f"Generate the {language} payo for this forecast. Return only the payo text.\n\n"
            "Facts (JSON):\n"
            + json.dumps(facts, ensure_ascii=False, indent=2)
        )
        response = model.invoke(
            [SystemMessage(content=system_prompt), HumanMessage(content=user_message)]
        )
        text = str(getattr(response, "content", "")).strip()
        if not text:
            raise ValueError("Empty AI response")
        return {"payo": text, "message_source": "ai"}
    except Exception as error:
        logger.warning(
            "AI payo generation failed (%s); using local backup.",
            type(error).__name__,
        )
        return {"payo": _backup_payo(facts), "message_source": "backup"}
