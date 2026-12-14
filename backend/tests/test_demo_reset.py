
import json
import subprocess

import pytest
import scripts.demo_reset as demo_reset


# ============================================================
# 1. EXPECTED CITY COUNT TESTS
# ============================================================

def test_get_expected_city_count(monkeypatch, tmp_path):
    cities_file = tmp_path / "cities.json"
    cities_file.write_text(
        json.dumps({"cities": [{"id": "manila"}, {"id": "cebu"}]}),
        encoding="utf-8",
    )

    monkeypatch.setattr(demo_reset, "CITIES_FILE", cities_file)

    assert demo_reset.get_expected_city_count() == 2


def test_get_expected_city_count_rejects_empty_list(
    monkeypatch, tmp_path
):
    cities_file = tmp_path / "cities.json"
    cities_file.write_text(
        json.dumps({"cities": []}),
        encoding="utf-8",
    )

    monkeypatch.setattr(demo_reset, "CITIES_FILE", cities_file)

    with pytest.raises(ValueError, match="non-empty"):
        demo_reset.get_expected_city_count()


# ============================================================
# 2. DATABASE READINESS TESTS
# ============================================================

def test_wait_for_database_retries_until_ready(monkeypatch):
    responses = [
        subprocess.CompletedProcess(
            args=["docker"], returncode=1,
            stdout="", stderr="Database starting",
        ),
        subprocess.CompletedProcess(
            args=["docker"], returncode=0,
            stdout="accepting connections", stderr="",
        ),
    ]

    monkeypatch.setattr(
        demo_reset.subprocess,
        "run",
        lambda *args, **kwargs: responses.pop(0),
    )
    monkeypatch.setattr(demo_reset.time, "sleep", lambda _: None)

    demo_reset.wait_for_database()


def test_wait_for_database_fails_after_timeout(monkeypatch):
    attempts = []

    def fake_run(*args, **kwargs):
        attempts.append(args)
        return subprocess.CompletedProcess(
            args=args[0],
            returncode=1,
            stdout="",
            stderr="Database unavailable",
        )

    monkeypatch.setattr(demo_reset.subprocess, "run", fake_run)
    monkeypatch.setattr(demo_reset.time, "sleep", lambda _: None)
    monkeypatch.setattr(demo_reset, "DB_WAIT_ATTEMPTS", 2)

    with pytest.raises(RuntimeError, match="did not become ready"):
        demo_reset.wait_for_database()

    assert len(attempts) == 2


# ============================================================
# 3. DATABASE VERIFICATION TESTS
# ============================================================

def test_verify_database_success(monkeypatch):
    monkeypatch.setattr(
        demo_reset.subprocess,
        "run",
        lambda *args, **kwargs: subprocess.CompletedProcess(
            args=args[0],
            returncode=0,
            stdout="20|3360|0\n",
            stderr="",
        ),
    )

    demo_reset.verify_database(expected_cities=20)


@pytest.mark.parametrize(
    ("output", "error_message"),
    [
        ("19|3360|0\n", "City count"),
        ("20|0|0\n", "No forecast records"),
        ("20|3000|1\n", "have no forecast"),
        ("invalid output\n", "Unexpected database"),
    ],
)
def test_verify_database_rejects_invalid_results(
    monkeypatch, output, error_message
):
    monkeypatch.setattr(
        demo_reset.subprocess,
        "run",
        lambda *args, **kwargs: subprocess.CompletedProcess(
            args=args[0],
            returncode=0,
            stdout=output,
            stderr="",
        ),
    )

    with pytest.raises(RuntimeError, match=error_message):
        demo_reset.verify_database(expected_cities=20)


# ============================================================
# 4. MAIN PROCESS TESTS
# ============================================================

def prepare_main_test(monkeypatch, tmp_path):
    """Prepare temporary files and mock external operations."""

    schema_file = tmp_path / "schema.sql"
    seed_script = tmp_path / "seed_cities.py"

    schema_file.write_text("CREATE TABLE test_table();")
    seed_script.write_text("print('Seed test')")

    monkeypatch.setattr(demo_reset, "SCHEMA_FILE", schema_file)
    monkeypatch.setattr(demo_reset, "SEED_SCRIPT", seed_script)
    monkeypatch.setattr(
        demo_reset, "get_expected_city_count", lambda: 20
    )


def test_main_completes_successfully(monkeypatch, tmp_path):
    prepare_main_test(monkeypatch, tmp_path)

    commands = []
    verified = []

    def fake_run_command(label, command, cwd=demo_reset.PROJECT_ROOT,
                         input_text=None):
        commands.append(label)

    monkeypatch.setattr(demo_reset, "run_command", fake_run_command)
    monkeypatch.setattr(demo_reset, "wait_for_database", lambda: None)
    monkeypatch.setattr(
        demo_reset,
        "verify_database",
        lambda expected: verified.append(expected),
    )

    result = demo_reset.main()

    assert result == 0
    assert len(commands) == 4
    assert verified == [20]


def test_main_stops_when_city_seeding_fails(
    monkeypatch, tmp_path
):
    prepare_main_test(monkeypatch, tmp_path)

    commands = []
    verified = []

    def fake_run_command(label, command, **kwargs):
        commands.append(label)

        if "Loading Philippine cities" in label:
            raise subprocess.CalledProcessError(1, command)

    monkeypatch.setattr(demo_reset, "run_command", fake_run_command)
    monkeypatch.setattr(demo_reset, "wait_for_database", lambda: None)
    monkeypatch.setattr(
        demo_reset,
        "verify_database",
        lambda expected: verified.append(expected),
    )

    result = demo_reset.main()

    assert result == 1
    assert len(commands) == 3
    assert verified == []


# ============================================================
# 5. EXECUTION TIME TEST
# ============================================================

def test_main_fails_when_execution_exceeds_five_minutes(
    monkeypatch, tmp_path
):
    prepare_main_test(monkeypatch, tmp_path)

    timestamps = iter([0.0, 301.0])

    monkeypatch.setattr(
        demo_reset.time, "perf_counter", lambda: next(timestamps)
    )
    monkeypatch.setattr(demo_reset, "run_command", lambda *a, **k: None)
    monkeypatch.setattr(demo_reset, "wait_for_database", lambda: None)
    monkeypatch.setattr(demo_reset, "verify_database", lambda _: None)

    assert demo_reset.main() == 1
