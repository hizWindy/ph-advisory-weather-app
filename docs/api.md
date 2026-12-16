# API Contract

The web addresses the frontend calls on the backend. Locally the backend runs at `http://127.0.0.1:8000`, and the interactive docs are at `/docs`.

| Endpoint | What it returns | Status |
|---|---|---|
| `GET /health` | Service status, UTC timestamp and uptime | Built |
| `GET /cities` | All supported cities | Built |
| `GET /cities/{city_id}` | One city, or 404 if the id is unknown | Built |
| `GET /forecast?city={city_id}` | 7-day forecast summary (`high`, `low`, `max_rain_chance`, `rainy_hours`, `heat_level`) and `stale` flag | Built |
| `GET /payo?city=...&leave=...&return=...&lang=...` | Advice (payo) for the day or trip | Built |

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
- `stale`: `true` if cached forecast data is being served because Open-Meteo is unavailable, or if the cached data is old; `false` otherwise.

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

If Open-Meteo is unavailable, the endpoint returns the latest saved forecast with `stale: true`. If there is no saved forecast, it returns HTTP 503. Invalid or blank city input returns HTTP 422.

## GET /payo

`GET /payo?city=manila&lang=fil&leave=07:00&return=18:00`

Returns a short payo together with the facts used to generate it.

- `city` is required. Accepts a city id (for example `manila`) or city name.
- `lang` accepts `fil`/`taglish` for Taglish or `en`/`english` for English. It defaults to Taglish.
- `leave` and `return` are optional valid `HH:mm` times or ISO 8601 date-times. Date-only inputs are rejected with HTTP 422.
- When a travel time is supplied, `facts` includes its rain chance and rainy flag. The flag is `true` at 60% or higher, `false` below 60%, and `null` when the chance is unavailable.
- Invalid time/date values return HTTP 422.
- `source` is `ai` when the configured OpenRouter model succeeds, and `backup` when no key or internet/API/model service is available.
- The endpoint never exposes an AI or weather-network error page. Weather and AI failures fall back to the backup payo.
- Dates and offsets are resolved in Asia/Manila. Time-only trips default to today; a return earlier than departure is inferred as the following day if the return date is omitted. If only the return has an explicit date, infer an earlier departure day when needed. Two explicitly dated travel times in reverse order return HTTP 422.
- Travel rain uses the containing hourly forecast bucket (07:30 uses 07:00); a missing or invalid probability yields `null`, not another hour’s forecast.
- `facts.date`, hourly rain and heat describe the departure day, or the return day if departure is omitted. Each travel probability uses its own resolved date. The v1 facts contract does not expose separate travel dates; this is not a complete multi-day advisory.
- `/payo` reuses generated advice for up to one hour in the current server process when city, forecast date, Manila request hour, language, travel times, resolved travel dates and all forecast facts match. Changed facts or a new hour cause a fresh generation. The response shape and original `source` stay unchanged; forecast retrieval still runs.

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
    "is_rainy_at_leave": null,
    "return_time": "18:00",
    "rain_chance_at_return_percent": null,
    "is_rainy_at_return": null,
    "heat_level": "OK"
  }
}
```
