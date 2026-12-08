# API Contract

The web addresses the frontend calls on the backend. Locally the backend runs at `http://127.0.0.1:8000`, and the interactive docs are at `/docs`.

| Endpoint | What it returns | Status |
|---|---|---|
| `GET /health` | Service status, UTC timestamp and uptime | Built |
| `GET /cities` | All supported cities | Built |
| `GET /cities/{city_id}` | One city, or 404 if the id is unknown | Built |
| `GET /forecast?city={city_id}` | Hourly and daily forecast for a city | Planned (Week 2) |
+| `GET /payo?city=...&leave=...&return=...&lang=...` | Advice (payo) for the day or trip | Built |

## GET /health

```json
{
  "status": "healthy",
  "timestamp": "2026-11-13T22:26:00Z",
  "uptime": 3600
}
```

## GET /cities

Returns every city in `backend/data/cities.json` (20 cities). City ids are lowercase with dashes, such as `quezon-city`. The example is trimmed to three cities.

```json
{
  "cities": [
    {
      "id": "manila",
      "name": "Manila",
      "province": "NCR",
      "region": "National Capital Region",
      "postal_code": "1000",
      "latitude": 14.5995,
      "longitude": 120.9842,
      "timezone": "Asia/Manila"
    },
    {
      "id": "cebu-city",
      "name": "Cebu City",
      "province": "Cebu",
      "region": "Central Visayas",
      "postal_code": "6000",
      "latitude": 10.3157,
      "longitude": 123.8854,
      "timezone": "Asia/Manila"
    },
    {
      "id": "davao-city",
      "name": "Davao City",
      "province": "Davao del Sur",
      "region": "Davao Region",
      "postal_code": "8000",
      "latitude": 7.1907,
      "longitude": 125.4553,
      "timezone": "Asia/Manila"
    }
  ]
}
```

## GET /cities/{city_id}

`GET /cities/davao-city`

```json
{
  "id": "davao-city",
  "name": "Davao City",
  "province": "Davao del Sur",
  "region": "Davao Region",
  "postal_code": "8000",
  "latitude": 7.1907,
  "longitude": 125.4553,
  "timezone": "Asia/Manila"
}
```

An unknown id returns HTTP 404:

```json
{
  "detail": "City with id or name 'xyz' was not found."
}
```

## GET /forecast

`GET /forecast?city=manila`

Returns a 7-day summarized forecast for the requested city,
plus a `stale` flag indicating whether the forecast data is stale.

### Response Fields

- `city`: Canonical city ID.
- `stale`: Whether forecast data is stale.
- `days`: List of up to 7 daily forecast summaries.

Each day contains:

- `date`: Forecast date (YYYY-MM-DD).
- `high`: Highest temperature for the day (°C).
- `low`: Lowest temperature for the day (°C).
- `max_rain_chance`: Maximum hourly rain probability (%).
- `rainy_hours`: Hours with precipitation probability >= 60%.
- `heat_level`: Daytime peak heat classification:
  `OK`, `Mag-ingat`, `Delikado`, or `null`.

Rainy hour entries contain:

- `time`: Forecast timestamp in local city time.
- `precipitation_probability`: Rain probability (%).

Heat level uses the peak feels-like temperature
between 08:00 and 17:00.

The actual response contains up to seven daily entries.

### Example Response

```json
{
  "city": "manila",
  "stale": false,
  "days": [
    {
      "date": "2026-12-08",
      "high": 33.8,
      "low": 26.0,
      "max_rain_chance": 75,
      "rainy_hours": [
        {
          "time": "2026-12-08T14:00",
          "precipitation_probability": 75
        }
      ],
      "heat_level": "Mag-ingat"
    }
  ]
}
```

## GET /payo

`GET /payo?city=manila&lang=fil&leave=07:00&return=18:00`

Returns a short payo together with the facts used to generate it.

- `city` is required. Accepts a city id (for example `manila`) or city name.
- `lang` accepts `fil`/`taglish` for Taglish or `en`/`english` for English. It defaults to Taglish.
- `leave` and `return` are optional `HH:mm` times. ISO 8601 values are also accepted.
- `source` is `ai` when the configured OpenRouter model succeeds, and `backup` when no key or internet/API/model service is available.
- The endpoint never exposes an AI or weather-network error page. Weather and AI failures fall back to the backup payo.

```json
{
  "text": "Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim.",
  "source": "backup",
  "facts": {
    "city": "Manila",
    "date": "2026-12-08",
    "language": "taglish",
    "rain_chance_by_hour": [],
    "leave_time": "07:00",
    "rain_chance_at_leave_percent": null,
    "return_time": "18:00",
    "rain_chance_at_return_percent": null,
    "heat_level": "OK"
  }
}
```
