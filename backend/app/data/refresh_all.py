
"""Refresh forecasts for all registered cities sequentially."""

import time
from typing import Any

from app.data.forecasts import get_all_cities, refresh_city


# Pause between city refresh requests.
PAUSE_SECONDS = 1


def print_summary(results: dict[str, Any]) -> None:
    """Print the final summary of all city refresh results."""

    print("\n" + "=" * 45)
    print("          ALL CITIES REFRESH SUMMARY")
    print("=" * 45)

    print(f"Total cities : {results['total']}")
    print(f"Updated      : {len(results['updated'])}")
    print(f"Skipped      : {len(results['skipped'])}")
    print(f"Failed       : {len(results['failed'])}")

    if results["skipped"]:
        print("\nSKIPPED CITIES:")

        for city in results["skipped"]:
            print(f"- {city['city_name']}: {city['reason']}")

    if results["failed"]:
        print("\nFAILED CITIES:")

        for city in results["failed"]:
            print(f"- {city['city_name']}: {city['error']}")

    print("\nRefresh process completed.")
    print("=" * 45)


def refresh_all() -> dict[str, Any]:
    """Refresh every registered city without stopping on individual failures."""

    results = {
        "total": 0,
        "updated": [],
        "skipped": [],
        "failed": [],
    }

    # Retrieve all registered cities.
    try:
        cities = get_all_cities()

    except Exception as error:
        print(f"ERROR: Unable to retrieve cities: {error}")
        results["failed"].append({
            "city_name": "City list",
            "error": str(error),
        })

        print_summary(results)
        return results

    results["total"] = len(cities)

    if not cities:
        print("No registered cities found.")
        print_summary(results)
        return results

    print(f"Starting refresh for {len(cities)} cities...")

    # Refresh each city sequentially.
    for index, city in enumerate(cities):

        city_id = (
            city.get("id")
            if isinstance(city, dict)
            else None
        )

        city_name = (
            city.get("name", city_id or "Unknown city")
            if isinstance(city, dict)
            else "Unknown city"
        )

        print(f"\nProcessing {index + 1}/{len(cities)}: {city_name}")

        try:
            if not city_id:
                raise ValueError("City is missing its ID.")

            refresh_result = refresh_city(city_id)

            saved = refresh_result["saved"]

            if saved > 0:
                results["updated"].append({
                    "city_id": city_id,
                    "city_name": city_name,
                    "saved": saved,
                })

                print(f"[UPDATED] {city_name} - {saved} records saved.")

            else:
                results["skipped"].append({
                    "city_id": city_id,
                    "city_name": city_name,
                    "reason": "No valid forecast records were saved.",
                })

                print(f"[SKIPPED] {city_name} - No records saved.")

        except Exception as error:
            results["failed"].append({
                "city_id": city_id,
                "city_name": city_name,
                "error": str(error),
            })

            print(f"[FAILED] {city_name} - {error}")

        # Pause between cities, but not after the last city.
        if index < len(cities) - 1:
            time.sleep(PAUSE_SECONDS)

    print_summary(results)

    return results


def main() -> int:
    """Execute the all-city forecast refresh command."""

    results = refresh_all()

    return 1 if results["failed"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
