# Weather App – Test Plan v1

## 1. Setup Instructions

1. Start the Weather App and make sure the API is reachable.
2. Call `GET /health` and confirm that `status` is `healthy`. Check that `timestamp` and `uptime` are returned.
3. Call `GET /cities` and confirm that the response contains a `cities` list.
4. Use a valid city's `id` (for example, `manila`, `cebu-city`, or `davao-city`) as the `city` value in the forecast request.
5. Call `GET /forecast?city=manila` and verify that the response contains:
   - `city`
   - `stale`
   - `days[]`
   - `days[].date`
   - `days[].high`
   - `days[].low`
   - `days[].max_rain_chance`
   - `days[].rainy_hours`
   - `days[].heat_level`

   Confirm that the endpoint returns seven forecast days in chronological order.
Use the agreed API contract in [api.md](api.md) as the source of truth for field names. Forecast numbers must come from the API/application code; AI may explain the numbers but must not invent or change them.

## 2. Feature Testing

### Feature 1: 7-Day Forecast

1. Select a city from `GET /cities` using its `id`.
   Confirm that the requested city matches its
   corresponding `name` and `province`/`region`.

2. Check that `days` contains seven forecast dates
   in chronological order. Verify that each date
   uses the `YYYY-MM-DD` format.

3. For each date, check that `days[].high`
   and `days[].low` contain the correct daily
   maximum and minimum temperatures in Celsius.

4. Check that `days[].max_rain_chance` matches
   the highest hourly precipitation probability
   for that day. Verify that `days[].rainy_hours`
   contains only hours with precipitation
   probability greater than or equal to 60%.

5. Check that the `stale` field is returned as
   a Boolean value. Verify that its value correctly
   represents the freshness of the forecast data.

### Feature 2: Payo for Today

1. Check that Payo receives the selected `city` and requested `lang` values. Verify that `facts.city` identifies the selected city and `facts.language` matches the expected normalized language.

2. Check that Payo displays the response's `text` in the requested language.

3. Check that Payo's advice is based on the returned `facts` and does not contain unsupported weather information or invented recommendations.

4. When travel times are provided, check that displayed rain probabilities match `facts.rain_chance_at_leave_percent` and `facts.rain_chance_at_return_percent`.

5. Check that rain warnings match the corresponding `facts.is_rainy_at_leave` and `facts.is_rainy_at_return` values. A rain chance of 60% or higher is considered rainy. Missing probabilities should remain unknown.

### Feature 3: Alis-Uwi Rain Planner

1. Check that the planner sends the selected `city`, `leave`, `return`, and `lang` values to `GET /payo`.

2. Check that `facts.leave_time` and `facts.return_time` represent the selected travel times in `HH:mm` format, using Asia/Manila time.

3. Check that `facts.language` matches the expected normalized language (`fil`/`taglish` → `taglish`, `en`/`english` → `english`).

4. Check that the planner uses `facts.rain_chance_at_leave_percent` and `facts.rain_chance_at_return_percent` to explain rain conditions during the selected travel times.

5. Check that rain advice matches the returned rain probabilities and rainy flags. The planner must not invent rain probabilities or display unsupported warnings.

### Feature 4: Heat Check

1. Check that the selected date's high and low
   temperatures match `days[].high` and `days[].low`.

2. Check that `days[].heat_level` matches the
   agreed heat classification rules using the
   peak feels-like temperature between 08:00
   and 17:00.

3. Check that temperature values use Celsius (°C)
   and that heat classifications use only:
   `OK`, `Mag-ingat`, `Delikado`, or `null`.

4. Check that heat advice or warnings are shown
   only when the agreed app rules and thresholds
   are met by the source weather data.

5. Check that missing temperature or feels-like
   data does not cause the app to display invented
   values or an unsupported heat warning.

## 3. Contract Fields Referenced by These Checks

1. `GET /health`: `status`, `timestamp`, `uptime`

2. `GET /cities`: `cities`, and each city object's `id`, `name`, `province`, `region`, `postal_code`, `latitude`, `longitude`, `timezone`

3. `GET /forecast`:
   - `city`
   - `stale`
   - `days[].date`
   - `days[].high`
   - `days[].low`
   - `days[].max_rain_chance`
   - `days[].rainy_hours[].time`
   - `days[].rainy_hours[].precipitation_probability`
   - `days[].heat_level`

4. `GET /payo` request parameters:
   - `city` (required)
   - `leave` (optional)
   - `return` (optional)
   - `lang` (optional, defaults to Taglish)

5. `GET /payo` response:
   - `text`
   - `source`
   - `facts.city`
   - `facts.date`
   - `facts.language`
   - `facts.rain_chance_by_hour`
   - `facts.leave_time`
   - `facts.rain_chance_at_leave_percent`
   - `facts.is_rainy_at_leave`
   - `facts.return_time`
   - `facts.rain_chance_at_return_percent`
   - `facts.is_rainy_at_return`
   - `facts.heat_level`

## 4. Notes / Items to Confirm with the Team

- Use [api.md](api.md) as the source of truth for API field names and response formats.
- The `/payo` endpoint accepts `HH:mm` times or ISO 8601 date-times. Date-only inputs are rejected.
- The `/payo` response does not expose separate resolved travel dates. Test the returned travel times and corresponding rain information instead.
- The `source` field can return `ai` or `backup`, depending on the availability of the OpenRouter service.
- A rain probability of 60% or higher is considered rainy. A missing probability should return `null`.
- Follow [rules.md](rules.md) for the agreed rain and heat thresholds.

## 5. Postman Collection (Import & Run)

Collection file: `docs/postman/ph-weather-advisory.postman_collection.json`

How to import into Postman:
1. Open the Postman desktop or web app.
2. Click **Import** in the top-left corner of your workspace.
3. Choose **files** (or drag and drop) `docs/postman/ph-weather-advisory.postman_collection.json`.
4. Confirm that **PH Weather Advisory API** appears under **Collections**.

Configure variables:
- `baseUrl` defaults to `http://127.0.0.1:8000` (matching the local FastAPI backend).
- `cityId` defaults to `manila` and `unknownCityId` defaults to `unknown-city-404`.
- To point to a different server, edit the collection **Variables** tab or override `baseUrl` in a Postman Environment.

How to run and view passing/failing checks:
1. Start the backend server locally (`cd backend` and run `uvicorn app.main:app --reload`).
2. Open **PH Weather Advisory API** in Postman, click **Run**, ensure all requests are checked, and click **Run PH Weather Advisory API** (or send each request individually and check the **Test Results** tab).
3. Review the runner summary to see which assertions pass and which fail for `GET /health`, `GET /cities`, `GET /cities/{id}`, `GET /cities/{id} (Unknown City - 404)`, `GET /forecast`, and `GET /payo`.
4. Optional CLI run (if Newman is installed): `newman run docs/postman/ph-weather-advisory.postman_collection.json`.

## 6. Review Checklist

- All four v1 features and the setup steps are covered.
- Each feature owner has read their section.
- Checks use the exact field names from the API contract.
- The team has confirmed the rain and heat thresholds.
- Khair and Fredelina have reviewed the test plan.