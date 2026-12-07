# API Contract

The web addresses the frontend calls on the backend. Locally the backend runs at `http://127.0.0.1:8000`, and the interactive docs are at `/docs`.

| Endpoint | What it returns | Status |
|---|---|---|
| `GET /health` | Service status, UTC timestamp and uptime | Built |
| `GET /cities` | All supported cities | Built |
| `GET /cities/{city_id}` | One city, or 404 if the id is unknown | Built |
| `GET /forecast?city={city_id}` | Hourly and daily forecast for a city | Planned (Week 2) |
| `GET /payo?city=...&leave=...&return=...&lang=...` | Advice (payo) for the day or trip | Planned (Week 2) |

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

Planned for Week 2. `GET /forecast?city=manila`

The example is trimmed to 3 hours and 2 days. The real response covers 7 days: 168 hourly entries and 7 daily entries.

```json
{
  "latitude": 14.6042,
  "longitude": 120.9822,
  "generationtime_ms": 0.1234,
  "utc_offset_seconds": 28800,
  "timezone": "Asia/Manila",
  "timezone_abbreviation": "PST",
  "elevation": 10.0,
  "hourly_units": {
    "time": "iso8601",
    "temperature_2m": "°C",
    "relative_humidity_2m": "%",
    "precipitation_probability": "%",
    "weather_code": "WMO code",
    "wind_speed_10m": "km/h"
  },
  "hourly": {
    "time": [
      "2026-11-13T00:00",
      "2026-11-13T01:00",
      "2026-11-13T02:00"
    ],
    "temperature_2m": [28.5, 27.9, 27.4],
    "relative_humidity_2m": [78, 82, 85],
    "precipitation_probability": [10, 15, 20],
    "weather_code": [1, 2, 3],
    "wind_speed_10m": [12.5, 10.1, 9.4]
  },
    "daily_units": {
    "time": "iso8601",
    "temperature_2m_max": "°C",
    "temperature_2m_min": "°C",
    "uv_index_max": "UV Index"
  },
  "daily": {
    "time": [
      "2026-11-13",
      "2026-11-14"
    ],
    "temperature_2m_max": [32.1, 31.5],
    "temperature_2m_min": [25.0, 24.8],
    "uv_index_max": [8.5, 7.9]
  }
}
```

## GET /payo

Planned for Week 2. `GET /payo?city=manila&leave=2026-11-15&return=2026-11-18&lang=fil`

```json
{
  "city": "Manila",
  "travel_window": {
    "leave": "2026-11-15",
    "return": "2026-11-18"
  },
  "language": "fil",
  "summary": "Inaasahan ang maulap na kalangitan na may bahagyang pag-ulan sa ilang araw. Magdala ng payong.",
  "recommendations": [
    "Magdala ng payong o kapote dahil may tsansa ng pag-ulan sa hapon.",
    "Ang temperatura ay aabot sa 32°C, kaya magsuot ng magagaang kasuotan.",
    "Mabuti ang kondisyon para sa paglalakbay sa labas tuwing umaga."
  ],
  "weather_highlights": {
    "max_temperature_avg": 31.8,
    "min_temperature_avg": 25.2,
    "dominant_weather_code": 2,
    "rain_probability_peak": "35%"
  }
}
```
