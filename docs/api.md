# API Contract

The web addresses the frontend calls on the backend. Locally the backend runs at `http://127.0.0.1:8000`, and the interactive docs are at `/docs`.

| Endpoint | What it returns | Status |
|---|---|---|
| `GET /health` | Service status, UTC timestamp and uptime | Built |
| `GET /cities` | All supported cities | Built |
| `GET /cities/{city_id}` | One city, or 404 if the id is unknown | Built |
| `GET /forecast?city={city_id}` | 7-day forecast summary (`high`, `low`, `max_rain_chance`, `rainy_hours`, `heat_level`) and `stale` flag | Built |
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

`GET /forecast?city=manila`

Returns a 7-day forecast summary for the requested city (`id` or `name` from `cities.json`), plus a `stale` flag indicating whether the forecast data is stale.

- `high` / `low`: Daily maximum and minimum air temperatures (`°C`).
- `max_rain_chance`: Peak hourly `precipitation_probability` (`%`) for the day.
- `rainy_hours`: Hourly entries for that date where `precipitation_probability >= 60%`.
- `heat_level`: Daytime (08:00–17:00) peak feels-like temperature classification (`OK`, `Mag-ingat`, or `Delikado`), or `null` if unavailable.
- `stale`: `true` if the cached forecast is stale, `false` otherwise.

The example below is trimmed to 2 days; the real response returns up to 7 daily entries.

```json
{
  "city": "manila",
  "stale": false,
  "days": [
    {
      "date": "2026-12-02",
      "high": 31.1,
      "low": 24.1,
      "max_rain_chance": 75,
      "rainy_hours": [
        {
          "time": "2026-12-02T14:00",
          "precipitation_probability": 75
        }
      ],
      "heat_level": "Mag-ingat"
    },
    {
      "date": "2026-12-03",
      "high": 31.1,
      "low": 23.4,
      "max_rain_chance": 35,
      "rainy_hours": [],
      "heat_level": "OK"
    }
  ]
}
```

An unknown city returns HTTP 404:

```json
{
  "detail": "City with id or name 'xyz' was not found."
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
