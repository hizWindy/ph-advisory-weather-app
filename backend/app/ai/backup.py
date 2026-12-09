"""Deterministic, no-AI backup weather advice for PH Weather Advisor.

The backup uses only the existing advice-contract fields and the project's
validated rain threshold. It never calls OpenRouter or any other model.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Mapping

from app.rules import RAINY_THRESHOLD

_ALLOWED_LANGUAGES = {"taglish", "english"}


def _clock_label(value: str) -> str:
    """Convert HH:mm or ISO datetime into a friendly local 12-hour label."""
    parsed: datetime
    try:
        if len(value) == 5 and value[2] == ":":
            parsed = datetime.strptime(value, "%H:%M")
        else:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return value

    hour = parsed.hour % 12 or 12
    suffix = "AM" if parsed.hour < 12 else "PM"
    return f"{hour} {suffix}"


def _rain_points(facts: Mapping[str, Any]) -> list[tuple[float, str | None, str]]:
    """Return valid rain chances with an optional time and context label."""
    points: list[tuple[float, str | None, str]] = []

    leave_chance = facts.get("rain_chance_at_leave_percent")
    leave_time = facts.get("leave_time")
    if isinstance(leave_chance, (int, float)) and not isinstance(leave_chance, bool):
        points.append((float(leave_chance), leave_time, "leave"))

    return_chance = facts.get("rain_chance_at_return_percent")
    return_time = facts.get("return_time")
    if isinstance(return_chance, (int, float)) and not isinstance(return_chance, bool):
        points.append((float(return_chance), return_time, "return"))

    hourly = facts.get("rain_chance_by_hour", [])
    if isinstance(hourly, list):
        for item in hourly:
            if not isinstance(item, Mapping):
                continue
            chance = item.get("chance_percent")
            timestamp = item.get("time")
            if isinstance(chance, (int, float)) and not isinstance(chance, bool):
                points.append((float(chance), timestamp if isinstance(timestamp, str) else None, "hourly"))

    return points


def _heat_sentence(heat_level: str, lang: str) -> list[str]:
    """Return one concise sentence for the supplied heat category."""
    if lang == "taglish":
        if heat_level == "OK":
            return ["Okay naman ang init today."]
        if heat_level == "Mag-ingat":
            return [
                "Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig "
                "at lumilim kapag nasa labas."
            ]
        return [
            "Based sa heat level, delikado ang init ngayon, kaya 'wag ka muna lumabas "
            "kung hindi kailangan at mag-baon ka ng tubig kung lalabas."
        ]

    if heat_level == "OK":
        return ["The heat level is okay today."]
    if heat_level == "Mag-ingat":
        return [
            "Based on the heat level, take care, bring water, and stay in the shade "
            "when you're outside."
        ]
    return [
        "Based on the heat level, the heat is dangerous today, so stay indoors if "
        "you do not need to go out and bring water if you must."
    ]


def _rain_sentence(facts: Mapping[str, Any], lang: str) -> str:
    """Build one rain sentence without turning probabilities into certainty."""
    points = _rain_points(facts)
    if not points:
        if lang == "taglish":
            return "Walang available na rain forecast sa ngayon, kaya silipin mo ulit bago bumiyahe."
        return "Rain forecast information is not available right now, so check it again before travelling."

    highest = max(points, key=lambda item: item[0])
    max_chance, timestamp, context = highest

    if max_chance >= RAINY_THRESHOLD:
        time_label = _clock_label(timestamp) if timestamp else None
        if lang == "taglish":
            if context == "leave" and time_label:
                return (
                    f"Mataas ang chance ng ulan sa pag-alis mo ng {time_label}, "
                    "kaya magdala ka ng payong o kapote."
                )
            if context == "return" and time_label:
                return (
                    f"Mataas ang chance ng ulan sa uwian mo ng {time_label}, "
                    "kaya magdala ka ng payong o kapote."
                )
            if time_label:
                return (
                    f"Mataas ang chance ng ulan bandang {time_label}, kaya magdala ka "
                    "ng payong o kapote kung lalabas ka."
                )
            return "Mataas ang chance ng ulan, kaya magdala ka ng payong o kapote kung lalabas ka."

        if context == "leave" and time_label:
            return (
                f"There's a high chance of rain when you leave at {time_label}, "
                "so bring an umbrella or raincoat."
            )
        if context == "return" and time_label:
            return (
                f"There's a high chance of rain on your way home at {time_label}, "
                "so bring an umbrella or raincoat."
            )
        if time_label:
            return (
                f"There's a high chance of rain around {time_label}, so bring an "
                "umbrella or raincoat if you're going out."
            )
        return "There's a high chance of rain, so bring an umbrella or raincoat if you're going out."

    if max_chance == 0:
        if lang == "taglish":
            return "Walang ulan na forecast sa mga oras na available, pero silipin mo pa rin ang forecast bago umalis."
        return "No rain is forecast for the available hours, but check the forecast again before heading out."

    if lang == "taglish":
        return "Mababa lang ang chance ng ulan today, pero silipin mo pa rin ang forecast bago umalis."
    return "The chance of rain is low today, but check the forecast again before heading out."


def backup_payo(facts: Mapping[str, Any], lang: str) -> str:
    """Return concise, at-most-2-sentence Taglish/English advice using facts only, with no AI.

    ``facts`` must follow the advice-function contract. ``lang`` may be
    ``"taglish"`` or ``"english"`` and controls the output language.
    """
    # Import lazily to avoid a module-import cycle: payo.py imports this
    # function and also owns the canonical contract validator.
    from app.ai.payo import validate_facts

    validate_facts(facts)
    if lang not in _ALLOWED_LANGUAGES:
        raise ValueError('lang must be either "taglish" or "english"')

    sentences = _heat_sentence(facts["heat_level"], lang)
    sentences.append(_rain_sentence(facts, lang))
    return " ".join(sentences)
