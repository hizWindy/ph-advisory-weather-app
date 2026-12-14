
"""
Payong Adlaw Weather App
Demo Reset Script

Ticket #81:
Automates the initial database setup and forecast refresh
for a fresh application demo.

Execution:
1. Start PostgreSQL using Docker Compose.
2. Wait for PostgreSQL to become ready.
3. Apply the database schema.
4. Seed Philippine cities.
5. Refresh forecasts for all registered cities.
6. Verify database records.
7. Report total execution time.
"""

import json
import subprocess
import sys
import time
from pathlib import Path


# ============================================================
# 1. PROJECT CONFIGURATION
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = PROJECT_ROOT / "backend"

SCHEMA_FILE = BACKEND_DIR / "db" / "schema.sql"
CITIES_FILE = BACKEND_DIR / "data" / "cities.json"
SEED_SCRIPT = BACKEND_DIR / "scripts" / "seed_cities.py"

DB_WAIT_ATTEMPTS = 30
DB_WAIT_INTERVAL = 2

MAX_EXECUTION_SECONDS = 300


# ============================================================
# 2. COMMAND EXECUTION
# ============================================================

def run_command(
    label: str,
    command: list[str],
    cwd: Path = PROJECT_ROOT,
    input_text: str | None = None,
) -> None:
    """Execute a command and stop if it fails."""

    print(f"\n{label}")

    subprocess.run(
        command,
        cwd=cwd,
        input=input_text,
        text=True,
        check=True,
    )


# ============================================================
# 3. WAIT FOR DATABASE
# ============================================================

def wait_for_database() -> None:
    """Wait until PostgreSQL is ready inside Docker."""

    print("\n[2/7] Waiting for PostgreSQL...")

    command = [
        "docker",
        "compose",
        "exec",
        "-T",
        "db",
        "sh",
        "-c",
        'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"',
    ]

    last_output = ""

    for attempt in range(DB_WAIT_ATTEMPTS):

        result = subprocess.run(
            command,
            cwd=PROJECT_ROOT,
            capture_output=True,
            text=True,
        )

        if result.returncode == 0:
            print("PostgreSQL is ready!")
            return

        last_output = (
            result.stdout + result.stderr
        ).strip()

        print(".", end="", flush=True)

        if attempt < DB_WAIT_ATTEMPTS - 1:
            time.sleep(DB_WAIT_INTERVAL)

    raise RuntimeError(
        "PostgreSQL did not become ready within "
        f"{DB_WAIT_ATTEMPTS * DB_WAIT_INTERVAL} seconds. "
        f"Details: {last_output}"
    )


# ============================================================
# 4. GET EXPECTED CITY COUNT
# ============================================================

def get_expected_city_count() -> int:
    """Read the number of cities configured in cities.json."""

    if not CITIES_FILE.exists():
        raise FileNotFoundError(
            f"Cities file not found: {CITIES_FILE}"
        )

    with CITIES_FILE.open("r", encoding="utf-8") as file:
        data = json.load(file)

    cities = (
        data.get("cities")
        if isinstance(data, dict)
        else data
    )

    if not isinstance(cities, list) or not cities:
        raise ValueError(
            "cities.json must contain a non-empty city list."
        )

    return len(cities)


# ============================================================
# 5. VERIFY DATABASE RECORDS
# ============================================================

def verify_database(expected_cities: int) -> None:
    """Verify city and forecast records in PostgreSQL."""

    print("\n[6/7] Verifying database records...")

    sql = (
        "SELECT "
        "(SELECT COUNT(*) FROM cities), "
        "(SELECT COUNT(*) FROM forecasts), "
        "(SELECT COUNT(*) FROM cities c "
        "WHERE NOT EXISTS ("
        "SELECT 1 FROM forecasts f "
        "WHERE f.city_id = c.id"
        "));"
    )

    shell_command = (
        'psql -v ON_ERROR_STOP=1 '
        '-U "$POSTGRES_USER" '
        '-d "$POSTGRES_DB" '
        '-t -A -F "|" '
        f'-c "{sql}"'
    )

    command = [
        "docker",
        "compose",
        "exec",
        "-T",
        "db",
        "sh",
        "-c",
        shell_command,
    ]

    result = subprocess.run(
        command,
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        check=True,
    )

    values = result.stdout.strip().split("|")

    if len(values) != 3:
        raise RuntimeError(
            f"Unexpected database verification output: "
            f"{result.stdout}"
        )

    city_count = int(values[0])
    forecast_count = int(values[1])
    cities_without_forecasts = int(values[2])

    print(f"Configured cities       : {expected_cities}")
    print(f"Database city records   : {city_count}")
    print(f"Forecast records        : {forecast_count}")
    print(f"Cities without forecasts: {cities_without_forecasts}")

    if city_count != expected_cities:
        raise RuntimeError(
            "City count does not match cities.json."
        )

    if forecast_count == 0:
        raise RuntimeError(
            "No forecast records were found."
        )

    if cities_without_forecasts > 0:
        raise RuntimeError(
            f"{cities_without_forecasts} cities "
            "have no forecast records."
        )

    print("Database verification successful!")


# ============================================================
# 6. MAIN DEMO RESET PROCESS
# ============================================================

def main() -> int:
    """Execute the complete demo reset process."""

    start_time = time.perf_counter()

    print("=" * 50)
    print("          WEATHER APP DEMO RESET")
    print("=" * 50)

    try:

        # Check required files.
        if not SCHEMA_FILE.exists():
            raise FileNotFoundError(
                f"Schema not found: {SCHEMA_FILE}"
            )

        if not SEED_SCRIPT.exists():
            raise FileNotFoundError(
                f"Seeder not found: {SEED_SCRIPT}"
            )

        expected_cities = get_expected_city_count()

        # Step 1: Start Docker.
        run_command(
            "[1/7] Starting Docker services...",
            ["docker", "compose", "up", "-d", "db"],
        )

        # Step 2: Wait for PostgreSQL.
        wait_for_database()

        # Step 3: Create database tables.
        schema_sql = SCHEMA_FILE.read_text(
            encoding="utf-8"
        )

        run_command(
            "[3/7] Creating database tables...",
            [
                "docker",
                "compose",
                "exec",
                "-T",
                "db",
                "sh",
                "-c",
                'psql -v ON_ERROR_STOP=1 '
                '-U "$POSTGRES_USER" '
                '-d "$POSTGRES_DB"',
            ],
            input_text=schema_sql,
        )

        # Step 4: Seed Philippine cities.
        run_command(
            "[4/7] Loading Philippine cities...",
            [sys.executable, str(SEED_SCRIPT)],
        )

        # Step 5: Refresh all city forecasts.
        run_command(
            "[5/7] Refreshing forecasts for all cities...",
            [
                sys.executable,
                "-m",
                "app.data.refresh_all",
            ],
            cwd=BACKEND_DIR,
        )

        # Step 6: Verify database.
        verify_database(expected_cities)

        # Step 7: Display execution summary.
        print("\n[7/7] Displaying final execution summary...")
        elapsed = time.perf_counter() - start_time

        print("\n" + "=" * 50)
        print("       DEMO RESET SUMMARY")
        print("=" * 50)

        print("Status: SUCCESS")
        print(f"Total execution time: {elapsed:.2f} seconds")

        if elapsed >= MAX_EXECUTION_SECONDS:
            print(
                "WARNING: Execution exceeded the "
                "5-minute requirement."
            )
            return 1

        print("Execution requirement: PASSED (under 5 minutes)")
        print("Demo database is ready!")
        print("=" * 50)

        return 0

    except (Exception, KeyboardInterrupt) as error:

        elapsed = time.perf_counter() - start_time

        print("\n" + "=" * 50)
        print("          DEMO RESET FAILED")
        print("=" * 50)

        print(f"Error: {error}")
        print(f"Elapsed time: {elapsed:.2f} seconds")
        print("Please resolve the error before retrying.")
        print("=" * 50)

        return 1


# ============================================================
# 7. SCRIPT ENTRY POINT
# ============================================================

if __name__ == "__main__":
    raise SystemExit(main())
