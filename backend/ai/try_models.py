#!/usr/bin/env python3
"""Compare 2–3 OpenRouter chat models on five PH Weather Advisor samples.

Run from backend/: python ai/try_models.py [--dry-run]

The script reads prompts.md and samples.md beside this file, loads backend/.env,
and writes a diagnostic Markdown report to docs/model-comparison.md.

Improvements in this version:
- Uses the configured OPENROUTER_MODELS list (or the current defaults).
- Retries transient 429/503/provider errors with bounded backoff and Retry-After.
- Spaces requests to reduce the chance of hitting free-model request limits.
- Captures HTTP status, provider error metadata, Retry-After, finish reason,
  response ID, provider name, and empty-response diagnostics where available.
- Writes a report even when some or all model calls fail.
- Falls back to a fixed Asia/Manila UTC+8 timezone if Windows lacks tzdata.
- Never prints the API key or Authorization headers.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any, Mapping
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from dotenv import load_dotenv

AI_DIR = Path(__file__).resolve().parent
BACKEND_DIR = AI_DIR.parent
REPO_ROOT = BACKEND_DIR.parent
PROMPT_FILE = AI_DIR / "prompts.md"
SAMPLES_FILE = AI_DIR / "samples.md"
DEFAULT_REPORT_FILE = REPO_ROOT / "docs" / "model-comparison.md"

# Kept in sync with the three replacement candidates configured for Ticket #30.
# OPENROUTER_MODELS in backend/.env takes precedence over these defaults.
DEFAULT_MODELS = (
    "nvidia/nemotron-3-ultra-550b-a55b:free",
    "baidu/ernie-5.5-flash-preview:free",
    "nvidia/nemotron-3.5-super-vl:free",
)
DEFAULT_SAMPLE_IDS = (2, 3, 4, 6, 7)
EXPECTED_FACT_FIELDS = {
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

# Request pacing is important for free-model limits. Override in backend/.env
# only when necessary. A value around 3 seconds keeps 15 sequential calls
# comfortably below a typical 20-requests/minute free-model limit.
DEFAULT_REQUEST_DELAY_SECONDS = 6.0
DEFAULT_MAX_ATTEMPTS = 2
DEFAULT_RETRY_BASE_SECONDS = 2.0
DEFAULT_MAX_OUTPUT_TOKENS = 1024
DEFAULT_REASONING_EFFORT = "minimal"
ALLOWED_REASONING_EFFORTS = {"none", "minimal", "low", "medium", "high", "xhigh"}
MAX_AUTOMATIC_RETRY_WAIT_SECONDS = 30.0


@dataclass
class Sample:
    case_id: int
    title: str
    facts: dict[str, Any]


@dataclass
class ErrorDetails:
    category: str
    message: str
    status_code: int | None = None
    provider_code: str | None = None
    error_type: str | None = None
    limit_source: str | None = None
    retry_after_seconds: float | None = None
    retryable: bool = False
    diagnostic: str | None = None


@dataclass
class ModelResult:
    model: str
    case_id: int
    title: str
    output: str | None
    latency_seconds: float | None
    input_tokens: int | None
    output_tokens: int | None
    unsupported_numbers: list[str]
    sentence_count: int | None
    error: str | None = None
    error_category: str | None = None
    status_code: int | None = None
    provider_code: str | None = None
    error_type: str | None = None
    limit_source: str | None = None
    retry_after_seconds: float | None = None
    attempts: int = 1
    provider: str | None = None
    finish_reason: str | None = None
    response_id: str | None = None
    diagnostic: str | None = None
    partial_output: str | None = None
    reasoning_tokens: int | None = None

class ConfigurationError(ValueError):
    """Raised when the model comparison configuration is invalid."""

class EmptyModelResponseError(RuntimeError):
    """Raised when the SDK returns a response object without usable text."""

    def __init__(self, message: str, diagnostic: str | None = None):
        super().__init__(message)
        self.diagnostic = diagnostic


class TruncatedModelResponseError(RuntimeError):
    """Raised when the provider stops generation because the output limit was reached."""

    def __init__(self, response: Any, partial_output: str, diagnostic: str | None = None):
        super().__init__("Model response was truncated at the output-token limit")
        self.response = response
        self.partial_output = partial_output or None
        self.diagnostic = diagnostic


def read_text(path: Path) -> str:
    if not path.is_file():
        raise FileNotFoundError(
            f"Required file not found: {path}\n"
            "Merge/copy the Ticket #28 samples.md and Ticket #29 prompts.md first."
        )
    return path.read_text(encoding="utf-8")


def extract_system_prompt_and_examples(prompt_markdown: str) -> str:
    """Extract the system-prompt code block and Taglish few-shot examples."""
    prompt_match = re.search(
        r"## System prompt.*?```text\s*(.*?)```", prompt_markdown, re.DOTALL
    )
    if not prompt_match:
        raise ValueError(
            "Could not find the system prompt text block in backend/ai/prompts.md"
        )

    system_prompt = prompt_match.group(1).strip()
    examples_header = "## Few-shot examples from `samples.md`"
    if examples_header not in prompt_markdown:
        raise ValueError("prompts.md is missing its few-shot examples section")

    examples_text = prompt_markdown.split(examples_header, 1)[1]
    examples_text = re.split(r"\n## Developer checklist", examples_text, maxsplit=1)[0]
    example_blocks = re.findall(
        r"(?ms)^### Example \d+.*?(?=^### Example \d+|\Z)", examples_text
    )

    taglish_examples: list[str] = []
    for block in example_blocks:
        heading_match = re.search(r"(?m)^### (.+)$", block)
        title = heading_match.group(1).strip() if heading_match else "Style example"
        facts_match = re.search(r"\*\*Relevant facts:\*\*\s*(.+)", block)
        facts_summary = facts_match.group(1).strip() if facts_match else ""
        taglish_match = re.search(
            r"\*\*Expected Taglish payo:\*\*\s*\n+((?:>[^\n]*\n?)+)", block
        )
        if not taglish_match:
            continue
        expected = "\n".join(
            line[1:].strip() for line in taglish_match.group(1).splitlines()
        ).strip()
        taglish_examples.append(
            f"### {title}\nRelevant facts: {facts_summary}\n"
            f"Expected Taglish payo: {expected}"
        )

    if len(taglish_examples) < 2:
        raise ValueError(
            "Expected at least two Taglish few-shot examples in prompts.md; "
            "check the Example headings and Expected Taglish payo blocks."
        )

    return (
        system_prompt
        + "\n\nFEW-SHOT TAGLISH EXAMPLES (style references; do not copy mechanically):\n\n"
        + "\n\n".join(taglish_examples)
    )


def parse_sample_cases(samples_markdown: str) -> dict[int, Sample]:
    """Read facts from each '### Facts in' JSON block in samples.md."""
    headings = list(re.finditer(r"(?m)^## Case (\d+)\s*[–-]\s*(.+)$", samples_markdown))
    if not headings:
        raise ValueError("No '## Case NN – ...' headings found in samples.md")

    parsed: dict[int, Sample] = {}
    for index, heading in enumerate(headings):
        case_id = int(heading.group(1))
        title = heading.group(2).strip()
        end = headings[index + 1].start() if index + 1 < len(headings) else len(samples_markdown)
        case_body = samples_markdown[heading.end() : end]
        facts_section = re.search(
            r"### Facts in\s*\n+```json\s*(.*?)```", case_body, re.DOTALL
        )
        if not facts_section:
            raise ValueError(f"Case {case_id:02d} does not contain a Facts in JSON block")
        try:
            facts = json.loads(facts_section.group(1))
        except json.JSONDecodeError as exc:
            raise ValueError(f"Case {case_id:02d} has invalid JSON: {exc}") from exc

        if not isinstance(facts, dict) or set(facts) != EXPECTED_FACT_FIELDS:
            actual = sorted(facts) if isinstance(facts, dict) else type(facts).__name__
            raise ValueError(
                f"Case {case_id:02d} facts do not match the advice contract. "
                f"Expected fields: {sorted(EXPECTED_FACT_FIELDS)}; got: {actual}"
            )
        if facts["language"] != "taglish":
            raise ValueError(
                f"Case {case_id:02d} is not a Taglish call (language={facts['language']!r})"
            )
        hourly = facts["rain_chance_by_hour"]
        if not isinstance(hourly, list):
            raise ValueError(f"Case {case_id:02d}: rain_chance_by_hour must be an array")
        for item in hourly:
            if not isinstance(item, dict) or set(item) != {"time", "chance_percent"}:
                raise ValueError(f"Case {case_id:02d}: invalid hourly rain item: {item!r}")
        parsed[case_id] = Sample(case_id=case_id, title=title, facts=facts)

    return parsed


def _normalize_number(number: str) -> str:
    try:
        numeric = float(number)
        if numeric.is_integer():
            return str(int(numeric))
        return str(numeric)
    except ValueError:
        return number


def allowed_numeric_tokens(facts: dict[str, Any]) -> set[str]:
    """Return numeric tokens supported by the input (screening only)."""
    allowed: set[str] = set()

    def add_time(value: str | None) -> None:
        if not value:
            return
        if "T" in value:
            try:
                parsed = datetime.fromisoformat(value)
                hour24, minute = parsed.hour, parsed.minute
            except ValueError:
                return
        else:
            match = re.fullmatch(r"(\d{2}):(\d{2})", value)
            if not match:
                return
            hour24, minute = int(match.group(1)), int(match.group(2))
        hour12 = hour24 % 12 or 12
        allowed.update(
            {
                str(hour24), str(hour12), str(minute),
                f"{hour24:02d}", f"{hour12:02d}", f"{minute:02d}",
            }
        )

    for item in facts["rain_chance_by_hour"]:
        add_time(item["time"])
        allowed.add(_normalize_number(str(item["chance_percent"])))
    add_time(facts.get("leave_time"))
    add_time(facts.get("return_time"))
    for field in ("rain_chance_at_leave_percent", "rain_chance_at_return_percent"):
        value = facts.get(field)
        if value is not None:
            allowed.add(_normalize_number(str(value)))
    return allowed


def find_unsupported_numbers(text: str, facts: dict[str, Any]) -> list[str]:
    allowed = allowed_numeric_tokens(facts)
    found = re.findall(r"\d+(?:\.\d+)?", text)
    unsupported: list[str] = []
    for value in found:
        normalized = _normalize_number(value)
        if normalized not in allowed and value not in unsupported:
            unsupported.append(value)
    return unsupported


def count_sentences(text: str) -> int:
    parts = re.findall(r"[^.!?]+[.!?]+(?=\s|$)", text.strip())
    return len(parts) if parts else (1 if text.strip() else 0)


def _redact_secrets(value: str) -> str:
    """Remove likely API keys and bearer tokens from diagnostic strings."""
    value = re.sub(r"(?i)Bearer\s+[A-Za-z0-9._\-]+", "Bearer [REDACTED]", value)
    value = re.sub(r"sk-or-v1-[A-Za-z0-9]+", "[REDACTED_OPENROUTER_KEY]", value)
    value = re.sub(r"(?i)(api[_-]?key\s*[=:]\s*)[^\s,;]+", r"\1[REDACTED]", value)
    return value


def _safe_scalar(value: Any, limit: int = 300) -> str | None:
    if value is None:
        return None
    if isinstance(value, (str, int, float, bool)):
        return _redact_secrets(str(value))[:limit]
    return _redact_secrets(str(value))[:limit]


def _get_headers(obj: Any) -> dict[str, str]:
    headers = getattr(obj, "headers", None)
    if headers is None:
        return {}
    try:
        return {str(k).lower(): str(v) for k, v in dict(headers).items()}
    except Exception:
        return {}


def _parse_retry_after(value: str | None) -> float | None:
    if not value:
        return None
    try:
        return max(0.0, float(value.strip()))
    except (TypeError, ValueError):
        try:
            retry_date = parsedate_to_datetime(value)
            if retry_date.tzinfo is None:
                retry_date = retry_date.replace(tzinfo=timezone.utc)
            return max(0.0, (retry_date - datetime.now(timezone.utc)).total_seconds())
        except (TypeError, ValueError, OverflowError):
            return None


def _exception_chain(exc: BaseException, max_depth: int = 5) -> list[BaseException]:
    chain: list[BaseException] = []
    seen: set[int] = set()
    current: BaseException | None = exc
    while current is not None and len(chain) < max_depth and id(current) not in seen:
        chain.append(current)
        seen.add(id(current))
        current = current.__cause__ or current.__context__
    return chain


def inspect_exception(exc: BaseException) -> ErrorDetails:
    """Extract safe, structured diagnostics from LangChain/OpenRouter errors.

    LangChain may wrap the underlying HTTP exception, so inspect both the
    exception and its cause/context. Attribute handling is intentionally
    defensive to support multiple package versions and httpx/OpenAI errors.
    """
    chain = _exception_chain(exc)
    status_code: int | None = None
    provider_code = error_type = limit_source = None
    retry_after: float | None = None
    message_parts: list[str] = []
    diagnostic_parts: list[str] = []

    for item in chain:
        message_parts.append(_redact_secrets(str(item)))
        for attr in ("status_code", "status", "http_status", "code"):
            value = getattr(item, attr, None)
            try:
                parsed_status = int(value) if value is not None else None
            except (TypeError, ValueError):
                parsed_status = None
            if parsed_status and 100 <= parsed_status <= 599:
                status_code = parsed_status
                break

        headers = _get_headers(item)
        if not headers:
            response_obj = getattr(item, "response", None)
            headers = _get_headers(response_obj) if response_obj is not None else {}
        if retry_after is None:
            retry_after = _parse_retry_after(headers.get("retry-after"))
        for header_name in ("x-ratelimit-limit", "x-ratelimit-remaining", "x-ratelimit-reset"):
            if header_name in headers:
                diagnostic_parts.append(f"{header_name}={headers[header_name]}")

        metadata = getattr(item, "metadata", None)
        if isinstance(metadata, Mapping):
            provider_code = provider_code or _safe_scalar(metadata.get("provider_code"))
            error_type = error_type or _safe_scalar(metadata.get("error_type"))
            limit_source = limit_source or _safe_scalar(metadata.get("limit_source"))
            if metadata:
                metadata_text = json.dumps(dict(metadata), ensure_ascii=False, default=str)
                diagnostic_parts.append("metadata=" + _redact_secrets(metadata_text)[:700])

        # OpenAI-compatible exceptions sometimes expose the parsed API error
        # payload as `.body` rather than `.response.text`.
        body = getattr(item, "body", None)
        if isinstance(body, Mapping):
            error_obj = body.get("error", body)
            if isinstance(error_obj, Mapping):
                provider_code = provider_code or _safe_scalar(error_obj.get("provider_code"))
                err_meta = error_obj.get("metadata")
                if isinstance(err_meta, Mapping):
                    provider_code = provider_code or _safe_scalar(err_meta.get("provider_code"))
                    error_type = error_type or _safe_scalar(err_meta.get("error_type"))
                    limit_source = limit_source or _safe_scalar(err_meta.get("limit_source"))
                error_message = error_obj.get("message")
                if error_message:
                    message_parts.append(_redact_secrets(str(error_message)))
                body_text = json.dumps(dict(body), ensure_ascii=False, default=str)
                diagnostic_parts.append("error_body=" + _redact_secrets(body_text)[:700])

        response_obj = getattr(item, "response", None)
        if response_obj is not None:
            response_status = getattr(response_obj, "status_code", None)
            if status_code is None and response_status is not None:
                try:
                    status_code = int(response_status)
                except (TypeError, ValueError):
                    pass
            body_text = getattr(response_obj, "text", None)
            if isinstance(body_text, str) and body_text:
                body_text = _redact_secrets(body_text)[:700]
                diagnostic_parts.append(f"response_body={body_text}")
                try:
                    body_json = json.loads(body_text)
                except (json.JSONDecodeError, TypeError):
                    body_json = None
                if isinstance(body_json, dict):
                    error_obj = body_json.get("error", {})
                    if isinstance(error_obj, dict):
                        provider_code = provider_code or _safe_scalar(error_obj.get("provider_code"))
                        err_meta = error_obj.get("metadata")
                        if isinstance(err_meta, dict):
                            provider_code = provider_code or _safe_scalar(err_meta.get("provider_code"))
                            error_type = error_type or _safe_scalar(err_meta.get("error_type"))
                            limit_source = limit_source or _safe_scalar(err_meta.get("limit_source"))
                        error_message = error_obj.get("message")
                        if error_message:
                            message_parts.append(_redact_secrets(str(error_message)))

    combined = " | ".join(part for part in message_parts if part) or type(exc).__name__
    searchable = (combined + " " + " ".join(diagnostic_parts)).lower()

    if (
        status_code == 429
        or "too many requests" in searchable
        or "toomanyrequests" in searchable
        or "rate limit" in searchable
        or "ratelimit" in searchable
    ):
        category = "rate_limited"
        retryable = True
    elif status_code == 503 or "service unavailable" in searchable or "no available provider" in searchable:
        category = "provider_unavailable"
        retryable = True
    elif status_code == 401 or "unauthorized" in searchable or "invalid api key" in searchable:
        category, retryable = "authentication_error", False
    elif status_code == 402 or "insufficient credits" in searchable:
        category, retryable = "insufficient_credits", False
    elif status_code == 404 or "not found" in searchable or "unavailable for free" in searchable:
        category, retryable = "model_unavailable", False
    elif "timeout" in searchable or "timed out" in searchable:
        category, retryable = "timeout", True
    elif isinstance(exc, TruncatedModelResponseError):
        category, retryable = "output_truncated", False
        if exc.diagnostic:
            diagnostic_parts.append(exc.diagnostic)
    elif isinstance(exc, EmptyModelResponseError):
        category, retryable = "empty_response", True
        if exc.diagnostic:
            diagnostic_parts.append(exc.diagnostic)
    else:
        category, retryable = "request_error", False

    # OpenRouter can return Retry-After on 429/503. Daily free-model quota
    # exhaustion is not helped by a quick retry, so record it without retrying.
    limit_text = (limit_source or "").lower()
    if any(token in limit_text for token in ("free_model_daily", "free_model_per_day", "daily")):
        retryable = False
        category = "daily_free_model_limit"

    return ErrorDetails(
        category=category,
        message=_redact_secrets(combined)[:900],
        status_code=status_code,
        provider_code=provider_code,
        error_type=error_type,
        limit_source=limit_source,
        retry_after_seconds=retry_after,
        retryable=retryable,
        diagnostic="; ".join(diagnostic_parts)[:1200] or None,
    )


def _content_to_text(content: Any) -> str:
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        collected: list[str] = []
        for item in content:
            if isinstance(item, str):
                collected.append(item)
            elif isinstance(item, Mapping):
                text_value = item.get("text") or item.get("content")
                if isinstance(text_value, str):
                    collected.append(text_value)
                elif isinstance(text_value, list):
                    nested = _content_to_text(text_value)
                    if nested:
                        collected.append(nested)
        return "\n".join(part for part in collected if part).strip()
    return ""


def response_text(response: Any) -> str:
    content = getattr(response, "content", response)
    return _content_to_text(content)


def response_diagnostics(response: Any) -> dict[str, str | None]:
    metadata = getattr(response, "response_metadata", None)
    metadata = metadata if isinstance(metadata, Mapping) else {}
    additional = getattr(response, "additional_kwargs", None)
    additional = additional if isinstance(additional, Mapping) else {}

    def first_value(*values: Any) -> str | None:
        for value in values:
            if value is not None and value != "":
                return _safe_scalar(value, 300)
        return None

    content = getattr(response, "content", None)
    diagnostic = {
        "provider": first_value(metadata.get("provider"), metadata.get("model_provider")),
        "finish_reason": first_value(metadata.get("finish_reason"), metadata.get("native_finish_reason")),
        "response_id": first_value(metadata.get("id"), metadata.get("response_id")),
        "returned_model": first_value(metadata.get("model_name"), metadata.get("model")),
        "content_type": type(content).__name__ if content is not None else "None",
        "additional_keys": ", ".join(str(key) for key in additional.keys())[:300] or None,
    }
    return diagnostic


def token_usage(response: Any) -> tuple[int | None, int | None]:
    usage = getattr(response, "usage_metadata", None) or {}
    if isinstance(usage, Mapping):
        input_tokens = usage.get("input_tokens")
        output_tokens = usage.get("output_tokens")
        if input_tokens is not None or output_tokens is not None:
            return (
                int(input_tokens) if input_tokens is not None else None,
                int(output_tokens) if output_tokens is not None else None,
            )

    metadata = getattr(response, "response_metadata", None)
    if isinstance(metadata, Mapping):
        usage = metadata.get("token_usage") or metadata.get("usage") or {}
        if isinstance(usage, Mapping):
            input_tokens = usage.get("prompt_tokens", usage.get("input_tokens"))
            output_tokens = usage.get("completion_tokens", usage.get("output_tokens"))
            return (
                int(input_tokens) if input_tokens is not None else None,
                int(output_tokens) if output_tokens is not None else None,
            )
    return None, None


def reasoning_token_usage(response: Any) -> int | None:
    """Return reasoning-token usage when exposed by LangChain/OpenRouter."""
    usage = getattr(response, "usage_metadata", None) or {}
    if isinstance(usage, Mapping):
        output_details = usage.get("output_token_details") or {}
        if isinstance(output_details, Mapping):
            value = output_details.get("reasoning") or output_details.get("reasoning_tokens")
            if value is not None:
                try:
                    return int(value)
                except (TypeError, ValueError):
                    pass

    metadata = getattr(response, "response_metadata", None)
    if isinstance(metadata, Mapping):
        usage = metadata.get("token_usage") or metadata.get("usage") or {}
        if isinstance(usage, Mapping):
            value = usage.get("reasoning_tokens") or usage.get("reasoning")
            if value is not None:
                try:
                    return int(value)
                except (TypeError, ValueError):
                    pass
    return None


def make_chat_model(
    model_id: str,
    api_key: str,
    max_output_tokens: int = DEFAULT_MAX_OUTPUT_TOKENS,
    reasoning_effort: str = DEFAULT_REASONING_EFFORT,
):
    try:
        from langchain_openrouter import ChatOpenRouter
    except ImportError as exc:
        raise RuntimeError(
            "LangChain's OpenRouter integration is not installed. From backend/, run:\n"
            "  python -m pip install -r requirements.txt"
        ) from exc

    return ChatOpenRouter(
        model=model_id,
        api_key=api_key,
        temperature=0.2,
        max_tokens=max_output_tokens,
        reasoning={"effort": reasoning_effort},
        timeout=90_000,
        # This script implements bounded retry/backoff itself so it can capture
        # retry counts and stop early for non-retryable quota/auth/model errors.
        max_retries=0,
    )


def parse_models(raw: str | None) -> list[str]:
    values = [item.strip() for item in (raw or "").split(",") if item.strip()]
    models = values or list(DEFAULT_MODELS)
    if len(models) not in (2, 3, 4):
        raise ConfigurationError(
            f"Configure 2, 3, or 4 models; found {len(models)}"
        )
    if len(set(models)) != len(models):
        raise ValueError("OPENROUTER_MODELS contains duplicate model IDs")
    return models


def _env_float(name: str, default: float, minimum: float = 0.0, maximum: float = 120.0) -> float:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        value = float(raw)
    except ValueError as exc:
        raise ValueError(f"{name} must be a number, got {raw!r}") from exc
    if not minimum <= value <= maximum:
        raise ValueError(f"{name} must be between {minimum} and {maximum}")
    return value


def _env_int(name: str, default: int, minimum: int, maximum: int) -> int:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        value = int(raw)
    except ValueError as exc:
        raise ValueError(f"{name} must be an integer, got {raw!r}") from exc
    if not minimum <= value <= maximum:
        raise ValueError(f"{name} must be between {minimum} and {maximum}")
    return value


def parse_reasoning_effort(raw: str | None) -> str:
    value = (raw or DEFAULT_REASONING_EFFORT).strip().lower()
    if value not in ALLOWED_REASONING_EFFORTS:
        allowed = ", ".join(sorted(ALLOWED_REASONING_EFFORTS))
        raise ValueError(f"OPENROUTER_REASONING_EFFORT must be one of: {allowed}")
    return value


def escape_cell(value: str) -> str:
    return _redact_secrets(value).replace("|", "\\|").replace("\n", "<br>")


def model_page_url(model: str) -> str:
    return "https://openrouter.ai/" + model


def render_report(
    results: list[ModelResult],
    models: list[str],
    sample_ids: list[int],
    report_time: str,
    request_delay: float,
    max_attempts: int,
    max_output_tokens: int = DEFAULT_MAX_OUTPUT_TOKENS,
    reasoning_effort: str = DEFAULT_REASONING_EFFORT,
) -> str:
    total_calls = len(results)
    total_success = sum(1 for item in results if item.output is not None)
    total_failures = total_calls - total_success
    lines = [
        "# OpenRouter model comparison – Ticket #30",
        "",
        f"**Generated:** {report_time} (Asia/Manila)  ",
        f"**Run:** {len(models)} models × {len(sample_ids)} Taglish samples = {total_calls} planned calls  ",
        f"**Successful calls:** {total_success}/{total_calls}  ",
        f"**Failed calls:** {total_failures}/{total_calls}  ",
        f"**Request pacing:** {request_delay:.1f}s between requests; max attempts per sample: {max_attempts}  ",
        f"**Generation settings:** max output tokens {max_output_tokens}; reasoning effort `{reasoning_effort}`; temperature 0.2  ",
        "**Review status:** Human review pending unless filled in below.",
        "",
        "## Models tested",
        "",
        "Model IDs come from `OPENROUTER_MODELS` in `backend/.env` (or the script defaults). "
        "OpenRouter model availability, free quotas, and pricing can change; check each model page before rerunning.",
        "",
        "| Model ID | Model-card link | Successful / planned |",
        "|---|---|---:|",
    ]
    for model in models:
        model_results = [item for item in results if item.model == model]
        successful = sum(1 for item in model_results if item.output is not None)
        lines.append(
            f"| `{model}` | [OpenRouter]({model_page_url(model)}) | {successful}/{len(sample_ids)} |"
        )

    lines.extend(
        [
            "",
            "## Run summary",
            "",
            "| Model | Successful / 5 | Failed / 5 | Avg successful latency (s) | Avg attempts | Unsupported-number flags | Reviewer Taglish / 5 | Reviewer factual accuracy / 5 |",
            "|---|---:|---:|---:|---:|---:|---:|---:|",
        ]
    )
    for model in models:
        model_results = [item for item in results if item.model == model]
        successful = [item for item in model_results if item.output is not None]
        latencies = [item.latency_seconds for item in successful if item.latency_seconds is not None]
        avg_latency = f"{sum(latencies) / len(latencies):.2f}" if latencies else "—"
        avg_attempts = (
            f"{sum(item.attempts for item in model_results) / len(model_results):.1f}"
            if model_results else "—"
        )
        flags = sum(len(item.unsupported_numbers) for item in successful)
        lines.append(
            f"| `{model}` | {len(successful)}/{len(sample_ids)} | "
            f"{len(model_results) - len(successful)}/{len(sample_ids)} | {avg_latency} | "
            f"{avg_attempts} | {flags} | _Pending_ | _Pending_ |"
        )

    lines.extend(
        [
            "",
            "## Per-sample outputs and diagnostics",
            "",
            "A failed request is recorded with its category, status code, provider code, retry information, "
            "and safe diagnostic details when the SDK exposes them. Secrets and authorization headers are not recorded.",
            "The numeric scan is a screening aid only; reviewers must still verify that each probability is paired with the correct time.",
            "",
        ]
    )
    for model in models:
        lines.extend([f"### `{model}`", ""])
        model_results = sorted(
            (item for item in results if item.model == model), key=lambda item: item.case_id
        )
        for item in model_results:
            lines.extend([f"#### Case {item.case_id:02d} – {item.title}", ""])
            lines.append(f"**Attempts:** {item.attempts}  ")
            if item.latency_seconds is not None:
                lines.append(f"**Elapsed time:** {item.latency_seconds:.2f} seconds  ")
            if item.status_code is not None:
                lines.append(f"**HTTP status:** {item.status_code}  ")
            if item.provider:
                lines.append(f"**Provider:** `{escape_cell(item.provider)}`  ")
            if item.finish_reason:
                lines.append(f"**Finish reason:** `{escape_cell(item.finish_reason)}`  ")
            if item.response_id:
                lines.append(f"**Response ID:** `{escape_cell(item.response_id)}`  ")
            if item.output is not None:
                lines.append(
                    f"**Tokens:** input {item.input_tokens if item.input_tokens is not None else '—'}, "
                    f"output {item.output_tokens if item.output_tokens is not None else '—'}, "
                    f"reasoning {item.reasoning_tokens if item.reasoning_tokens is not None else '—'}  "
                )
                lines.append(
                    f"**Numeric screen:** {'PASS' if not item.unsupported_numbers else 'REVIEW — ' + ', '.join(item.unsupported_numbers)}  "
                )
                lines.append(f"**Sentence count (approx.):** {item.sentence_count}")
                lines.append("")
                lines.append("> " + escape_cell(item.output))
                lines.append("")
                lines.append("**Reviewer notes:** _Pending_  ")
                lines.append("**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_")
            else:
                lines.append(f"**Failure category:** `{escape_cell(item.error_category or 'unknown')}`  ")
                lines.append(f"**Error:** `{escape_cell(item.error or 'Unknown error')}`  ")
                if item.provider_code:
                    lines.append(f"**Provider code:** `{escape_cell(item.provider_code)}`  ")
                if item.error_type:
                    lines.append(f"**OpenRouter error type:** `{escape_cell(item.error_type)}`  ")
                if item.limit_source:
                    lines.append(f"**Limit source:** `{escape_cell(item.limit_source)}`  ")
                if item.retry_after_seconds is not None:
                    lines.append(f"**Retry-After:** {item.retry_after_seconds:.1f} seconds  ")
                if item.partial_output:
                    lines.append("**Partial output (truncated; not counted as a successful result):**  ")
                    lines.append("> " + escape_cell(item.partial_output))
                if item.input_tokens is not None or item.output_tokens is not None:
                    lines.append(
                        f"**Tokens before failure:** input {item.input_tokens if item.input_tokens is not None else '—'}, "
                        f"output {item.output_tokens if item.output_tokens is not None else '—'}, "
                        f"reasoning {item.reasoning_tokens if item.reasoning_tokens is not None else '—'}  "
                    )
                if item.diagnostic:
                    lines.append(f"**Diagnostic details:** `{escape_cell(item.diagnostic)}`  ")
            lines.append("")

    lines.extend(
        [
            "## Recommendation",
            "",
            "**Recommended model:** _Pending successful outputs and reviewer assessment._",
            "",
            "Do not recommend a model based only on availability or speed. First confirm that its outputs preserve the supplied facts "
            "and do not invent numbers, times, weather conditions, official warnings, or class/work suspensions. "
            "Among models that pass those checks, prioritize reviewer-rated Taglish naturalness; use latency as a tie-breaker.",
            "",
            "## Sample selection and method",
            "",
            f"Cases tested: {', '.join(f'{case_id:02d}' for case_id in sample_ids)}. "
            "These avoid the few-shot examples included in Ticket #29's prompt. Each case is a separate `language: taglish` request. "
            "All models receive the same system prompt, few-shot examples, facts, and generation parameters. "
            "Calls are sequential and request pacing is applied between requests. Per-call elapsed time includes retries and retry waits.",
            "",
            "### Reviewer checklist",
            "",
            "- [ ] All five outputs for each model sound natural when read aloud.",
            "- [ ] Each weather statement matches the sample facts.",
            "- [ ] Any stated percentage is supported and paired with the correct time.",
            "- [ ] No invented weather conditions, official warnings, or class/work suspension claims.",
            "- [ ] Response times, retries, provider failures, and error categories have been compared.",
            "- [ ] Khair and Fredelina reviewed the comparison and selected one model.",
            "",
            "*Test fixtures are illustrative sample forecasts, not live forecasts. Do not send personal or confidential information to free model endpoints.*",
            "",
        ]
    )
    return "\n".join(lines)


def _retry_wait(details: ErrorDetails, attempt: int, retry_base_seconds: float) -> float | None:
    if not details.retryable:
        return None
    if details.retry_after_seconds is not None:
        wait_seconds = details.retry_after_seconds
        if wait_seconds > MAX_AUTOMATIC_RETRY_WAIT_SECONDS:
            return None
        return wait_seconds
    # Retry transient provider-side rate limits and 503s with a short bounded delay.
    wait_seconds = retry_base_seconds * (2 ** (attempt - 1))
    if wait_seconds > MAX_AUTOMATIC_RETRY_WAIT_SECONDS:
        return None
    return wait_seconds


def _invoke_with_retry(
    chat_model: Any,
    messages: list[Any],
    max_attempts: int,
    retry_base_seconds: float,
    model_id: str,
    case_id: int,
) -> tuple[Any | None, BaseException | None, ErrorDetails | None, int, float]:
    started = time.perf_counter()
    last_exc: BaseException | None = None
    last_details: ErrorDetails | None = None

    for attempt in range(1, max_attempts + 1):
        try:
            response = chat_model.invoke(messages)
            output = response_text(response)
            diag = response_diagnostics(response)
            finish_reason = (diag.get("finish_reason") or "").strip().lower()
            concise = ", ".join(f"{key}={value}" for key, value in diag.items() if value)

            # Do not score a response that hit the generation cap, even if it
            # contains a few words. Preserve the partial text for diagnosis.
            if finish_reason in {"length", "max_tokens", "max_output_tokens"}:
                raise TruncatedModelResponseError(
                    response=response,
                    partial_output=output,
                    diagnostic=concise or f"finish_reason={finish_reason}",
                )
            if not output:
                raise EmptyModelResponseError(
                    "Model returned an empty response",
                    diagnostic=concise or "SDK returned no text content or response metadata.",
                )
            return response, None, None, attempt, time.perf_counter() - started
        except Exception as exc:  # OpenRouter/LangChain wraps provider errors differently by version.
            last_exc = exc
            last_details = inspect_exception(exc)
            wait_seconds = _retry_wait(last_details, attempt, retry_base_seconds)
            if wait_seconds is None or attempt >= max_attempts:
                break
            print(
                f"Case {case_id:02d}: {last_details.category} for {model_id}; "
                f"retrying in {wait_seconds:.1f}s (attempt {attempt + 1}/{max_attempts})",
                file=sys.stderr,
                flush=True,
            )
            time.sleep(wait_seconds)

    return None, last_exc, last_details, attempt, time.perf_counter() - started


def run_comparison(
    models: list[str],
    samples: list[Sample],
    system_prompt: str,
    api_key: str,
    request_delay_seconds: float,
    max_attempts: int,
    retry_base_seconds: float,
    max_output_tokens: int = DEFAULT_MAX_OUTPUT_TOKENS,
    reasoning_effort: str = DEFAULT_REASONING_EFFORT,
) -> list[ModelResult]:
    results: list[ModelResult] = []
    call_number = 0

    for model_id in models:
        print(f"\n=== {model_id} ===", flush=True)
        try:
            chat_model = make_chat_model(
                model_id, api_key, max_output_tokens=max_output_tokens,
                reasoning_effort=reasoning_effort,
            )
        except Exception as exc:
            details = inspect_exception(exc)
            for sample in samples:
                results.append(
                    ModelResult(
                        model=model_id, case_id=sample.case_id, title=sample.title,
                        output=None, latency_seconds=None, input_tokens=None, output_tokens=None,
                        unsupported_numbers=[], sentence_count=None,
                        error=details.message, error_category=details.category,
                        status_code=details.status_code, provider_code=details.provider_code,
                        error_type=details.error_type, limit_source=details.limit_source,
                        retry_after_seconds=details.retry_after_seconds,
                        diagnostic=details.diagnostic,
                    )
                )
            print(f"Could not initialize model: {details.category}: {details.message}", file=sys.stderr)
            continue

        for sample in samples:
            if call_number > 0 and request_delay_seconds > 0:
                time.sleep(request_delay_seconds)

            user_message = (
                "Generate the Taglish payo for this forecast. Return only the payo text.\n\n"
                "Facts (JSON):\n"
                + json.dumps(sample.facts, ensure_ascii=False, indent=2)
            )
            try:
                from langchain_core.messages import HumanMessage, SystemMessage
                messages = [
                    SystemMessage(content=system_prompt),
                    HumanMessage(content=user_message),
                ]
                response, error, details, attempts, elapsed = _invoke_with_retry(
                    chat_model=chat_model,
                    messages=messages,
                    max_attempts=max_attempts,
                    retry_base_seconds=retry_base_seconds,
                    model_id=model_id,
                    case_id=sample.case_id,
                )
                call_number += 1

                if error is not None:
                    details = details or inspect_exception(error)
                    failed_response = getattr(error, "response", None)
                    failed_diag = response_diagnostics(failed_response) if failed_response is not None else {}
                    failed_input_tokens, failed_output_tokens = (
                        token_usage(failed_response) if failed_response is not None else (None, None)
                    )
                    failed_reasoning_tokens = (
                        reasoning_token_usage(failed_response) if failed_response is not None else None
                    )
                    results.append(
                        ModelResult(
                            model=model_id, case_id=sample.case_id, title=sample.title,
                            output=None, latency_seconds=elapsed, input_tokens=failed_input_tokens,
                            output_tokens=failed_output_tokens, unsupported_numbers=[], sentence_count=None,
                            error=details.message, error_category=details.category,
                            status_code=details.status_code, provider_code=details.provider_code,
                            error_type=details.error_type, limit_source=details.limit_source,
                            retry_after_seconds=details.retry_after_seconds,
                            attempts=attempts, diagnostic=details.diagnostic,
                            partial_output=getattr(error, "partial_output", None),
                            reasoning_tokens=failed_reasoning_tokens,
                            provider=failed_diag.get("provider"),
                            finish_reason=failed_diag.get("finish_reason"),
                            response_id=failed_diag.get("response_id"),
                        )
                    )
                    print(
                        f"Case {sample.case_id:02d}: FAILED after {attempts} attempt(s) "
                        f"({details.category}) — {details.message[:240]}",
                        file=sys.stderr, flush=True,
                    )
                    continue

                output = response_text(response)
                diag = response_diagnostics(response)
                input_tokens, output_tokens = token_usage(response)
                unsupported = find_unsupported_numbers(output, sample.facts)
                results.append(
                    ModelResult(
                        model=model_id, case_id=sample.case_id, title=sample.title,
                        output=output, latency_seconds=elapsed,
                        input_tokens=input_tokens, output_tokens=output_tokens,
                        unsupported_numbers=unsupported, sentence_count=count_sentences(output),
                        attempts=attempts,
                        provider=diag.get("provider"), finish_reason=diag.get("finish_reason"),
                        response_id=diag.get("response_id"),
                        reasoning_tokens=reasoning_token_usage(response),
                        diagnostic=(
                            f"returned_model={diag.get('returned_model')}; content_type={diag.get('content_type')}"
                            if diag.get("returned_model") or diag.get("content_type") else None
                        ),
                    )
                )
                print(
                    f"Case {sample.case_id:02d}: SUCCESS | {elapsed:.2f}s | "
                    f"attempts={attempts} | number screen={'PASS' if not unsupported else 'REVIEW ' + str(unsupported)}",
                    flush=True,
                )
                if not any(item.output for item in results[:-1]):
                    print(
                        f"\nFIRST GENERATED PAYO ({model_id}, Case {sample.case_id:02d}):\n{output}\n",
                        flush=True,
                    )
            except Exception as exc:
                call_number += 1
                details = inspect_exception(exc)
                results.append(
                    ModelResult(
                        model=model_id, case_id=sample.case_id, title=sample.title,
                        output=None, latency_seconds=None, input_tokens=None,
                        output_tokens=None, unsupported_numbers=[], sentence_count=None,
                        error=details.message, error_category=details.category,
                        status_code=details.status_code, provider_code=details.provider_code,
                        error_type=details.error_type, limit_source=details.limit_source,
                        retry_after_seconds=details.retry_after_seconds,
                        diagnostic=details.diagnostic,
                    )
                )
                print(
                    f"Case {sample.case_id:02d}: FAILED ({details.category}) — {details.message[:240]}",
                    file=sys.stderr, flush=True,
                )
    return results


def manila_now() -> datetime:
    """Return Asia/Manila time; use fixed UTC+8 if Windows has no tzdata."""
    try:
        return datetime.now(ZoneInfo("Asia/Manila"))
    except ZoneInfoNotFoundError:
        return datetime.now(timezone(timedelta(hours=8), name="Asia/Manila"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Run the PH Weather Advisor prompt against 2–3 OpenRouter models on five Taglish samples."
    )
    parser.add_argument(
        "--dry-run", action="store_true",
        help="Validate prompt, samples, models, and planned calls without using the API.",
    )
    parser.add_argument(
        "--models", help="Comma-separated OpenRouter model IDs; overrides OPENROUTER_MODELS and defaults."
    )
    parser.add_argument(
        "--samples", default=",".join(str(value) for value in DEFAULT_SAMPLE_IDS),
        help="Exactly five sample case numbers, comma-separated (default: 2,3,4,6,7).",
    )
    parser.add_argument(
        "--output", type=Path, default=DEFAULT_REPORT_FILE,
        help="Comparison Markdown output path (default: docs/model-comparison.md).",
    )
    args = parser.parse_args()

    load_dotenv(BACKEND_DIR / ".env")

    try:
        models = parse_models(args.models or os.getenv("OPENROUTER_MODELS"))
        sample_ids = [int(value.strip()) for value in args.samples.split(",") if value.strip()]
        if len(sample_ids) != 5 or len(set(sample_ids)) != 5:
            raise ValueError("Ticket #30 requires exactly five distinct sample case numbers")
        prompt_markdown = read_text(PROMPT_FILE)
        samples_markdown = read_text(SAMPLES_FILE)
        system_prompt = extract_system_prompt_and_examples(prompt_markdown)
        all_samples = parse_sample_cases(samples_markdown)
        missing = [case_id for case_id in sample_ids if case_id not in all_samples]
        if missing:
            raise ValueError(f"Requested sample cases not found in samples.md: {missing}")
        samples = [all_samples[case_id] for case_id in sample_ids]
        request_delay = _env_float("OPENROUTER_REQUEST_DELAY_SECONDS", DEFAULT_REQUEST_DELAY_SECONDS, 0.0, 120.0)
        max_attempts = _env_int("OPENROUTER_MAX_ATTEMPTS", DEFAULT_MAX_ATTEMPTS, 1, 4)
        retry_base = _env_float("OPENROUTER_RETRY_BASE_SECONDS", DEFAULT_RETRY_BASE_SECONDS, 0.5, 30.0)
        max_output_tokens = _env_int("OPENROUTER_MAX_OUTPUT_TOKENS", DEFAULT_MAX_OUTPUT_TOKENS, 256, 8192)
        reasoning_effort = parse_reasoning_effort(os.getenv("OPENROUTER_REASONING_EFFORT"))
    except Exception as exc:
        print(f"Configuration error: {_redact_secrets(str(exc))}", file=sys.stderr)
        return 2

    print("PH Weather Advisor – Ticket #30 model comparison")
    print(f"Prompt: {PROMPT_FILE}")
    print(f"Samples: {SAMPLES_FILE}")
    print(f"Models ({len(models)}):")
    for model in models:
        print(f"  - {model}")
    print(f"Sample cases: {', '.join(f'{case_id:02d}' for case_id in sample_ids)}")
    print(f"Planned requests: {len(models) * len(samples)}")
    print(f"Request pacing: {request_delay:.1f}s between requests")
    print(f"Max attempts per sample: {max_attempts}")
    print(f"Max output tokens: {max_output_tokens}")
    print(f"Reasoning effort: {reasoning_effort}")

    if args.dry_run:
        print("\nDry run successful. No API key was used and no model calls were made.")
        print("Run without --dry-run to call OpenRouter and create the comparison report.")
        return 0

    api_key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if not api_key:
        print(
            "Missing OPENROUTER_API_KEY. Add it to backend/.env (do not commit that file).",
            file=sys.stderr,
        )
        return 2

    results = run_comparison(
        models=models,
        samples=samples,
        system_prompt=system_prompt,
        api_key=api_key,
        request_delay_seconds=request_delay,
        max_attempts=max_attempts,
        retry_base_seconds=retry_base,
        max_output_tokens=max_output_tokens,
        reasoning_effort=reasoning_effort,
    )
    report_time = manila_now().strftime("%Y-%m-%d %H:%M:%S")
    report = render_report(
        results, models, sample_ids, report_time, request_delay, max_attempts,
        max_output_tokens=max_output_tokens, reasoning_effort=reasoning_effort,
    )
    output_path = args.output if args.output.is_absolute() else (Path.cwd() / args.output).resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(report, encoding="utf-8")
    successful = sum(1 for result in results if result.output is not None)
    print(f"\nCompleted: {successful}/{len(results)} successful model calls.")
    print(f"Comparison report written to: {output_path}")
    if successful < len(results):
        print("Some calls failed; review the diagnostic details in the report before comparing models.")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
