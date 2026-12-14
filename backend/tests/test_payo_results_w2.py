from __future__ import annotations

from pathlib import Path

from scripts.run_payo_results_w2 import (
    RunResult,
    build_report,
    execute_run,
    load_sample_cases,
)


def test_loads_ten_cases_from_samples_file():
    samples = Path(__file__).resolve().parents[1] / "ai" / "samples.md"
    cases = load_sample_cases(samples)
    assert len(cases) == 10
    assert [case.number for case in cases] == [f"{n:02d}" for n in range(1, 11)]
    assert all(case.facts["language"] == "taglish" for case in cases)


def test_execute_run_calls_each_case_in_both_languages_and_records_source(tmp_path):
    cases = load_sample_cases(Path(__file__).resolve().parents[1] / "ai" / "samples.md")[:2]
    calls = []

    def fake_generator(facts):
        calls.append(dict(facts))
        return {
            "payo": f"Advice for {facts['language']}. Bring what you need.",
            "message_source": "backup" if facts["language"] == "english" else "ai",
        }

    report = tmp_path / "payo-results-w2.md"
    results = execute_run(cases, fake_generator, report, delay_seconds=0)
    assert len(calls) == 4
    assert [call["language"] for call in calls] == ["taglish", "english", "taglish", "english"]
    assert len(results) == 4
    assert sum(r.message_source == "backup" for r in results) == 2
    assert report.is_file()
    content = report.read_text(encoding="utf-8")
    assert "**Backup outputs:** 2" in content
    assert "Average time per completed call" in content


def test_build_report_marks_error_without_fabricating_output():
    item = RunResult(
        sample_number="01",
        sample_title="Test case",
        language="taglish",
        status="error",
        message_source=None,
        payo=None,
        elapsed_seconds=0.25,
        error="PayoGenerationError: example failure",
    )
    report = build_report([item], total_calls=1, started_at="test", finished=False)
    assert "No output returned" in report
    assert "example failure" in report
    assert "| Failed calls without a returned payo | 1 |" in report


def test_full_w2_run_creates_twenty_outputs_and_counts_backup_paths(tmp_path):
    cases = load_sample_cases(Path(__file__).resolve().parents[1] / "ai" / "samples.md")

    def fake_generator(facts):
        return {
            "payo": f"Advice in {facts['language']}. Take care when going out.",
            "message_source": "backup" if facts["language"] == "english" else "ai",
        }

    report = tmp_path / "payo-results-w2.md"
    results = execute_run(cases, fake_generator, report, delay_seconds=0)
    content = report.read_text(encoding="utf-8")

    assert len(results) == 20
    assert sum(item.status == "completed" for item in results) == 20
    assert sum(item.message_source == "ai" for item in results) == 10
    assert sum(item.message_source == "backup" for item in results) == 10
    assert content.count("### Case ") == 20
    assert "**AI outputs:** 10" in content
    assert "**Backup outputs:** 10" in content
    assert "**Completed outputs:** 20/20" in content
