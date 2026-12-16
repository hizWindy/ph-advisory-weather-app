"""Deterministic, no-AI backup weather advice for PH Weather Advisor.

Taglish and English wording are authored independently. The backup uses only
the existing advice-contract facts and the project's rain threshold; it never
calls OpenRouter or any other model.
"""

from __future__ import annotations

from datetime import datetime
import math
from typing import Any, Mapping

from app.rules import RAINY_THRESHOLD

_ALLOWED_LANGUAGES = {"taglish", "english"}


def _clock_label(value: str | None) -> str | None:
    """Convert HH:mm or ISO datetime into a friendly local 12-hour label."""
    if not isinstance(value, str) or not value.strip():
        return None
    try:
        if len(value) == 5 and value[2] == ":":
            parsed = datetime.strptime(value, "%H:%M")
        else:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None

    hour = parsed.hour % 12 or 12
    suffix = "AM" if parsed.hour < 12 else "PM"
    return f"{hour}:{parsed.minute:02d} {suffix}" if parsed.minute else f"{hour} {suffix}"


def _valid_chance(value: Any) -> bool:
    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(float(value))
        and 0 <= float(value) <= 100
    )


def _heat_sentence(heat_level: str, lang: str) -> str:
    """Return one independently written sentence for the requested language."""
    if lang == "taglish":
        if heat_level == "OK":
            return "Okay naman ang init today."
        if heat_level == "Mag-ingat":
            return (
                "Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig "
                "at lumilim kapag nasa labas."
            )
        return (
            "Based sa heat level, delikado ang init ngayon, kaya 'wag ka muna "
            "lumabas kung hindi kailangan; kung kailangan talaga, mag-baon ka "
            "ng tubig at gumamit ng payong para may lilim habang naglalakad."
        )

    # English is written as natural English, not as a literal translation of Taglish.
    if heat_level == "OK":
        return "The heat should be manageable today."
    if heat_level == "Mag-ingat":
        return (
            "Be cautious of the heat today; bring water and use an umbrella "
            "for shade when you're outdoors."
        )
    return (
        "It's dangerously hot out today, so avoid going out unless absolutely "
        "necessary; if you do, bring water and use an umbrella for shade."
    )


def _trip_points(facts: Mapping[str, Any]) -> list[tuple[str, float, str]]:
    """Return supported departure/return probabilities in chronological order."""
    points: list[tuple[str, float, str]] = []
    for time_key, chance_key, context in (
        ("leave_time", "rain_chance_at_leave_percent", "leave"),
        ("return_time", "rain_chance_at_return_percent", "return"),
    ):
        time_value = facts.get(time_key)
        chance = facts.get(chance_key)
        if isinstance(time_value, str) and _valid_chance(chance):
            points.append((time_value, float(chance), context))
    return points


def _hourly_points(facts: Mapping[str, Any]) -> list[tuple[str, float]]:
    """Return valid hourly rain probabilities, sorted by timestamp."""
    hourly = facts.get("rain_chance_by_hour", [])
    points: list[tuple[str, float]] = []
    if not isinstance(hourly, list):
        return points

    for item in hourly:
        if not isinstance(item, Mapping):
            continue
        timestamp = item.get("time")
        chance = item.get("chance_percent")
        if isinstance(timestamp, str) and _valid_chance(chance):
            points.append((timestamp, float(chance)))
    return sorted(points, key=lambda item: item[0])


def _trip_rain_sentence(points: list[tuple[str, float, str]], lang: str) -> str:
    """Describe departure and return together instead of selecting only the maximum."""
    leave = next((p for p in points if p[2] == "leave"), None)
    ret = next((p for p in points if p[2] == "return"), None)

    if leave and ret:
        leave_label = _clock_label(leave[0]) or leave[0]
        return_label = _clock_label(ret[0]) or ret[0]
        leave_high = leave[1] >= RAINY_THRESHOLD
        return_high = ret[1] >= RAINY_THRESHOLD

        # A near-threshold probability is not necessarily low; use the actual
        # supplied value rather than reassuring the user incorrectly.
        if any(40 <= chance < RAINY_THRESHOLD for chance in (leave[1], ret[1])):
            if lang == "taglish":
                action = "magdala ka ng payong" if leave_high or return_high else "i-check ulit ang forecast bago bumiyahe"
                return (f"{leave[1]:g}% ang chance ng ulan sa alis mo ng {leave_label} at "
                        f"{ret[1]:g}% sa uwian mo ng {return_label}, kaya {action}.")
            action = "bring an umbrella" if leave_high or return_high else "check the forecast before travelling"
            return (f"The rain chance is {leave[1]:g}% for your {leave_label} departure and "
                    f"{ret[1]:g}% for your {return_label} trip home, so {action}.")

        if lang == "taglish":
            if leave_high and not return_high:
                return (
                    f"Mataas ang chance ng ulan sa alis mo ng {leave_label}, pero "
                    f"mas mababa na lang sa uwian mo ng {return_label}; magdala "
                    "ka pa rin ng payong sa pag-alis."
                )
            if not leave_high and return_high:
                return (
                    f"Mababa lang ang chance ng ulan sa alis mo ng {leave_label}, "
                    f"pero tataas ito sa uwian mo ng {return_label}, kaya magdala "
                    "ka ng payong."
                )
            if leave_high and return_high:
                return (
                    f"Mataas ang chance ng ulan sa alis mo ng {leave_label} at sa "
                    f"uwian mo ng {return_label}, kaya magdala ka ng payong o kapote."
                )
            return (
                f"Mababa lang ang chance ng ulan sa alis mo ng {leave_label} at sa "
                f"uwian mo ng {return_label}, pero silipin mo pa rin ang forecast "
                "bago umalis."
            )

        if leave_high and not return_high:
            return (
                f"Rain is more likely when you leave at {leave_label}, so bring "
                f"an umbrella; the chance is lower by your {return_label} trip home."
            )
        if not leave_high and return_high:
            return (
                f"Rain chances are low when you leave at {leave_label} but higher "
                f"by your {return_label} trip home, so bring an umbrella for later."
            )
        if leave_high and return_high:
            return (
                f"Rain is likely for both your {leave_label} departure and "
                f"{return_label} trip home, so bring an umbrella or raincoat."
            )
        return (
            f"Rain chances are low for both your {leave_label} departure and "
            f"{return_label} trip home, but check the forecast before heading out."
        )

    point = leave or ret
    if point:
        time_label = _clock_label(point[0]) or point[0]
        context = point[2]
        high = point[1] >= RAINY_THRESHOLD
        if lang == "taglish":
            if context == "leave":
                if high:
                    return f"Mataas ang chance ng ulan sa pag-alis mo ng {time_label}, kaya magdala ka ng payong o kapote."
                return f"Mababa lang ang chance ng ulan sa pag-alis mo ng {time_label}, pero silipin mo pa rin ang forecast bago umalis."
            if high:
                return f"Mataas ang chance ng ulan sa uwian mo ng {time_label}, kaya magdala ka ng payong o kapote."
            return f"Mababa lang ang chance ng ulan sa uwian mo ng {time_label}, pero silipin mo pa rin ang forecast bago bumiyahe."
        if context == "leave":
            if high:
                return f"Rain is likely when you leave at {time_label}, so bring an umbrella or raincoat."
            return f"The chance of rain is low when you leave at {time_label}, but check the forecast before heading out."
        if high:
            return f"Rain is likely on your way home at {time_label}, so bring an umbrella or raincoat."
        return f"The chance of rain is low on your trip home at {time_label}, but check the forecast before heading out."

    return ""


def _hourly_rain_sentence(points: list[tuple[str, float]], lang: str) -> str:
    """Summarize hourly coverage and changes without inventing activity context."""
    if not points:
        if lang == "taglish":
            return "Walang available na rain forecast ngayon, kaya silipin mo ulit bago bumiyahe."
        return "There isn't enough rain-forecast information right now, so check the latest forecast before heading out."

    chances = [chance for _, chance in points]
    all_zero = all(chance == 0 for chance in chances)
    all_high = all(chance >= RAINY_THRESHOLD for chance in chances)
    first_high = next(
        ((timestamp, chance) for timestamp, chance in points if chance >= RAINY_THRESHOLD),
        None,
    )
    first_label = _clock_label(points[0][0])
    high_label = _clock_label(first_high[0]) if first_high else None

    # A rise from below the project's rainy threshold to a high chance.
    if first_high and chances[0] < RAINY_THRESHOLD:
        if lang == "taglish":
            return (
                f"Mababa pa ang chance ng ulan sa mga naunang oras, pero tataas "
                f"ito bandang {high_label or 'mamaya'}, kaya magdala ka ng payong "
                "kung lalabas ka."
            )
        return (
            f"Rain chances are lower earlier but rise to a high chance around "
            f"{high_label or 'later'}, so bring an umbrella if you'll be out then."
        )

    if all_zero:
        if lang == "taglish":
            return "Walang ulan na forecast sa mga oras na nakalista, pero silipin mo pa rin ang forecast bago umalis."
        return "No rain is forecast for the listed hours, but check the forecast again before heading out."

    if all_high and len(points) > 1:
        if lang == "taglish":
            return "Mataas ang chance ng ulan sa mga oras na nakalista, kaya magdala ka ng payong o kapote kung lalabas ka."
        return "Rain chances stay high across the forecast hours, so bring an umbrella or raincoat if you'll be out."

    if first_high:
        if lang == "taglish":
            return (
                f"Mataas ang chance ng ulan bandang {high_label or 'mamaya'}, "
                "kaya magdala ka ng payong o kapote kung lalabas ka."
            )
        return (
            f"There's a high chance of rain around {high_label or 'later'}, so "
            "bring an umbrella or raincoat if you'll be out."
        )

    if lang == "taglish":
        return "Mababa lang ang chance ng ulan sa mga oras na nakalista, pero silipin mo pa rin ang forecast bago umalis."
    return "The chance of rain is low today, but check the latest forecast before heading out."


def _rain_sentence(facts: Mapping[str, Any], lang: str) -> str:
    trip_points = _trip_points(facts)
    # Keep both requested legs visible even when one forecast is unavailable.
    missing = [(context, _clock_label(facts.get(time_key)))
               for context, time_key, chance_key in (
                   ("leave", "leave_time", "rain_chance_at_leave_percent"),
                   ("return", "return_time", "rain_chance_at_return_percent"),
               ) if facts.get(time_key) and not _valid_chance(facts.get(chance_key))]
    if missing:
        labels = [f"{'alis' if leg == 'leave' else 'uwian'} mo ng {label}" if lang == "taglish"
                  else f"your {label} {'departure' if leg == 'leave' else 'trip home'}"
                  for leg, label in missing]
        joined = (" at " if lang == "taglish" else " and ").join(labels)
        if trip_points:
            known = _trip_rain_sentence(trip_points, lang).rstrip(".")
            if lang == "taglish":
                return f"{known}; wala pang rain forecast para sa {joined}, kaya i-check ulit bago bumiyahe."
            return f"{known}; rain data for {joined} is unavailable, so check again before travelling."
        if lang == "taglish":
            return f"Wala pang rain forecast para sa {joined}, kaya i-check ulit bago bumiyahe."
        return f"Rain data for {joined} is unavailable, so check again before travelling."
    if trip_points:
        return _trip_rain_sentence(trip_points, lang)
    return _hourly_rain_sentence(_hourly_points(facts), lang)


def backup_payo(facts: Mapping[str, Any], lang: str) -> str:
    """Return concise, fact-based Taglish/English advice without using AI.

    The two language versions are independently authored. ``facts`` must
    follow the advice contract and ``lang`` must be ``taglish`` or ``english``.
    """
    from app.ai.payo import validate_facts

    validate_facts(facts)
    if lang not in _ALLOWED_LANGUAGES:
        raise ValueError('lang must be either "taglish" or "english"')
    if facts.get("language") != lang:
        raise ValueError("lang must match facts['language']")

    heat_sentence = _heat_sentence(str(facts["heat_level"]), lang)
    rain_sentence = _rain_sentence(facts, lang)
    return f"{heat_sentence} {rain_sentence}"
