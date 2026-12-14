"""Run the production make_payo() function for all 10 samples in both languages.

Run from backend/:
    python -m scripts.run_payo_results_w2

The script makes 20 real make_payo() calls (unless --dry-run is supplied),
records AI/backup sources and per-call elapsed time, captures safe application
logs, and writes docs/payo-results-w2.md incrementally so progress is preserved.
"""
from __future__ import annotations

import argparse
import json
import logging
import re
import sys
import time
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Mapping
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

BACKEND_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = BACKEND_DIR.parent
DEFAULT_SAMPLES = BACKEND_DIR / "ai" / "samples.md"
DEFAULT_OUTPUT = REPO_ROOT / "docs" / "payo-results-w2.md"
LANGUAGES = ("taglish", "english")


@dataclass
class SampleCase:
    number: str
    title: str
    facts: dict[str, Any]


@dataclass
class RunResult:
    sample_number: str
    sample_title: str
    language: str
    status: str
    message_source: str | None
    payo: str | None
    elapsed_seconds: float
    fallback_reason: str | None = None
    error: str | None = None


class _CaptureHandler(logging.Handler):
    def __init__(self) -> None:
        super().__init__(level=logging.WARNING)
        self.messages: list[str] = []

    def emit(self, record: logging.LogRecord) -> None:
        try:
            self.messages.append(self.format(record))
        except Exception:
            self.messages.append(record.getMessage())


def _parse_facts(section: str, sample_number: str) -> dict[str, Any]:
    match = re.search(
        r"###\s*Facts in\s*```json\s*(.*?)\s*```",
        section,
        flags=re.DOTALL | re.IGNORECASE,
    )
    if not match:
        raise ValueError(f"Case {sample_number}: could not find a JSON Facts in block")
    try:
        facts = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"Case {sample_number}: invalid JSON facts at line {exc.lineno}, column {exc.colno}"
        ) from exc
    if not isinstance(facts, dict):
        raise ValueError(f"Case {sample_number}: facts JSON must be an object")
    # Ensure the runner itself controls the language for each separate call.
    if facts.get("language") not in LANGUAGES:
        raise ValueError(
            f"Case {sample_number}: expected sample language to be taglish or english"
        )
    return facts


def load_sample_cases(path: Path = DEFAULT_SAMPLES, *, case_numbers: list[str] | None = None) -> list[SampleCase]:
    """Load all numbered Case 01..10 facts blocks from samples.md."""
    if not path.is_file():
        raise FileNotFoundError(f"Samples file not found: {path}")
    text = path.read_text(encoding="utf-8")
    headings = list(
        re.finditer(
            r"^##\s+Case\s+(\d{2})\s*[-–—]\s*(.+?)\s*$",
            text,
            flags=re.MULTILINE,
        )
    )
    cases: list[SampleCase] = []
    for index, heading in enumerate(headings):
        section_end = headings[index + 1].start() if index + 1 < len(headings) else len(text)
        section = text[heading.end():section_end]
        number, title = heading.group(1), heading.group(2).strip()
        facts = _parse_facts(section, number)
        cases.append(SampleCase(number=number, title=title, facts=facts))

    expected = [f"{n:02d}" for n in range(1, 11)]
    actual = [case.number for case in cases]
    if len(actual) < 10 or actual != [f"{n:02d}" for n in range(1, len(actual) + 1)]:
        raise ValueError(f"Expected consecutive sample cases starting at 01, including 01–10; found {actual}")
    selected = expected if case_numbers is None else case_numbers
    if not selected or len(set(selected)) != len(selected) or any(n not in actual for n in selected):
        raise ValueError(f"Invalid or duplicate case selection: {selected}")
    by_number = {case.number: case for case in cases}
    return [by_number[n] for n in selected]


def _manila_now() -> str:
    # Asia/Manila is UTC+08:00 year-round. Use the IANA zone when available,
    # with a fixed UTC+08 fallback so report timestamps remain correct on
    # Windows installations that do not have tzdata installed.
    try:
        manila_now = datetime.now(ZoneInfo("Asia/Manila"))
    except ZoneInfoNotFoundError:
        manila = timezone(timedelta(hours=8), "PHT")
        manila_now = datetime.now(manila)
    return manila_now.strftime("%Y-%m-%d %H:%M:%S") + " (Asia/Manila, UTC+08:00)"


def _safe_markdown(value: str) -> str:
    return value.replace("\r\n", "\n").replace("\r", "\n").strip()


def build_report(results: list[RunResult], total_calls: int, started_at: str, finished: bool, report_title: str = "Payo run results – Week 2 (Ticket #59)") -> str:
    valid = [item for item in results if item.status == "completed"]
    ai_results = [item for item in valid if item.message_source == "ai"]
    backup_results = [item for item in valid if item.message_source == "backup"]
    errors = [item for item in results if item.status == "error"]
    completed_times = [item.elapsed_seconds for item in valid]
    attempted_times = [item.elapsed_seconds for item in results]
    avg_all = sum(completed_times) / len(completed_times) if completed_times else None
    avg_attempted = sum(attempted_times) / len(attempted_times) if attempted_times else None
    avg_ai = (
        sum(item.elapsed_seconds for item in ai_results) / len(ai_results)
        if ai_results else None
    )
    avg_backup = (
        sum(item.elapsed_seconds for item in backup_results) / len(backup_results)
        if backup_results else None
    )

    lines = [
        f"# {report_title}",
        "",
        f"**Started:** {started_at}  ",
        f"**Last updated:** {_manila_now()}  ",
        f"**Run status:** {'Completed' if finished else 'In progress / interrupted'}  ",
        f"**Completed outputs:** {len(valid)}/{total_calls}  ",
        f"**AI outputs:** {len(ai_results)}  ",
        f"**Backup outputs:** {len(backup_results)}  ",
        f"**Errors without an output:** {len(errors)}",
        "",
        "## Summary",
        "",
        "| Metric | Result |",
        "|---|---:|",
        f"| Planned outputs | {total_calls} |",
        f"| Completed outputs | {len(valid)} |",
        f"| `message_source: ai` | {len(ai_results)} |",
        f"| `message_source: backup` | {len(backup_results)} |",
        f"| Failed calls without a returned payo | {len(errors)} |",
        f"| Average time per completed call | {avg_all:.2f}s |" if avg_all is not None else "| Average time per completed call | N/A |",
        f"| Average time per attempted call (including errors) | {avg_attempted:.2f}s |" if avg_attempted is not None else "| Average time per attempted call (including errors) | N/A |",
        f"| Average AI call time | {avg_ai:.2f}s |" if avg_ai is not None else "| Average AI call time | N/A |",
        f"| Average backup-path call time | {avg_backup:.2f}s |" if avg_backup is not None else "| Average backup-path call time | N/A |",
        "",
        "> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.",
        "> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.",
        "",
        "## Per-sample results",
        "",
    ]

    for item in results:
        lines.extend([
            f"### Case {item.sample_number} – {item.sample_title} ({item.language})",
            "",
            f"- **Status:** {item.status}",
            f"- **Elapsed time:** {item.elapsed_seconds:.2f}s",
            f"- **Message source:** `{item.message_source or 'N/A'}`",
        ])
        if item.fallback_reason:
            lines.append(f"- **Fallback / warning log:** `{item.fallback_reason.replace('`', '\\`')}`")
        if item.error:
            lines.append(f"- **Error:** `{item.error.replace('`', '\\`')}`")
        lines.append("")
        if item.payo:
            lines.extend(["**Payo:**", "", f"> {_safe_markdown(item.payo).replace(chr(10), chr(10) + '> ')}", ""])
        else:
            lines.extend(["**Payo:** _No output returned._", ""])

    lines.extend([
        "## Review notes",
        "",
        "| Case | Language | Naturalness (1–5) | Factual accuracy (1–5) | Reviewer notes |",
        "|---|---|---:|---:|---|",
    ])
    for item in results:
        lines.append(f"| {item.sample_number} | {item.language} | _Pending_ | _Pending_ | _Pending_ |")
    lines.extend([
        "",
        "## Reviewer sign-off",
        "",
        "- [ ] Angela completed the quality check and linked her review.",
        "- [ ] Khair reviewed the run results.",
        "- [ ] Any unnatural or factually incorrect payos were documented for follow-up.",
        "",
        "## Notes",
        "",
        "- One case is called twice: once with `language: taglish` and once with `language: english`.",
        "- `message_source` is taken from the actual `make_payo()` return value.",
        "- Per-call elapsed time includes the real function's AI attempt and/or backup handling.",
        "- The runner does not invent or fill missing outputs. Errors are recorded as errors.",
        "",
    ])
    return "\n".join(lines)


def _atomic_write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(content, encoding="utf-8", newline="\n")
    temp.replace(path)


def execute_run(
    cases: list[SampleCase],
    generator: Callable[[Mapping[str, Any]], Any],
    output_path: Path,
    delay_seconds: float = 3.2,
    report_title: str = "Payo run results – Week 2 (Ticket #59)",
) -> list[RunResult]:
    total = len(cases) * len(LANGUAGES)
    started_at = _manila_now()
    results: list[RunResult] = []
    root_logger = logging.getLogger()

    for case_index, case in enumerate(cases):
        for lang_index, language in enumerate(LANGUAGES):
            facts = dict(case.facts)
            facts["language"] = language
            handler = _CaptureHandler()
            root_logger.addHandler(handler)
            began = time.perf_counter()
            try:
                result = generator(facts)
                elapsed = time.perf_counter() - began
                if not isinstance(result, Mapping):
                    raise TypeError("make_payo() must return a mapping with payo and message_source")
                payo = result.get("payo")
                source = result.get("message_source")
                if not isinstance(payo, str) or not payo.strip():
                    raise ValueError("make_payo() returned an empty or non-text payo")
                if source not in {"ai", "backup"}:
                    raise ValueError(f"Unexpected message_source: {source!r}")
                log_text = " | ".join(handler.messages) or None
                results.append(RunResult(
                    sample_number=case.number,
                    sample_title=case.title,
                    language=language,
                    status="completed",
                    message_source=str(source),
                    payo=payo.strip(),
                    elapsed_seconds=elapsed,
                    fallback_reason=log_text if source == "backup" else None,
                ))
            except Exception as exc:
                elapsed = time.perf_counter() - began
                log_text = " | ".join(handler.messages) or None
                results.append(RunResult(
                    sample_number=case.number,
                    sample_title=case.title,
                    language=language,
                    status="error",
                    message_source=None,
                    payo=None,
                    elapsed_seconds=elapsed,
                    fallback_reason=log_text,
                    error=f"{type(exc).__name__}: {exc}",
                ))
            finally:
                root_logger.removeHandler(handler)

            # Incrementally save the report so completed runs survive interruption.
            _atomic_write(output_path, build_report(results, total, started_at, False, report_title))
            latest = results[-1]
            print(
                f"[{len(results):02d}/{total}] Case {latest.sample_number} "
                f"{latest.language}: source={latest.message_source or 'ERROR'}, "
                f"time={latest.elapsed_seconds:.2f}s"
            )

            is_last = case_index == len(cases) - 1 and lang_index == len(LANGUAGES) - 1
            if delay_seconds > 0 and not is_last:
                time.sleep(delay_seconds)

    _atomic_write(output_path, build_report(results, total, started_at, True, report_title))
    return results


def main() -> int:
    logging.basicConfig(
        level=logging.WARNING,
        stream=sys.stdout,
        force=True,
    )
    logging.getLogger("app.ai.payo").setLevel(logging.INFO)

    parser = argparse.ArgumentParser(description="Run make_payo() on 10 samples in Taglish and English")
    parser.add_argument("--dry-run", action="store_true", help="Parse samples and show the 20-call plan without OpenRouter calls")
    parser.add_argument("--samples", type=Path, default=DEFAULT_SAMPLES, help="Path to backend/ai/samples.md")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Report path; default is docs/payo-results-w2.md")
    parser.add_argument("--delay-seconds", type=float, default=3.2, help="Delay between calls (default: 3.2 seconds; set 0 to disable)")
    parser.add_argument("--cases", help="Comma-separated case numbers; default 01–10")
    parser.add_argument("--title", default=None, help="Optional report heading")
    args = parser.parse_args()
    if args.cases and args.output.resolve() == DEFAULT_OUTPUT.resolve():
        parser.error("--cases requires a separate --output path to preserve the Week 2 report")

    try:
        cases = load_sample_cases(args.samples, case_numbers=[n.strip().zfill(2) for n in args.cases.split(",")] if args.cases else None)
    except Exception as exc:
        print(f"Configuration error: {exc}", file=sys.stderr)
        return 2

    total = len(cases) * len(LANGUAGES)
    if args.dry_run:
        print(f"Samples file: {args.samples.resolve()}")
        print(f"Cases loaded: {len(cases)} ({', '.join(case.number for case in cases)})")
        print(f"Languages: {', '.join(LANGUAGES)}")
        print(f"Planned make_payo() calls: {total}")
        print(f"Report destination: {args.output.resolve()}")
        print("Dry run successful. No AI calls were made.")
        return 0

    # Import only for a real run so dry-run works without the AI dependencies.
    try:
        from app.ai.payo import make_payo
    except Exception as exc:
        print(f"Could not import make_payo: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 2

    results = execute_run(cases, make_payo, args.output, max(0.0, args.delay_seconds), args.title or ("Payo selected case results" if args.cases else "Payo run results – Week 2 (Ticket #59)"))
    completed = sum(item.status == "completed" for item in results)
    backups = sum(item.status == "completed" and item.message_source == "backup" for item in results)
    errors = sum(item.status == "error" for item in results)
    print("\nRun summary")
    print(f"Completed outputs: {completed}/{total}")
    print(f"Backup outputs: {backups}")
    print(f"Errors without an output: {errors}")
    print(f"Report saved to: {args.output.resolve()}")
    return 0 if completed == total else 1


if __name__ == "__main__":
    raise SystemExit(main())
