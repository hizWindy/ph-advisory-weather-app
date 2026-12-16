"""Generate concise weather advice (payo) with AI and a local backup.

The model generates only payo text. This service wraps it in the advice
contract response and assigns ``message_source``. If AI generation fails,
``backup_payo`` builds the response locally without a network call.
"""

from __future__ import annotations

import json
import logging
import os
import re
from datetime import date, datetime
from pathlib import Path
from typing import Any, Mapping

from dotenv import load_dotenv

from app.ai.backup import backup_payo
from app.ai.fact_check import check_payo, get_payo_check_issues
from app.rules import is_rainy

# Production AI models for weather payo generation.
# Primary model is attempted first.
# Secondary model is used if the primary fails validation or generation.
MODEL_NAME = "anthropic/claude-haiku-5.5"
SECONDARY_MODEL_NAME = "openai/gpt-5.6-luna"

# ChatOpenRouter's Python integration maps ``timeout`` to the SDK's
# ``timeout_ms``. 10_000 therefore means a 10-second request timeout.
REQUEST_TIMEOUT_MS = 10_000
MAX_OUTPUT_TOKENS = 1024
TEMPERATURE = 0.2

BACKEND_DIR = Path(__file__).resolve().parents[2]
PROMPT_FILE = BACKEND_DIR / "ai" / "prompts.md"
ENV_FILE = BACKEND_DIR / ".env"

REQUIRED_FACT_FIELDS = {
    "city",
    "date",
    "language",
    "rain_chance_by_hour",
    "leave_time",
    "rain_chance_at_leave_percent",
    "is_rainy_at_leave",
    "return_time",
    "rain_chance_at_return_percent",
    "is_rainy_at_return",
    "heat_level",
}
ALLOWED_LANGUAGES = {"taglish", "english"}
ALLOWED_HEAT_LEVELS = {"OK", "Mag-ingat", "Delikado"}


class PayoConfigurationError(RuntimeError):
    """Raised when prompt, environment, or model configuration is invalid."""


class PayoGenerationError(RuntimeError):
    """Raised when the model fails or returns unusable payo text."""


def _validate_percentage(value: Any, field_name: str) -> None:
    if value is None:
        return
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{field_name} must be a number between 0 and 100, or null")
    if not 0 <= value <= 100:
        raise ValueError(f"{field_name} must be between 0 and 100")


def validate_facts(facts: Mapping[str, Any]) -> None:
    """Validate the input fields used by the existing advice contract."""
    if not isinstance(facts, Mapping):
        raise ValueError("facts must be a mapping/dictionary")

    missing = REQUIRED_FACT_FIELDS - set(facts.keys())
    extra = set(facts.keys()) - REQUIRED_FACT_FIELDS
    if missing:
        raise ValueError(f"Missing required facts fields: {', '.join(sorted(missing))}")
    if extra:
        raise ValueError(f"Unexpected facts fields: {', '.join(sorted(extra))}")

    if not isinstance(facts["city"], str) or not facts["city"].strip():
        raise ValueError("city must be a non-empty string")

    if not isinstance(facts["date"], str):
        raise ValueError("date must be a YYYY-MM-DD string")
    try:
        date.fromisoformat(facts["date"])
    except ValueError as exc:
        raise ValueError("date must use YYYY-MM-DD format") from exc

    if facts["language"] not in ALLOWED_LANGUAGES:
        raise ValueError('language must be either "taglish" or "english"')

    if facts["heat_level"] not in ALLOWED_HEAT_LEVELS:
        raise ValueError('heat_level must be "OK", "Mag-ingat", or "Delikado"')

    hourly = facts["rain_chance_by_hour"]
    if not isinstance(hourly, list):
        raise ValueError("rain_chance_by_hour must be a list")
    for index, entry in enumerate(hourly):
        if not isinstance(entry, Mapping) or set(entry.keys()) != {"time", "chance_percent"}:
            raise ValueError(
                f"rain_chance_by_hour[{index}] must contain only time and chance_percent"
            )
        timestamp = entry["time"]
        if not isinstance(timestamp, str):
            raise ValueError(f"rain_chance_by_hour[{index}].time must be an ISO datetime")
        try:
            parsed = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
        except ValueError as exc:
            raise ValueError(
                f"rain_chance_by_hour[{index}].time must be an ISO 8601 datetime"
            ) from exc
        if parsed.tzinfo is None:
            raise ValueError(
                f"rain_chance_by_hour[{index}].time must include a timezone offset"
            )
        _validate_percentage(entry["chance_percent"], f"rain_chance_by_hour[{index}].chance_percent")

    for time_field in ("leave_time", "return_time"):
        value = facts[time_field]
        if value is not None and (
            not isinstance(value, str) or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value)
        ):
            raise ValueError(f"{time_field} must use HH:mm format or be null")

    _validate_percentage(facts["rain_chance_at_leave_percent"], "rain_chance_at_leave_percent")
    _validate_percentage(facts["rain_chance_at_return_percent"], "rain_chance_at_return_percent")
    for chance_field, rainy_field in (
        ("rain_chance_at_leave_percent", "is_rainy_at_leave"),
        ("rain_chance_at_return_percent", "is_rainy_at_return"),
    ):
        chance = facts[chance_field]
        rainy = facts[rainy_field]
        if rainy is not None and not isinstance(rainy, bool):
            raise ValueError(f"{rainy_field} must be a boolean or null")
        if (chance is None and rainy is not None) or (
            chance is not None and rainy is not is_rainy(chance)
        ):
            raise ValueError(
                f"{rainy_field} must match {chance_field} using the rainy threshold"
            )


def load_system_prompt(prompt_path: Path | str = PROMPT_FILE) -> str:
    """Extract the actual system prompt and three few-shot examples from prompts.md."""
    path = Path(prompt_path)
    if not path.is_file():
        raise PayoConfigurationError(f"Required prompt file not found: {path}")

    content = path.read_text(encoding="utf-8")
    system_heading = re.search(r"^## System prompt\s*$", content, flags=re.MULTILINE | re.IGNORECASE)
    system_match = None
    if system_heading:
        section_after_heading = content[system_heading.end():]
        system_match = re.search(
            r"```text\s*(.*?)\s*```",
            section_after_heading,
            flags=re.DOTALL | re.IGNORECASE,
        )
    if not system_match:
        raise PayoConfigurationError(
            "Could not find the fenced system prompt under '## System prompt' in prompts.md"
        )

    system_prompt = system_match.group(1).strip()
    few_shot_match = re.search(
        r"## Few-shot examples from `samples\.md`\s*(.*?)(?=\n## Developer checklist|\Z)",
        content,
        flags=re.DOTALL | re.IGNORECASE,
    )
    if few_shot_match:
        examples = few_shot_match.group(1).strip()
        if examples:
            system_prompt = f"{system_prompt}\n\nSTYLE EXAMPLES FROM THE PROJECT SAMPLES:\n{examples}"

    return system_prompt


def _build_model(model_name: str | None = None):
    """Create the configured ChatOpenRouter model using the key from backend/.env."""
    load_dotenv(dotenv_path=ENV_FILE, override=False)
    api_key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if not api_key:
        raise PayoConfigurationError(
            f"OPENROUTER_API_KEY is missing. Add it to {ENV_FILE}; do not hardcode it."
        )

    try:
        from langchain_openrouter import ChatOpenRouter
    except ImportError as exc:
        raise PayoConfigurationError(
            "LangChain OpenRouter integration is not installed. From backend/, run: "
            "python -m pip install -r requirements.txt"
        ) from exc

    try:
        return ChatOpenRouter(
            model=model_name or MODEL_NAME,
            api_key=api_key,
            temperature=TEMPERATURE,
            max_tokens=MAX_OUTPUT_TOKENS,
            timeout=REQUEST_TIMEOUT_MS,
            max_retries=0,
            **({"reasoning": {"effort": "none"}} if os.getenv("PAYO_DISABLE_REASONING", "").lower() == "true" else {}),
        )
    except Exception as exc:  # Do not expose request secrets in the error message.
        raise PayoConfigurationError(
            f"Could not initialize OpenRouter model {model_name or MODEL_NAME}: {type(exc).__name__}"
        ) from exc


def _response_text(response: Any) -> str:
    """Extract textual content from a LangChain AIMessage-like response."""
    content = getattr(response, "content", response)
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        parts: list[str] = []
        for item in content:
            if isinstance(item, str):
                parts.append(item)
            elif isinstance(item, Mapping) and item.get("type") == "text":
                text = item.get("text")
                if isinstance(text, str):
                    parts.append(text)
        return "\n".join(part for part in parts if part).strip()
    return ""


def _finish_reason(response: Any) -> str | None:
    metadata = getattr(response, "response_metadata", None) or {}
    if not isinstance(metadata, Mapping):
        return None
    value = metadata.get("finish_reason")
    return str(value).lower() if value is not None else None


def _sentence_count(text: str) -> int:
    """Count sentence-ending punctuation, tolerating punctuation before quotes."""
    return len(re.findall(r"[.!?]+(?:[\"'’”)]*)?(?=\s|$)", text.strip()))

def _safe_error_detail(exc: BaseException, limit: int = 500) -> str:
    """Return useful error details without exposing credentials."""
    detail = str(exc).strip()

    if not detail:
        detail = "Provider returned no diagnostic message"

    key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if key:
        detail = detail.replace(key, "[REDACTED]")

    # Redact bearer tokens.
    detail = re.sub(
        r"(?i)\bBearer\s+\S+",
        "Bearer [REDACTED]",
        detail,
    )

    # Redact OpenRouter API keys.
    detail = re.sub(
        r"\bsk-or-v1-[A-Za-z0-9_-]+\b",
        "[REDACTED_API_KEY]",
        detail,
    )

    # Redact environment-variable values.
    detail = re.sub(
        r"(?i)(OPENROUTER_API_KEY\s*[:=]\s*)[^\s,;]+",
        r"\1[REDACTED]",
        detail,
    )

    detail = re.sub(r"\s+", " ", detail)

    return detail[:limit]


def make_payo(facts: Mapping[str, Any], *, model: Any | None = None) -> dict[str, str]:
    """Generate payo with AI, falling back to local phrase-based advice.

    Args:
        facts: The fields defined by the advice contract.
        model: Optional LangChain-compatible fake/injected model for offline tests.

    Returns:
        A contract-compatible mapping with ``payo`` and ``message_source``.
        ``message_source`` is ``"ai"`` for a valid model response and
        ``"backup"`` if model setup, generation, timeout, or output validation
        fails.

    Raises:
        ValueError: If the incoming facts do not conform to the advice contract.
    """
    # Bad input is a caller/data error, not an AI outage. Do not hide it by
    # generating advice from incomplete or invalid facts.
    validate_facts(facts)

    logger = logging.getLogger(__name__)
    try:
        system_prompt = load_system_prompt()
        if model is None:
            load_dotenv(dotenv_path=ENV_FILE, override=False)
        primary = os.getenv("PAYO_PRIMARY_MODEL", "").strip() or MODEL_NAME
        secondary = os.getenv(
            "PAYO_SECONDARY_MODEL", SECONDARY_MODEL_NAME
        ).strip()

        names = [primary]
        if model is None and secondary and secondary != primary:
            names.append(secondary)
        
        if model is not None:
            names = [primary]
    except Exception as exc:
        logger.warning("Payo setup failed (%s): %s", type(exc).__name__, _safe_error_detail(exc))
        names = []

    for index, name in enumerate(names):
        try:
            client = model if model is not None else (_build_model() if index == 0 and name == MODEL_NAME else _build_model(name))
            messages = [
                ("system", system_prompt),
                ("human", "Generate one weather payo using only the facts below. Follow the system "
                 "prompt's requested language and return exactly 2 complete short sentences.\n\n"
                 "FACTS (JSON):\n" + json.dumps(dict(facts), ensure_ascii=False, indent=2)),
            ]
            response = client.invoke(messages)
            if _finish_reason(response) not in (None, "stop"):
                raise PayoGenerationError("Model returned an unsuccessful finish reason")
            payo = _response_text(response)
            if not payo or _sentence_count(payo) != 2:
                raise PayoGenerationError("Model must return exactly 2 complete sentences (fewer than 3)")
            if not check_payo(payo, facts):
                raise PayoGenerationError("Fact check failed: " + "; ".join(get_payo_check_issues(payo, facts)))
            logger.info("AI payo accepted: model=%s attempt=%s", name, index + 1)
            return {"payo": payo, "message_source": "ai"}
        except Exception as exc:
            logger.warning("AI payo attempt failed for model %s (%s): %s", name, type(exc).__name__, _safe_error_detail(exc))
            # Missing credentials and other shared configuration errors cannot be fixed by a second model.
            if isinstance(exc, PayoConfigurationError) and "OPENROUTER_API_KEY is missing" in str(exc):
                break
            if getattr(exc, "status_code", None) in (401, 402):
                break
    logger.warning("Using local backup after AI attempts")
    return {"payo": backup_payo(facts, str(facts["language"])), "message_source": "backup"}
