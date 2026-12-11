
"""Read-only data health report for saved city forecasts."""

import math
from datetime import datetime, timedelta, timezone
from typing import Any

from app.data.forecasts import get_db_connection


# ============================================================
# REPORT CONFIGURATION
# ============================================================

# Reuse the one-hour freshness rule from forecasts.py.
FRESHNESS_THRESHOLD = timedelta(hours=1)

# Broad sanity limits, not strict weather forecasting limits.
MIN_TEMPERATURE_C = -90.0
MAX_TEMPERATURE_C = 65.0

# WMO weather interpretation codes supported by Open-Meteo.
VALID_WEATHER_CODES = {
    0, 1, 2, 3,
    45, 48,
    51, 53, 55, 56, 57,
    61, 63, 65, 66, 67,
    71, 73, 75, 77,
    80, 81, 82,
    85, 86,
    95, 96, 97, 99,
}


# ============================================================
# DATABASE QUERY
# ============================================================

HEALTH_REPORT_SQL = """
    SELECT
        c.id,
        c.name,
        f.forecast_time,
        f.temperature,
        f.feels_like,
        f.rain_chance,
        f.weather_code,
        f.fetched_at
    FROM cities AS c
    LEFT JOIN forecasts AS f
        ON f.city_id = c.id
    ORDER BY c.name, f.forecast_time;
"""


def get_health_rows() -> list[tuple]:
    """Retrieve every city and its saved forecast records."""

    connection = get_db_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute(HEALTH_REPORT_SQL)
            return cursor.fetchall()

    finally:
        connection.close()


# ============================================================
# TIMESTAMP HELPERS
# ============================================================

def to_utc(value: datetime | None) -> datetime | None:
    """Normalize a database timestamp to timezone-aware UTC."""

    if value is None:
        return None

    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


# ============================================================
# FORECAST GAP CHECKS
# ============================================================

def check_gaps(records: list[dict[str, Any]]) -> list[str]:
    """Detect missing or unexpected hourly forecast intervals."""

    timestamps = sorted(
        record["forecast_time"]
        for record in records
        if record["forecast_time"] is not None
    )

    gaps = []

    for previous, current in zip(timestamps, timestamps[1:]):
        interval = current - previous

        if interval == timedelta(hours=1):
            continue

        if interval > timedelta(hours=1):
            seconds = interval.total_seconds()

            if seconds % 3600 == 0:
                missing = int(seconds // 3600) - 1

                gaps.append(
                    f"{missing} missing hour(s) between "
                    f"{previous.isoformat()} and "
                    f"{current.isoformat()}"
                )
            else:
                gaps.append(
                    f"Unexpected interval of {interval} between "
                    f"{previous.isoformat()} and "
                    f"{current.isoformat()}"
                )

        else:
            gaps.append(
                f"Unexpected interval of {interval} between "
                f"{previous.isoformat()} and "
                f"{current.isoformat()}"
            )

    return gaps


# ============================================================
# ODD VALUE CHECKS
# ============================================================

def check_numeric_value(
    value: Any,
    label: str,
    issues: list[str],
    minimum: float | None = None,
    maximum: float | None = None,
) -> None:
    """Check whether a stored numeric value is reasonable."""

    if value is None:
        issues.append(f"{label} is missing.")
        return

    try:
        number = float(value)

    except (TypeError, ValueError, OverflowError):
        issues.append(f"{label} is not numeric: {value!r}")
        return

    if not math.isfinite(number):
        issues.append(f"{label} is not finite: {value!r}")
        return

    if minimum is not None and number < minimum:
        issues.append(f"{label} is below {minimum}: {number}")

    if maximum is not None and number > maximum:
        issues.append(f"{label} is above {maximum}: {number}")


def check_odd_values(
    records: list[dict[str, Any]],
) -> list[str]:
    """Detect suspicious weather values in saved records."""

    issues = []

    for record in records:
        timestamp = record["forecast_time"]
        label = timestamp.isoformat() if timestamp else "Unknown time"

        record_issues = []

        check_numeric_value(
            record["temperature"],
            "Temperature",
            record_issues,
            MIN_TEMPERATURE_C,
            MAX_TEMPERATURE_C,
        )

        check_numeric_value(
            record["feels_like"],
            "Feels-like temperature",
            record_issues,
            MIN_TEMPERATURE_C,
            MAX_TEMPERATURE_C,
        )

        check_numeric_value(
            record["rain_chance"],
            "Rain probability",
            record_issues,
            0,
            100,
        )

        weather_code = record["weather_code"]

        if weather_code is None:
            record_issues.append("Weather code is missing.")

        else:
            try:
                code = int(weather_code)

                if (
                    float(weather_code) != code
                    or code not in VALID_WEATHER_CODES
                ):
                    record_issues.append(
                        f"Unrecognized weather code: {weather_code}"
                    )

            except (TypeError, ValueError, OverflowError):
                record_issues.append(
                    f"Invalid weather code: {weather_code!r}"
                )

        for issue in record_issues:
            issues.append(f"{label}: {issue}")

    return issues


# ============================================================
# CITY HEALTH REPORT
# ============================================================

def build_city_reports(
    rows: list[tuple],
    now: datetime | None = None,
) -> list[dict[str, Any]]:
    """Build a health report for every registered city."""

    current_time = to_utc(now or datetime.now(timezone.utc))

    cities = {}

    for row in rows:
        (
            city_id,
            city_name,
            forecast_time,
            temperature,
            feels_like,
            rain_chance,
            weather_code,
            fetched_at,
        ) = row

        if city_id not in cities:
            cities[city_id] = {
                "city_id": city_id,
                "city_name": city_name,
                "records": [],
            }

        # LEFT JOIN returns None when a city has no forecasts.
        if forecast_time is None:
            continue

        cities[city_id]["records"].append({
            "forecast_time": to_utc(forecast_time),
            "temperature": temperature,
            "feels_like": feels_like,
            "rain_chance": rain_chance,
            "weather_code": weather_code,
            "fetched_at": to_utc(fetched_at),
        })

    reports = []

    for city in cities.values():
        records = city["records"]

        fetched_times = [
            record["fetched_at"]
            for record in records
            if record["fetched_at"] is not None
        ]

        newest_fetched_at = (
            max(fetched_times) if fetched_times else None
        )

        gaps = check_gaps(records)
        odd_values = check_odd_values(records)

        if not records:
            status = "NO DATA"

        elif (
            newest_fetched_at is None
            or current_time - newest_fetched_at >= FRESHNESS_THRESHOLD
        ):
            status = "OLD DATA"

        elif gaps or odd_values:
            status = "CHECK DATA"

        else:
            status = "HEALTHY"

        reports.append({
            "city_id": city["city_id"],
            "city_name": city["city_name"],
            "hours_saved": len(records),
            "newest_fetched_at": newest_fetched_at,
            "gaps": gaps,
            "odd_values": odd_values,
            "status": status,
        })

    return reports


# ============================================================
# REPORT DISPLAY
# ============================================================

def print_report(reports: list[dict[str, Any]]) -> None:
    """Print the data health report in the terminal."""

    print("\n" + "=" * 60)
    print("             WEATHER DATA HEALTH REPORT")
    print("=" * 60)

    for report in reports:
        print(f"\nCity: {report['city_name']}")
        print("-" * 60)

        print(f"Hours saved: {report['hours_saved']}")

        newest = report["newest_fetched_at"]

        print(
            "Newest fetched_at: "
            + (newest.isoformat() if newest else "N/A")
        )

        print(f"Gaps found: {len(report['gaps'])}")

        for gap in report["gaps"]:
            print(f"  - {gap}")

        print(f"Odd values: {len(report['odd_values'])}")

        for issue in report["odd_values"]:
            print(f"  - {issue}")

        print(f"STATUS: {report['status']}")

    healthy = sum(r["status"] == "HEALTHY" for r in reports)
    old = sum(r["status"] == "OLD DATA" for r in reports)
    issues = sum(r["status"] == "CHECK DATA" for r in reports)
    no_data = sum(r["status"] == "NO DATA" for r in reports)

    print("\n" + "=" * 60)
    print("SUMMARY")
    print("=" * 60)
    print(f"Total cities checked: {len(reports)}")
    print(f"Healthy cities:       {healthy}")
    print(f"Cities with old data: {old}")
    print(f"Cities with issues:   {issues}")
    print(f"Cities without data:  {no_data}")
    print("=" * 60)


# ============================================================
# COMMAND-LINE EXECUTION
# ============================================================

def generate_report() -> list[dict[str, Any]]:
    """Retrieve database records and generate the city health report."""

    rows = get_health_rows()
    reports = build_city_reports(rows)

    print_report(reports)

    return reports


def main() -> int:
    """Run the data health report command."""

    try:
        generate_report()
        return 0

    except Exception as error:
        print(f"ERROR: Unable to generate data health report: {error}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
