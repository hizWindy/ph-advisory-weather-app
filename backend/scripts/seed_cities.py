"""
Payong Adlaw Weather App
City Database Seeder

Ticket #49:
Load cities from backend/data/cities.json
into the PostgreSQL cities table.

Running this script multiple times will not
create duplicate city records.
"""

import json
import os
import sys

from pathlib import Path

import psycopg2
from dotenv import load_dotenv



# ============================================
# 1. PROJECT PATHS
# ============================================

# Project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Cities JSON file
CITIES_FILE = PROJECT_ROOT / "backend" / "data" / "cities.json"

# Load environment variables from project root
load_dotenv(PROJECT_ROOT / ".env")


# ============================================
# 2. DATABASE CONNECTION
# ============================================

def get_database_connection():

    database_url = os.getenv("DATABASE_URL")

    # Use DATABASE_URL when available
    if database_url:
        return psycopg2.connect(database_url)

    # Otherwise use individual environment variables
    db_config = {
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
            or "5433"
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

    missing = [
        key for key, value in db_config.items()
        if value is None
    ]

    if missing:
        raise ValueError(
            "Missing database environment variables: "
            + ", ".join(missing)
        )

    return psycopg2.connect(**db_config)


# ============================================
# 3. READ CITIES JSON
# ============================================

def load_cities():

    if not CITIES_FILE.exists():
        raise FileNotFoundError(
            f"Cities file not found: {CITIES_FILE}"
        )

    with CITIES_FILE.open("r", encoding="utf-8") as file:
        data = json.load(file)

    # Support either a direct JSON array or
    # an object containing a "cities" array.
    cities = data.get("cities") if isinstance(data, dict) else data

    if not isinstance(cities, list):
        raise ValueError(
            "cities.json must contain a list of city objects."
        )

    required_fields = [
        "id",
        "name",
        "province",
        "region",
        "postal_code",
        "latitude",
        "longitude",
        "timezone",
    ]

    seen_ids = set()

    for index, city in enumerate(cities):

        if not isinstance(city, dict):
            raise ValueError(
                f"City at index {index} must be an object."
            )

        missing_fields = [
            field for field in required_fields
            if field not in city or city[field] is None
        ]

        if missing_fields:
            raise ValueError(
                f"City at index {index} is missing: "
                + ", ".join(missing_fields)
            )

        city_id = city["id"]

        if not isinstance(city_id, str) or not city_id.strip():
            raise ValueError(
                f"City at index {index} has an invalid ID."
            )

        if city_id in seen_ids:
            raise ValueError(
                f"Duplicate city ID in cities.json: {city_id}"
            )

        seen_ids.add(city_id)

    return cities


# ============================================
# 4. INSERT OR UPDATE CITIES
# ============================================

def seed_cities():

    cities = load_cities()

    if not cities:
        print("No cities found in cities.json.")
        return

    connection = None

    try:
        connection = get_database_connection()

        with connection.cursor() as cursor:

            insert_query = """
                INSERT INTO cities (
                    id,
                    name,
                    province,
                    region,
                    postal_code,
                    latitude,
                    longitude,
                    timezone
                )
                VALUES (
                    %s, %s, %s, %s,
                    %s, %s, %s, %s
                )

                ON CONFLICT (id)
                DO UPDATE SET
                    name = EXCLUDED.name,
                    province = EXCLUDED.province,
                    region = EXCLUDED.region,
                    postal_code = EXCLUDED.postal_code,
                    latitude = EXCLUDED.latitude,
                    longitude = EXCLUDED.longitude,
                    timezone = EXCLUDED.timezone;
            """

            city_records = [
                (
                    city["id"],
                    city["name"],
                    city["province"],
                    city["region"],
                    city.get("postal_code"),
                    city["latitude"],
                    city["longitude"],
                    city["timezone"],
                )
                for city in cities
            ]

            cursor.executemany(
                insert_query,
                city_records
            )

        connection.commit()

        print("----------------------------------")
        print("City seeding completed successfully!")
        print(f"Cities processed: {len(cities)}")
        print("Duplicate city IDs: prevented")
        print("----------------------------------")

    except Exception as error:

        if connection is not None:
            connection.rollback()

        print(f"Error while seeding cities: {error}")
        raise

    finally:

        if connection is not None:
            connection.close()


# ============================================
# 5. MAIN
# ============================================

if __name__ == "__main__":

    try:
        seed_cities()

    except Exception:
        sys.exit(1)
