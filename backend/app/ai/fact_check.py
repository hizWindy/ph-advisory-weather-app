"""Deterministic factual and policy checks for generated weather payos."""

from __future__ import annotations

import re
from datetime import datetime, time
from decimal import Decimal, InvalidOperation
from typing import Any, Mapping

# Match common 12-hour times such as 5 PM, 5:30 PM, and 05 AM.
_TIME_12_RE = re.compile(
    r"\b(0?[1-9]|1[0-2])(?::([0-5]\d))?\s*(AM|PM)\b", re.IGNORECASE
)
# Match 24-hour times such as 17:00. Decimal numbers are not matched because
# the colon is required.
_TIME_24_RE = re.compile(r"\b([01]?\d|2[0-3]):([0-5]\d)\b")
_NUMBER_RE = re.compile(r"(?<![A-Za-z])\d+(?:,\d{3})*(?:\.\d+)?%?")

_SUSPENSION_PATTERNS = (
    re.compile(r"\bwalang\s+pasok\b", re.IGNORECASE),
    re.compile(r"\bno\s+(?:classes?|work|school)\b", re.IGNORECASE),
    re.compile(r"\b(?:class(?:es)?|work|school|office)\s+suspension\b", re.IGNORECASE),
    re.compile(
        r"\b(?:suspend(?:ed|sion)?|cancel(?:led|ed|lation)?|closed)\b"
        r".{0,50}\b(?:class(?:es)?|work|school|office|klase|pasok|trabaho)\b",
        re.IGNORECASE,
    ),
    re.compile(
        r"\b(?:class(?:es)?|work|school|office|klase|pasok|trabaho)\b"
        r".{0,50}\b(?:suspend\w*|cancel\w*|closed|walang|no)\b",
        re.IGNORECASE,
    ),
    re.compile(
        r"\b(?:suspendido|suspensiyon|sinuspinde|kinansela)\b"
        r".{0,40}\b(?:klase|pasok|trabaho|school|class(?:es)?|work)\b",
        re.IGNORECASE,
    ),
    re.compile(
        r"\b(?:klase|pasok|trabaho)\b.{0,40}\b"
        r"(?:suspendido|suspensiyon|sinuspinde|kinansela)\b",
        re.IGNORECASE,
    ),
)


# Conservative bilingual action phrases. Merely naming heat, water or an
# umbrella is not enough; an actionable recommendation must be present.
_HEAT_TIP_PATTERNS = tuple(re.compile(pattern, re.I) for pattern in (
    r"\b(?:bring|carry|pack|drink|sip|take|have)\b[^.!?;]{0,32}\bwater\b",
    r"\b(?:stay|keep)\s+(?:well\s+)?hydrated\b|\bhydrate\b",
    r"\b(?:stay|rest|take breaks?|seek|find|use|keep)\b[^.!?;]{0,32}\bshade\b",
    r"\b(?:avoid|limit|stay out of|skip)\b[^.!?;]{0,42}\b(?:noon sun|midday sun|direct sun|peak heat|hottest (?:part|hours)|midday heat|strenuous outdoor activities)\b",
    r"\b(?:mag[- ]?baon|magdala|dalhin|uminom|inom)\b[^.!?;]{0,28}\b(?:tubig|water)\b",
    r"\b(?:lumilim|sumilong|magpalilim|magpahinga sa lilim|manatili sa lilim|mag[- ]?stay sa shade)\b",
    r"\b(?:iwasan|umiwas|iwas|wag|huwag|['’]wag)\b[^.!?;]{0,40}\b(?:tirik na araw|tanghaling tapat|matinding init|noon sun|midday sun|direct sun)\b",
))
_NEGATED_TIP = re.compile(r"(?:\b(?:don['’]t|do not|never|no need to|not necessary to|avoid|huwag|wag|di kailangan|hindi kailangan)\b|['’]wag\b)[^.!?;]{0,30}$", re.I)


def has_heat_tip(text: str) -> bool:
    """Recognize positive, actionable heat precautions; not a semantic proof."""
    for pattern in _HEAT_TIP_PATTERNS:
        for match in pattern.finditer(text):
            # Avoid treating 'do not drink water' as a safety recommendation.
            # A positive 'avoid the noon sun' match itself is permitted.
            prefix = text[max(0, match.start() - 35):match.start()]
            # Disallow a negated object inside the match (e.g. drink no water).
            if re.search(r"\b(?:no|not|without|walang)\b", match.group(0), re.I):
                continue
            if not _NEGATED_TIP.search(prefix) or re.search(r"(?:don['’]t|do not) forget to\s*$", prefix, re.I):
                return True
    return False


def _normalise_number(value: Any) -> str | None:
    """Return a canonical decimal representation for comparable numbers."""
    if isinstance(value, bool) or value is None:
        return None
    try:
        number = Decimal(str(value).replace(",", "").rstrip("%"))
    except (InvalidOperation, ValueError):
        return None
    if not number.is_finite():
        return None
    normalised = number.normalize()
    return format(normalised, "f")


def _parse_time_value(value: Any) -> int | None:
    """Convert HH:mm, 12-hour text, or ISO datetime to minutes after midnight."""
    if not isinstance(value, str):
        return None
    value = value.strip()
    try:
        if re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value):
            parsed_time = time.fromisoformat(value)
            return parsed_time.hour * 60 + parsed_time.minute
        if re.fullmatch(r"(?:0?[1-9]|1[0-2])(?::[0-5]\d)?\s*(?:AM|PM)", value, re.I):
            match = _TIME_12_RE.fullmatch(value)
            assert match is not None
            hour = int(match.group(1)) % 12
            minute = int(match.group(2) or 0)
            if match.group(3).upper() == "PM":
                hour += 12
            return hour * 60 + minute
        parsed_dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed_dt.hour * 60 + parsed_dt.minute
    except (ValueError, TypeError):
        return None


def _fact_times(facts: Mapping[str, Any]) -> set[int]:
    allowed: set[int] = set()
    for key in ("leave_time", "return_time"):
        parsed = _parse_time_value(facts.get(key))
        if parsed is not None:
            allowed.add(parsed)

    hourly = facts.get("rain_chance_by_hour", [])
    if isinstance(hourly, list):
        for entry in hourly:
            if isinstance(entry, Mapping):
                parsed = _parse_time_value(entry.get("time"))
                if parsed is not None:
                    allowed.add(parsed)
    return allowed


def _fact_numbers(facts: Mapping[str, Any]) -> set[str]:
    """Collect numeric forecast values, excluding date/time-zone components.

    The only ordinary numbers that the advice contract exposes to a payo are
    rain probabilities. Time values are handled separately by _fact_times().
    This avoids accidentally treating digits in an ISO date or the +08:00
    timezone offset as a supported weather number.
    """
    found: set[str] = set()
    for key in ("rain_chance_at_leave_percent", "rain_chance_at_return_percent"):
        normalised = _normalise_number(facts.get(key))
        if normalised is not None:
            found.add(normalised)

    hourly = facts.get("rain_chance_by_hour", [])
    if isinstance(hourly, list):
        for entry in hourly:
            if isinstance(entry, Mapping):
                normalised = _normalise_number(entry.get("chance_percent"))
                if normalised is not None:
                    found.add(normalised)
    return found


def _sentence_count(text: str) -> int:
    """Count sentence-ending punctuation; decimal points do not count."""
    return len(re.findall(r"[.!?]+(?:[\"'’”)]*)?(?=\s|$)", text.strip()))


def get_payo_check_issues(text: str, facts: Mapping[str, Any]) -> list[str]:
    """Return human-readable reasons why a payo fails Ticket #58 checks."""
    issues: list[str] = []
    if not isinstance(text, str) or not text.strip():
        return ["payo is empty or is not text"]
    if not isinstance(facts, Mapping):
        return ["facts must be a mapping/dictionary"]

    for pattern in _SUSPENSION_PATTERNS:
        match = pattern.search(text)
        if match:
            issues.append(f"mentions prohibited class/work suspension content: {match.group(0)!r}")
            break

    count = _sentence_count(text)
    if count >= 3:
        issues.append(f"payo has {count} sentences; it must contain fewer than 3")
    if count == 0:
        issues.append("payo has no detectable complete sentence")

    if facts.get("heat_level") in {"Mag-ingat", "Delikado"} and not has_heat_tip(text):
        issues.append("missing actionable heat safety tip for Mag-ingat/Delikado")

    allowed_numbers = _fact_numbers(facts)
    allowed_times = _fact_times(facts)
    text_without_times = text

    # Validate human-readable times against the actual leave/return/hourly facts,
    # then remove them from the generic number scan (5 PM is equivalent to 17:00).
    for pattern in (_TIME_12_RE, _TIME_24_RE):
        for match in list(pattern.finditer(text_without_times)):
            parsed = _parse_time_value(match.group(0))
            if parsed is None or parsed not in allowed_times:
                issues.append(f"mentions a time not present in facts: {match.group(0)!r}")
            start, end = match.span()
            text_without_times = text_without_times[:start] + (" " * (end - start)) + text_without_times[end:]

    for token in _NUMBER_RE.findall(text_without_times):
        normalised = _normalise_number(token)
        if normalised is not None and normalised not in allowed_numbers:
            issues.append(f"mentions a number not present in facts: {token!r}")

    # Keep the diagnostics concise and deterministic if the same issue appears
    # more than once in the message.
    return list(dict.fromkeys(issues))


def check_payo(text: str, facts: Mapping[str, Any]) -> bool:
    """Return True only when the payo passes number, suspension, length and heat-tip checks.

    Time expressions are checked semantically: for example, ``5 PM`` is valid
    when the supplied facts contain ``17:00``. Other numeric values must occur
    in the supplied facts. The payo must have fewer than three sentences and
    must not mention class or work suspensions.
    """
    return not get_payo_check_issues(text, facts)
