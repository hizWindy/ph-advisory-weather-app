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

1. Check that Payo receives the selected `city` and requested `lang` value and that the response's `city` and `language` match the request.
2. Check that Payo displays the response's `summary` in the requested language (for example, `fil` for Filipino/Taglish as supported by the app, or the agreed English language code).
3. Check that Payo displays advice from `recommendations` and does not create recommendations unrelated to the returned weather information.
4. Check that Payo's displayed weather highlights match `weather_highlights.max_temperature_avg`, `weather_highlights.min_temperature_avg`, `weather_highlights.dominant_weather_code`, and `weather_highlights.rain_probability_peak`.
5. Check that Payo's rain warning is consistent with `weather_highlights.rain_probability_peak`. Verify that Payo only describes rain as likely or high when the agreed team threshold is met. Payo must not invent or alter forecast numbers.

### Feature 3: Alis-Uwi Rain Planner

1. Check that the planner sends the selected `city`, `leave`, `return`, and `lang` values to `GET /payo` as shown in the API contract.
2. Check that the response's `travel_window.leave` and `travel_window.return` match the dates selected by the user.
3. Check that the response's `language` matches the requested `lang` value.
4. Check that the planner uses `recommendations` and `weather_highlights.rain_probability_peak` to explain rain conditions during the selected travel window.
5. Check that the planner's rain advice is consistent with the weather information for the selected travel dates. Verify that its recommendations do not contradict the available forecast data. The planner must not invent rain probabilities or claim high rain chances without supporting data.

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
4. `GET /payo` request parameters shown in the example: `city`, `leave`, `return`, `lang`
5. `GET /payo` response: `city`, `travel_window.leave`, `travel_window.return`, `language`, `summary`, `recommendations`, `weather_highlights.max_temperature_avg`, `weather_highlights.min_temperature_avg`, `weather_highlights.dominant_weather_code`, `weather_highlights.rain_probability_peak`

## 4. Notes / Items to Confirm with the Team

- The `GET /forecast` example in the supplied api.md screenshot shows only two entries in `daily.time`, while v1 requires a 7-day forecast. Confirm that the real endpoint returns seven daily entries, or update the API implementation/contract before accepting the 7-day forecast check.
- The supplied contract example shows `GET /payo` with `city`, `leave`, `return`, and `lang`. Confirm whether Payo for Today uses the same endpoint without the travel dates, or whether a separate request shape is defined elsewhere.
- The supplied contract does not show a dedicated heat-index field or the numeric thresholds for high heat or high rain probability. Khair, Fredelina, and the feature owners should confirm the app's rules/thresholds. Do not make up these thresholds in testing.

- The sample weather_highlights.rain_probability_peak is formatted as a percentage string (for example, 35%), while hourly.precipitation_probability is shown as numeric percentages. Confirm the agreed comparison/formatting behavior in the implementation.
- The supplied /payo example uses lang=fil and returns Filipino text. Confirm the agreed language code for English and whether fil is the intended code for the app's Taglish option.
  
5. Review Checklist
   
- All four v1 features and the setup steps are covered.
- Each feature owner has read their section.
- Checks use the exact field names from the API contract.
- The team has confirmed the rain and heat thresholds.
- Khair and Fredelina have reviewed the test plan.

6. Postman Collection (Import & Run)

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

  - Update: the proposed thresholds are now written in [rules.md](rules.md) (rainy hour at 60% or more; heat levels OK, Mag-ingat and Delikado by feels-like temperature). Use those values once the team confirms them.
- The sample `weather_highlights.rain_probability_peak` is formatted as a percentage string (for example, `35%`), while `hourly.precipitation_probability` is shown as numeric percentages. Confirm the agreed comparison/formatting behavior in the implementation.
- The supplied `/payo` example uses `lang=fil` and returns Filipino text. Confirm the agreed language code for English and whether `fil` is the intended code for the app's Taglish option.

## 5. Review Checklist

- [ ] All four v1 features and the setup steps are covered.
- [ ] Each feature owner has read their section.
- [ ] Checks use the exact field names from the API contract.
- [ ] The team has confirmed the rain and heat thresholds.
- [ ] Khair and Fredelina have reviewed the test plan.

