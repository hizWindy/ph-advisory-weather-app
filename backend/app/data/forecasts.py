
import argparse
import math
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import httpx


# ============================================================
# PROJECT CONFIGURATION
# ============================================================

BACKEND_DIR = Path(__file__).resolve().parents[2]

API_URL = "https://api.open-meteo.com/v1/forecast"

HOURLY_FIELDS = [
    "temperature_2m",
    "apparent_temperature",
    "precipitation_probability",
    "weather_code",
]


# ============================================================
# ENVIRONMENT CONFIGURATION
# ============================================================

def load_local_env() -> None:
    """Load environment variables from project .env files."""

    env_files = [
        BACKEND_DIR.parent / ".env",
        BACKEND_DIR / ".env",
    ]

    for env_file in env_files:
        if not env_file.is_file():
            continue

        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()

            if not line or line.startswith("#"):
                continue

            if line.startswith("export "):
                line = line[7:].strip()

            if "=" not in line:
                continue

            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")

            if key:
                os.environ.setdefault(key, value)


# ============================================================
# DATABASE CONNECTION
# ============================================================

def get_db_connection():
    """Connect to PostgreSQL using psycopg or psycopg2."""

    load_local_env()

    try:
        import psycopg
        driver = psycopg

    except ImportError:
        try:
            import psycopg2
            driver = psycopg2

        except ImportError as error:
            raise RuntimeError(
                "PostgreSQL driver is missing. "
                "Install psycopg[binary] or psycopg2-binary."
            ) from error

    database_url = os.getenv("DATABASE_URL")

    if database_url:
        return driver.connect(database_url)

    # Support both DB_* and POSTGRES_* environment variables.
    config = {
        "host": (
            os.getenv("DB_HOST")
            or os.getenv("POSTGRES_HOST")
            or os.getenv("PGHOST")
            or "localhost"
        ),
        "port": (
            os.getenv("DB_PORT")
            or os.getenv("POSTGRES_PORT")
            or os.getenv("PGPORT")
            or "5432"
        ),
        "dbname": (
            os.getenv("DB_NAME")
            or os.getenv("POSTGRES_DB")
            or os.getenv("PGDATABASE")
        ),
        "user": (
            os.getenv("DB_USER")
            or os.getenv("POSTGRES_USER")
            or os.getenv("PGUSER")
        ),
        "password": (
            os.getenv("DB_PASSWORD")
            or os.getenv("POSTGRES_PASSWORD")
            or os.getenv("PGPASSWORD")
        ),
    }

    if not config["dbname"] or not config["user"]:
        raise RuntimeError(
            "Database configuration is incomplete. "
            "Set DB_NAME and DB_USER, or their POSTGRES_* equivalents, "
            "in your .env file."
        )

    return driver.connect(**config)


# ============================================================
# CITY RETRIEVAL
# ============================================================

def get_city_by_id(city_id: str) -> dict[str, Any] | None:
    """Retrieve a city from the PostgreSQL cities table."""

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, name, latitude, longitude, timezone
                FROM cities
                WHERE id = %s;
                """,
                (city_id,),
            )

            row = cursor.fetchone()

            if row is None:
                return None

            return {
                "id": row[0],
                "name": row[1],
                "latitude": float(row[2]),
                "longitude": float(row[3]),
                "timezone": row[4],
            }

    finally:
        connection.close()


def get_all_cities() -> list[dict[str, Any]]:
    """Retrieve all registered cities from the PostgreSQL cities table."""

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, name, latitude, longitude, timezone
                FROM cities
                ORDER BY name;
                """
            )

            rows = cursor.fetchall()

            return [
                {
                    "id": row[0],
                    "name": row[1],
                    "latitude": float(row[2]),
                    "longitude": float(row[3]),
                    "timezone": row[4],
                }
                for row in rows
            ]

    finally:
        connection.close()


# ============================================================
# OPEN-METEO FORECAST RETRIEVAL
# ============================================================

def fetch_forecast(city: dict[str, Any]) -> dict[str, Any]:
    """Fetch seven days of hourly forecasts from Open-Meteo."""

    params = {
        "latitude": city["latitude"],
        "longitude": city["longitude"],
        "hourly": ",".join(HOURLY_FIELDS),
        "forecast_days": 7,
        "timezone": city["timezone"],
    }

    response = httpx.get(
        API_URL,
        params=params,
        timeout=10.0,
    )

    response.raise_for_status()

    data = response.json()

    if not isinstance(data, dict):
        raise ValueError("Unexpected Open-Meteo response format.")

    hourly = data.get("hourly")

    if not isinstance(hourly, dict):
        raise ValueError("Open-Meteo response has no hourly data.")

    return hourly


# ============================================================
# FORECAST VALIDATION AND PROCESSING
# ============================================================

def is_valid_number(value: Any) -> bool:
    """Check whether a value is a finite number."""

    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
    )


def build_forecast_rows(
    city: dict[str, Any],
    hourly: dict[str, Any],
    fetched_at: datetime,
) -> tuple[list[tuple], list[str], int]:
    """
    Validate hourly forecast values and prepare database rows.

    Invalid hours are skipped and returned as warnings.
    """

    times = hourly.get("time")

    if not isinstance(times, list):
        raise ValueError("Missing or invalid forecast time array.")

    temperatures = hourly.get("temperature_2m")
    feels_like_values = hourly.get("apparent_temperature")
    rain_probabilities = hourly.get("precipitation_probability")
    weather_codes = hourly.get("weather_code")

    arrays = {
        "temperature_2m": temperatures,
        "apparent_temperature": feels_like_values,
        "precipitation_probability": rain_probabilities,
        "weather_code": weather_codes,
    }

    warnings = []
    rows = []
    skipped = 0

    # Report missing or invalid arrays.
    for field, values in arrays.items():
        if not isinstance(values, list):
            warnings.append(
                f"Missing or invalid {field} array."
            )
            arrays[field] = []

        elif len(values) != len(times):
            warnings.append(
                f"{field} contains {len(values)} values, "
                f"but time contains {len(times)} values."
            )

    # Use the city's actual timezone for forecast timestamps.
    city_timezone = ZoneInfo(city["timezone"])

    for index, forecast_time in enumerate(times):
        hour_label = (
            str(forecast_time)
            if forecast_time is not None
            else f"index {index}"
        )

        invalid_reasons = []

        # Validate forecast timestamp.
        if not isinstance(forecast_time, str) or not forecast_time.strip():
            invalid_reasons.append("Missing forecast time")
            parsed_time = None

        else:
            try:
                parsed_time = datetime.fromisoformat(forecast_time)

                if parsed_time.tzinfo is None:
                    parsed_time = parsed_time.replace(
                        tzinfo=city_timezone
                    )

            except ValueError:
                parsed_time = None
                invalid_reasons.append("Invalid forecast time")

        # Retrieve hourly values safely.
        temperature = (
            arrays["temperature_2m"][index]
            if index < len(arrays["temperature_2m"])
            else None
        )

        feels_like = (
            arrays["apparent_temperature"][index]
            if index < len(arrays["apparent_temperature"])
            else None
        )

        rain_chance = (
            arrays["precipitation_probability"][index]
            if index < len(arrays["precipitation_probability"])
            else None
        )

        weather_code = (
            arrays["weather_code"][index]
            if index < len(arrays["weather_code"])
            else None
        )

        # Validate temperature.
        if temperature is None:
            invalid_reasons.append("Missing temperature")

        elif not is_valid_number(temperature):
            invalid_reasons.append("Invalid temperature")

        # Validate feels-like temperature.
        if feels_like is None:
            invalid_reasons.append("Missing feels_like temperature")

        elif not is_valid_number(feels_like):
            invalid_reasons.append("Invalid feels_like temperature")

        # Validate rain probability.
        if rain_chance is None:
            invalid_reasons.append("Missing rain chance")

        elif not is_valid_number(rain_chance):
            invalid_reasons.append("Invalid rain chance")

        elif not 0 <= rain_chance <= 100:
            invalid_reasons.append(
                f"Rain chance is outside 0-100: {rain_chance}"
            )

        elif not float(rain_chance).is_integer():
            invalid_reasons.append(
                f"Rain chance is not a whole number: {rain_chance}"
            )

        # Validate weather code.
        if weather_code is None:
            invalid_reasons.append("Missing weather code")

        elif not is_valid_number(weather_code):
            invalid_reasons.append("Invalid weather code")

        elif not float(weather_code).is_integer():
            invalid_reasons.append("Weather code must be an integer")

        # Skip invalid hourly records.
        if invalid_reasons:
            skipped += 1

            warnings.append(
                f"Skipping {hour_label}: "
                + "; ".join(invalid_reasons)
            )

            continue

        # Prepare valid database record.
        rows.append(
            (
                city["id"],
                parsed_time,
                float(temperature),
                float(feels_like),
                int(rain_chance),
                int(weather_code),
                fetched_at,
            )
        )

    return rows, warnings, skipped


# ============================================================
# DATABASE UPSERT
# ============================================================

UPSERT_FORECAST_SQL = """
    INSERT INTO forecasts (
        city_id,
        forecast_time,
        temperature,
        feels_like,
        rain_chance,
        weather_code,
        fetched_at
    )
    VALUES (%s, %s, %s, %s, %s, %s, %s)

    ON CONFLICT (city_id, forecast_time)

    DO UPDATE SET
        temperature = EXCLUDED.temperature,
        feels_like = EXCLUDED.feels_like,
        rain_chance = EXCLUDED.rain_chance,
        weather_code = EXCLUDED.weather_code,
        fetched_at = EXCLUDED.fetched_at;
"""


def save_forecasts(rows: list[tuple]) -> int:
    """Insert new forecasts or update existing forecast records."""

    if not rows:
        return 0

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.executemany(
                UPSERT_FORECAST_SQL,
                rows,
            )

        connection.commit()

        return len(rows)

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()

# ============================================================
# DATABASE FORECAST RETRIEVAL
# ============================================================

def get_saved_forecast(city_id: str) -> dict[str, Any] | None:
    """Retrieve the latest saved forecast batch for a city."""

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    forecast_time,
                    temperature,
                    feels_like,
                    rain_chance,
                    weather_code,
                    fetched_at
                FROM forecasts
                WHERE city_id = %s
                  AND fetched_at = (
                      SELECT MAX(fetched_at)
                      FROM forecasts
                      WHERE city_id = %s
                  )
                ORDER BY forecast_time ASC;
                """,
                (city_id, city_id),
            )

            rows = cursor.fetchall()

            if not rows:
                return None

            fetched_at = rows[0][5]

            # Ensure database timestamps are timezone-aware UTC.
            if fetched_at.tzinfo is None:
                fetched_at = fetched_at.replace(
                    tzinfo=timezone.utc
                )
            else:
                fetched_at = fetched_at.astimezone(timezone.utc)

            return {
                "city_id": city_id,
                "hourly": {
                    "time": [
                        row[0].isoformat() for row in rows
                    ],
                    "temperature_2m": [
                        float(row[1]) for row in rows
                    ],
                    "apparent_temperature": [
                        float(row[2]) for row in rows
                    ],
                    "precipitation_probability": [
                        int(row[3]) for row in rows
                    ],
                    "weather_code": [
                        int(row[4]) for row in rows
                    ],
                },
                "fetched_at": fetched_at,
            }

    finally:
        connection.close()

# ============================================================
# FORECAST FRESHNESS RULE
# ============================================================

def get_forecast(city_id: str) -> dict[str, Any]:
    """
    Return a fresh saved forecast or refresh outdated data.

    If Open-Meteo fails, return previously saved data
    with stale=True.
    """

    # Step 1: Verify that the city exists.
    city = get_city_by_id(city_id)

    if city is None:
        raise ValueError(
            f"City with ID '{city_id}' was not found."
        )

    # Step 2: Retrieve the latest saved forecast.
    saved_forecast = get_saved_forecast(city_id)

    # Step 3: Check whether saved data is less than one hour old.
    if saved_forecast is not None:
        now = datetime.now(timezone.utc)

        age = now - saved_forecast["fetched_at"]

        if age < timedelta(hours=1):
            return {
                "city_id": city_id,
                "city_name": city["name"],
                "hourly": saved_forecast["hourly"],
                "fetched_at": saved_forecast["fetched_at"].isoformat(),
                "stale": False,
            }

    # Step 4: Refresh outdated or missing forecasts.
    try:
        refresh_city(city_id)

    except (httpx.HTTPError, ValueError) as error:

        # Step 5: Return saved data if Open-Meteo fails.
        if saved_forecast is not None:
            return {
                "city_id": city_id,
                "city_name": city["name"],
                "hourly": saved_forecast["hourly"],
                "fetched_at": saved_forecast["fetched_at"].isoformat(),
                "stale": True,
            }

        raise RuntimeError(
            f"Unable to retrieve forecast for '{city_id}' "
            "and no saved forecast is available."
        ) from error

    # Step 6: Retrieve the newly refreshed database records.
    refreshed_forecast = get_saved_forecast(city_id)

    if (
        refreshed_forecast is not None
        and (
            saved_forecast is None
            or refreshed_forecast["fetched_at"]
            > saved_forecast["fetched_at"]
        )
    ):
        return {
            "city_id": city_id,
            "city_name": city["name"],
            "hourly": refreshed_forecast["hourly"],
            "fetched_at": refreshed_forecast["fetched_at"].isoformat(),
            "stale": False,
        }

    # A refresh that saved no new valid records cannot be
    # treated as fresh data.
    if saved_forecast is not None:
        return {
            "city_id": city_id,
            "city_name": city["name"],
            "hourly": saved_forecast["hourly"],
            "fetched_at": saved_forecast["fetched_at"].isoformat(),
            "stale": True,
        }

    raise RuntimeError(
        f"No forecast records are available for '{city_id}'."
    )

# ============================================================
# MAIN CITY REFRESH FUNCTION
# ============================================================

def refresh_city(city_id: str) -> dict[str, Any]:
    """
    Fetch, validate, and save seven days of hourly forecasts
    for a given city.
    """

    print(f"\nFetching forecast for city: {city_id}")

    # Step 1: Retrieve city from database.
    city = get_city_by_id(city_id)

    if city is None:
        raise ValueError(
            f"City with ID '{city_id}' was not found in the database."
        )

    print(f"City: {city['name']}")
    print(f"Timezone: {city['timezone']}")

    # Step 2: Fetch forecast from Open-Meteo.
    hourly = fetch_forecast(city)

    times = hourly.get("time", [])

    if not isinstance(times, list):
        raise ValueError("Invalid forecast time array.")

    print(f"Retrieved hourly forecasts: {len(times)}")

    # Step 3: Validate forecast values.
    fetched_at = datetime.now(timezone.utc)

    rows, warnings, skipped = build_forecast_rows(
        city,
        hourly,
        fetched_at,
    )

    # Step 4: Print warnings for invalid hours.
    if warnings:
        print("\nFORECAST WARNINGS:")

        for warning in warnings:
            print(f"WARNING: {warning}")

    # Step 5: Save valid forecast records.
    saved = save_forecasts(rows)

    print("\nFORECAST DATABASE SUMMARY")
    print("-" * 40)
    print(f"City: {city['name']}")
    print(f"Total hours received: {len(times)}")
    print(f"Valid hours saved/updated: {saved}")
    print(f"Skipped hours: {skipped}")
    print(f"Fetched at: {fetched_at.isoformat()}")
    print("-" * 40)

    return {
        "city_id": city["id"],
        "city_name": city["name"],
        "total_hours": len(times),
        "saved": saved,
        "skipped": skipped,
        "warnings": warnings,
        "fetched_at": fetched_at,
    }


# ============================================================
# COMMAND-LINE EXECUTION
# ============================================================

def main() -> int:
    """Run the forecast database refresh command."""

    parser = argparse.ArgumentParser(
        description="Fetch and save seven days of city forecasts."
    )

    parser.add_argument(
        "city_id",
        help="City ID from the cities database.",
    )

    args = parser.parse_args()

    try:
        refresh_city(args.city_id)
        return 0

    except httpx.HTTPStatusError as error:
        print(
            f"API ERROR: HTTP {error.response.status_code} - {error}"
        )
        return 1

    except httpx.RequestError as error:
        print(f"NETWORK ERROR: {error}")
        return 1

    except Exception as error:
        print(f"ERROR: {error}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
