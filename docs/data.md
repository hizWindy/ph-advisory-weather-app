# Open-Meteo Weather Data Documentation

## 1. API Overview

This project uses the **Open-Meteo Forecast API** to retrieve weather forecast information for three cities in the Philippines: Manila, Cebu, and Davao.

The API provides hourly and daily weather information in JSON format. The TypeScript implementation uses the `openmeteo` package and its `fetchWeatherApi()` function to retrieve and process the forecast data.

| Item | Details |
|---|---|
| API Provider | Open-Meteo |
| API Name | Forecast API |
| API Endpoint | `https://api.open-meteo.com/v1/forecast` |
| HTTP Method | GET |
| Response Format | JSON |
| Timezone | Asia/Manila (UTC+8) |
| Forecast Duration | 7 days |
| TypeScript Package | `openmeteo` |

## 2. API Request Parameters

The API request uses the following parameters:

| Parameter | Description |
|---|---|
| `latitude` | Latitude coordinate of the selected city |
| `longitude` | Longitude coordinate of the selected city |
| `hourly` | List of weather variables requested for hourly forecasts |
| `daily` | List of weather variables requested for daily forecasts |
| `timezone` | Sets the forecast time to the Asia/Manila timezone |
| `forecast_days` | Sets the forecast duration to 7 days |

### API Endpoint and URL Format

The base API endpoint is:

```text
https://api.open-meteo.com/v1/forecast
```

The request URL follows this format:

```text
https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&hourly={hourly_variables}&daily={daily_variables}&timezone=Asia%2FManila&forecast_days=7
```

The latitude and longitude values change depending on the selected city. The hourly and daily variables are passed through the TypeScript `params` object.

### Forecast Locations

The following coordinates are used for the city requests:

| City | Latitude | Longitude |
|---|---:|---:|
| Manila | 14.6042 | 120.9822 |
| Cebu | 10.3167 | 123.8907 |
| Davao | 7.0731 | 125.6128 |

**Note:** These match the `latitude` and `longitude` in `manila.ts`, `cebu.ts` and `davao.ts` in `backend/src/services/open-meteo/`. The city list in `backend/data/cities.json` uses its own coordinates for each city.

## 3. Hourly Weather Variables

The hourly forecast provides weather information for each hour of the forecast period.

| Field | Description | Unit |
|---|---|---|
| `time` | Date and time of the hourly forecast | ISO 8601 |
| `temperature_2m` | Air temperature measured at 2 meters above ground | °C |
| `apparent_temperature` | Feels-like temperature experienced by people | °C |
| `precipitation_probability` | Probability of precipitation during the preceding hour | % |
| `weather_code` | Numeric code representing the weather condition | WMO code |
| `relative_humidity_2m` | Relative humidity measured at 2 meters above ground | % |
| `dew_point_2m` | Dew point temperature measured at 2 meters | °C |
| `showers` | Amount of convective showers during the preceding hour | mm |
| `pressure_msl` | Atmospheric pressure adjusted to mean sea level | hPa |
| `soil_temperature_54cm` | Soil temperature at 54 cm depth | °C |
| `soil_temperature_18cm` | Soil temperature at 18 cm depth | °C |
| `soil_temperature_6cm` | Soil temperature at 6 cm depth | °C |
| `soil_temperature_0cm` | Temperature at the soil or surface level | °C |
| `soil_moisture_0_to_1cm` | Soil water content at 0–1 cm depth | m³/m³ |
| `soil_moisture_1_to_3cm` | Soil water content at 1–3 cm depth | m³/m³ |
| `soil_moisture_3_to_9cm` | Soil water content at 3–9 cm depth | m³/m³ |
| `soil_moisture_9_to_27cm` | Soil water content at 9–27 cm depth | m³/m³ |
| `soil_moisture_27_to_81cm` | Soil water content at 27–81 cm depth | m³/m³ |
| `wind_gusts_10m` | Maximum wind gust speed at 10 meters | km/h |
| `wind_speed_10m` | Wind speed measured at 10 meters | km/h |
| `precipitation` | Total precipitation, including rain, showers, and snow | mm |
| `rain` | Amount of rainfall during the preceding hour | mm |
| `visibility` | Estimated horizontal viewing distance | m |
| `cloud_cover_low` | Percentage of the sky covered by low-level clouds | % |
| `wind_direction_10m` | Wind direction measured at 10 meters | ° |
| `cloud_cover` | Percentage of the sky covered by clouds | % |
| `evapotranspiration` | Estimated water loss through evaporation and plant transpiration | mm |
| `et0_fao_evapotranspiration` | Reference evapotranspiration based on the FAO method | mm |
| `vapour_pressure_deficit` | Difference between the amount of moisture the air can hold and the amount it contains | kPa |
| `surface_pressure` | Atmospheric pressure measured at the surface | hPa |

## 4. Daily Weather Variables

The daily forecast provides summarized weather information for each forecast date.

| Field | Description | Unit |
|---|---|---|
| `time` | Date of the daily forecast | ISO 8601 |
| `temperature_2m_max` | Maximum air temperature for the day at 2 meters | °C |
| `temperature_2m_min` | Minimum air temperature for the day at 2 meters | °C |
| `uv_index_max` | Maximum ultraviolet index for the day | UV Index |
| `uv_index_clear_sky_max` | Maximum ultraviolet index assuming clear-sky conditions | UV Index |

## 5. Timezone and Forecast Duration

All city forecasts should use the Philippine timezone:

```text
Asia/Manila
```

The forecast period is set to 7 days.

The following parameters should be included in each TypeScript `params` object:

```typescript
timezone: "Asia/Manila",
forecast_days: 7,
```

Using the Philippine timezone ensures that the hourly forecast timestamps correspond to local Philippine time.

## 6. Saved Sample Forecast Files

The retrieved forecast responses are stored in the following directory:

```text
backend/
└── data/
    └── samples/
        ├── manila.json
        ├── cebu.json
        └── davao.json
```

Each sample file contains:

- Location metadata, including latitude, longitude, and elevation.
- Hourly weather forecast data.
- Daily weather forecast data.
- Units for the requested hourly and daily variables.
- Forecast timestamps.

Each 7-day sample is expected to contain 168 hourly entries and 7 daily entries.

## 7. Understanding Weather Codes

The `weather_code` field follows the World Meteorological Organization (WMO) weather interpretation codes.

These numeric codes represent different weather conditions, including:

- Clear sky
- Mainly clear
- Partly cloudy
- Overcast
- Fog
- Drizzle
- Rain
- Snowfall
- Rain showers
- Snow showers
- Thunderstorms

The application can use these codes to identify weather conditions and display the corresponding descriptions and weather icons.

## 8. Important Notes

- Temperature values are measured in degrees Celsius.
- Precipitation probability is represented as a percentage.
- Wind speed and wind gust values are measured in kilometers per hour.
- Precipitation, rain, and showers are measured in millimeters.
- Visibility is measured in meters.
- Soil moisture is represented as a volumetric ratio in m³/m³.
- Weather codes follow WMO interpretation codes.
- Weather forecasts may change whenever the API is requested again.
- The saved JSON files serve as sample forecast responses for local development and testing.
- The API response latitude and longitude may differ slightly from the requested coordinates because the response identifies the weather grid location used.

## 9. PostgreSQL Database Plan

### Overview

The Philippine Advisory Weather Application uses PostgreSQL to store city information and weather forecasts.

The database contains two main tables:

1. cities
2. forecasts

### Database Relationship

One city can have multiple forecast records.

cities (1) ---- (many) forecasts

The forecasts.city_id column references cities.id.

### Table 1: cities

Stores information about Philippine cities.

| Column | Data Type | Constraints |
|---|---|---|
| id | VARCHAR(50) | PRIMARY KEY, NOT NULL |
| name | VARCHAR(100) | NOT NULL |
| province | VARCHAR(100) | NOT NULL |
| region | VARCHAR(100) | NOT NULL |
| postal_code | VARCHAR(10) | NOT NULL |
| latitude | NUMERIC(9,6) | NOT NULL |
| longitude | NUMERIC(9,6) | NOT NULL |
| timezone | VARCHAR(50) | NOT NULL |

### Table 2: forecasts

Stores weather forecast records for each city.

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | PRIMARY KEY, GENERATED BY DEFAULT AS IDENTITY |
| city_id | VARCHAR(50) | FOREIGN KEY, NOT NULL |
| forecast_time | TIMESTAMPTZ | NOT NULL |
| temperature | NUMERIC(5,2) | NOT NULL |
| feels_like | NUMERIC(5,2) | NOT NULL |
| rain_chance | SMALLINT | NOT NULL, CHECK (0-100) |
| weather_code | SMALLINT | NOT NULL |
| fetched_at | TIMESTAMPTZ | NOT NULL, DEFAULT CURRENT_TIMESTAMP |

### Relationships and Constraints

- cities.id is the primary key of the cities table.
- forecasts.id is the primary key of the forecasts table.
- forecasts.city_id references cities.id.
- One city can have multiple forecast records.
- rain_chance must be between 0 and 100.
- fetched_at automatically records when the forecast is inserted.

### Notes

- City IDs are stored as VARCHAR(50).
- Temperature values use NUMERIC(5,2).
- Forecast timestamps use TIMESTAMPTZ.
- Database credentials and passwords must not be committed to the repository.

## 10. References

Open-Meteo Forecast API Documentation:

https://open-meteo.com/en/docs

WMO Weather Interpretation Codes:

https://open-meteo.com/en/docs#weathervariables


## Local PostgreSQL Setup Using Docker Compose

### Prerequisites

Before starting, make sure you have:

- Docker Desktop installed and running.
- Docker Compose available.
- The project cloned locally.
- pgAdmin 4 installed (if you want to manage the database through a graphical interface).

### 1. Configure Environment Variables

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Open `.env` and update the database credentials for your local environment.

The required environment variables are:

- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`

Do not commit the local `.env` file to GitHub.

**Note:** PostgreSQL uses these environment variables when initializing a new database. If the Docker volume already exists, changing the values in `.env` will not automatically update the existing database credentials.

### 2. Start PostgreSQL

From the repository root, run:

```bash
docker compose up -d
```

This starts the PostgreSQL 16 container in detached mode.

### 3. Verify the Database

Check the container status:

```bash
docker compose ps
```

Wait until the PostgreSQL container reports `Up (healthy)`.

Check the PostgreSQL logs:

```bash
docker compose logs db
```

Verify that PostgreSQL is accepting connections:

```bash
docker compose exec db sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

A successful connection check should return a message indicating that PostgreSQL is accepting connections.

### 4. Connect Using pgAdmin

Open pgAdmin and register a new server.

**General tab:**

- Name: PH Advisory Weather Local

**Connection tab:**

- Host name/address: `127.0.0.1`
- Port: `5433`
- Maintenance database: Value of `POSTGRES_DB` in `.env`
- Username: Value of `POSTGRES_USER` in `.env`
- Password: Value of `POSTGRES_PASSWORD` in `.env`

Enable Save password if desired, then click Save.

**Note:** The host port is `5433` because Docker maps host port `5433` to PostgreSQL's internal container port `5432`.

You should now be able to connect to the PostgreSQL database through pgAdmin.

### 5. Verify Database Persistence

The PostgreSQL database uses a named Docker volume to preserve data when the container is stopped or removed.

To verify persistence:

1. Create a test table and insert a sample record using pgAdmin.
2. Stop the PostgreSQL container:

```bash
docker compose down
```

3. Start PostgreSQL again:

```bash
docker compose up -d
```

4. Reconnect to the database through pgAdmin.
5. Query the test table to verify that the previously inserted record still exists.

The data should remain available after restarting the container.

### 6. Stop PostgreSQL

To stop the PostgreSQL container:

```bash
docker compose down
```

The named volume preserves the database data when the container is removed.

To remove the database volume and its stored data:

```bash
docker compose down -v
```

**Warning:** Only use the second command when you intentionally want to delete the local database data. This operation permanently removes the data stored in the Docker volume.


## Refreshing Forecasts for All Cities

The application supports refreshing weather forecasts for all registered cities using a single Python command.

### Manual Execution

Run the following command from the `backend` directory:

```bash
python -m app.data.refresh_all
```

### What the Command Does

- Retrieves all registered cities from the PostgreSQL database.
- Refreshes each city's forecast sequentially.
- Pauses one second between city refreshes.
- Reports updated, skipped, and failed cities.
- Continues processing even when an individual city fails.
- Prints a final summary after processing all cities.

### Optional: Hourly Automatic Scheduling

The refresh command can optionally be scheduled to run every hour using Windows Task Scheduler. Automatic scheduling is not required; the command can also be executed manually.

#### Windows Task Scheduler Setup

1. Open **Windows Task Scheduler**.
2. Select **Create Task**.
3. Under the Triggers tab, click **New**.
4. Set the task to repeat every **1 hour**.
5. Under the Actions tab, click **New**.
6. Select **Start a program**.
7. Configure the following:

   - **Program/script:** Your Python interpreter path.
   - **Add arguments:** `-m app.data.refresh_all`
   - **Start in:** Absolute path to your project's `backend` directory.

8. Click **OK** to save the action.
9. Save the task.

Make sure the scheduled task has access to the required environment variables, database connection, and API configuration.

**Note:** Hourly scheduling is optional. The refresh command must also work when executed manually without Windows Task Scheduler or Cron.

## Forecast Data Health Report

The application provides a data health report to inspect the quality and freshness of saved weather forecast records for all registered cities.

### Running the Report

Run the following command from the `backend` directory:

```bash
python -m app.data.report
```

### What the Report Checks

The report retrieves registered cities and their saved forecast records from PostgreSQL.

It provides the following information for every city:

| Check | Description |
|---|---|
| Hours saved | Total number of forecast records currently saved for the city |
| Newest `fetched_at` | Most recent timestamp indicating when forecast data was retrieved |
| Missing forecast hours | Detects missing or unexpected hourly intervals between saved forecast timestamps |
| Odd values | Identifies suspicious temperature, feels-like temperature, precipitation probability, and weather code values |
| Data freshness | Identifies whether the latest forecast retrieval is outdated |

### Data Freshness Rule

The report uses the existing one-hour forecast freshness threshold.

- **HEALTHY** – Forecast data is less than one hour old, with no detected gaps or suspicious values.
- **OLD DATA** – The newest `fetched_at` is at least one hour old or is unavailable.
- **CHECK DATA** – The forecast data is recent, but missing hourly intervals or suspicious values were detected.
- **NO DATA** – No forecast records are available for the registered city.

### Forecast Validation

The report checks the following conditions:

- Temperature and feels-like temperature are within the configured sanity range of -90°C to 65°C.
- Rain probability is between 0 and 100.
- Weather codes belong to the supported WMO weather interpretation codes.
- Forecast timestamps have consecutive hourly intervals.

### Report Summary

After checking all registered cities, the terminal displays a summary containing:

- Total cities checked.
- Number of healthy cities.
- Number of cities with old data.
- Number of cities with data issues.
- Number of cities without forecast records.

### Important Notes

- The report is read-only and does not modify existing forecast records.
- All saved forecast records are counted, including records from previous fetch batches.
- The newest `fetched_at` is used to determine data freshness.
- Missing intervals are checked between available forecast timestamps.
- The report does not automatically refresh outdated forecasts.
- The existing forecast refresh command can be executed separately when updated forecast data is needed.

### Testing

Run the report unit tests:

```bash
python -m pytest tests/test_report.py -v
```

Run the complete backend test suite:

```bash
python -m pytest
```
