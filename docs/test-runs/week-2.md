# Week 2 Test Run: `/forecast` & Rain/Heat Rules

- **Date:** Monday, December 7, 2026 (after the Wednesday check)
- **Branch Tested:** `61-test-run-w2` (base `main` at `153f07a` + `54-forecast-endpoint` commit `902d184`)
- **Tester:** Angela (QA & Docs)
- **Scope:** Checks in [`docs/test-plan.md`](../test-plan.md) for `/forecast` (Setup, Feature 1: 7-Day Forecast, Feature 4: Heat Check) and Rain & Heat Rules in [`docs/rules.md`](../rules.md).
- **Out of Scope (Week 2 `/payo` pending):** Feature 2 (*Payo for Today*) and Feature 3 (*Alis-Uwi Rain Planner*).

---

## Summary

| Area | Total Checks | Pass | Fail |
|---|---:|---:|---:|
| Setup Instructions (`docs/test-plan.md` §1) | 5 | 4 | 1 |
| Feature 1: 7-Day Forecast (`docs/test-plan.md` §2.1) | 5 | 2 | 3 |
| Feature 4: Heat Check (`docs/test-plan.md` §2.4) | 5 | 2 | 3 |
| Rain & Heat Rules (`docs/rules.md`, `backend/app/rules.py`, `backend/app/forecast.py`) | 4 | 3 | 1 |
| **Total** | **19** | **11** | **8** |

**Automated Checks Run:**
- `backend`: `pytest -v tests/test_rules.py tests/test_forecast.py tests/test_fetch_forecast.py tests/test_try_models.py` — **31 passed**
- `backend`: `pytest -v tests/test_main.py` — **12 passed**
- `frontend`: `npm run build` (`tsc && vite build`) — **passed** (750 ms)

---

## 1. Setup Instructions (`docs/test-plan.md` Section 1)

| ID | Check | Result | Notes / Evidence |
|---|---|---|---|
| **S1** | Start the Weather App and make sure the API is reachable. | **Pass** | `uvicorn app.main:app` starts on `http://127.0.0.1:8000` and `GET /` returns HTTP `200`. Frontend builds cleanly via `npm run build` (UI still renders Week 1 placeholder components; see F1.1). |
| **S2** | Call `GET /health` and confirm `status` is `healthy`, with `timestamp` and `uptime` returned. | **Pass** | HTTP `200`: `{"status": "healthy", "timestamp": "2026-12-07T06:26:45Z", "uptime": 0}`. |
| **S3** | Call `GET /cities` and confirm the response contains a `cities` list. | **Pass** | HTTP `200`: returns `cities` array with 20 Philippine cities (`id`, `name`, `province`, `region`, `postal_code`, `latitude`, `longitude`, `timezone`). |
| **S4** | Use a valid city's `id` (`manila`, `cebu-city`, `davao-city`) in the forecast request. | **Pass** | HTTP `200` for `manila`, `cebu-city`, `davao-city`, and all 20 cities in `cities.json`. Unknown city returns `404`; blank city returns `422`. |
| **S5** | Call `GET /forecast?city=manila` and check that the response contains the forecast data described in `test-plan.md` / `api.md`. | **Fail** | `GET /forecast?city=manila` returns HTTP `200` matching the updated [`docs/api.md`](../api.md) summary shape (`city`, `stale`, `days[]`), **not** the raw `daily.*`, `hourly.*`, `daily_units`, and `hourly_units` fields described in `docs/test-plan.md`. *(See Bug #4)* |

---

## 2. Feature 1: 7-Day Forecast (`docs/test-plan.md` Section 2)

| ID | Check | Result | Notes / Evidence |
|---|---|---|---|
| **F1.1** | Select a city from `cities` using its `id`, and confirm the displayed city matches the corresponding `name` and `province`/`region`. | **Fail** | `GET /cities/{id}` returns `name`, `province`, and `region`, and `GET /forecast` accepts all 20 city IDs, but `GET /forecast` returns only `"city": "<id>"` and frontend `CityPicker.jsx` / `ForecastList.jsx` are still Week 1 placeholders that do not call `/cities` or `/forecast` or display `name`/`province`/`region`. *(See Bug #5)* |
| **F1.2** | Check that 7 dates are returned for the 7-day forecast in the same chronological order (`days[].date` per `docs/api.md`; `daily.time` in `docs/test-plan.md`). | **Pass** | Using [`docs/api.md`](../api.md) as source of truth: `GET /forecast` returns 7 chronological dates (`2026-12-07` through `2026-12-13`) matching Open-Meteo for all 20 cities. *(Note: `docs/test-plan.md` still names `daily.time` [Bug #4], and `ForecastList.jsx` does not render dates yet [Bug #5].)* |
| **F1.3** | Check that high and low temperatures match the source `temperature_2m` daily max/min (`days[].high` / `days[].low` per `docs/api.md`). | **Pass** | Verified live `GET /forecast?city=manila` and `GET /forecast?city=cebu-city` against raw Open-Meteo `temperature_2m` values across all 7 days: `high` and `low` match exact daily max/min. *(Note: `docs/test-plan.md` still names `daily.temperature_2m_max`/`min` [Bug #4], and `ForecastList.jsx` does not render them yet [Bug #5].)* |
| **F1.4** | Check that displayed UV information matches `daily.uv_index_max`. | **Fail** | UV index (`uv_index_max`) is not fetched in `backend/scripts/fetch_forecast.py`, not returned by `GET /forecast` (`ForecastDay` has no UV field), omitted from updated `docs/api.md`, and not rendered in `ForecastList.jsx`. *(See Bug #2)* |
| **F1.5** | Check hourly conditions aligned by index with `hourly.time` (`temperature_2m`, `precipitation_probability`, `weather_code`, `wind_speed_10m`) and `hourly_units`. | **Fail** | `GET /forecast` does not return `hourly` arrays, `temperature_2m`, `weather_code`, `wind_speed_10m`, or `hourly_units` (and `fetch_forecast.py` does not request `weather_code` or `wind_speed_10m`). Only `rainy_hours` (`>= 60%`) is returned. *(See Bug #3)* |

---

## 3. Feature 4: Heat Check (`docs/test-plan.md` Section 2)

| ID | Check | Result | Notes / Evidence |
|---|---|---|---|
| **F4.1** | Check that the selected date's high and low temperatures match source daily max/min (`days[].high` / `days[].low`). | **Pass** | Verified `days[].high` and `days[].low` on `GET /forecast` match Open-Meteo `temperature_2m` daily max/min for all 7 days (`manila`, `cebu-city`). *(Note: `HeatCard.jsx` UI is still a placeholder [Bug #5].)* |
| **F4.2** | Check that the displayed UV value matches `daily.uv_index_max` for the same date. | **Fail** | No UV data is fetched or returned by `GET /forecast` (`fetch_forecast.py` / `forecast.py`), and `HeatCard.jsx` is still a placeholder. *(See Bug #2)* |
| **F4.3** | Check that temperature and UV values use the units declared in `daily_units` (`temperature_2m_max`, `temperature_2m_min`, `uv_index_max`). | **Fail** | `GET /forecast` does not include `daily_units` or unit metadata, UV is missing, and `HeatCard.jsx` does not display units. *(See Bug #2)* |
| **F4.4** | Check that heat advice or warnings are shown only when the agreed app rules/thresholds are met by the source weather data. | **Fail** | `GET /forecast` computes `heat_level` accurately in `forecast._classify_heat`, **but** `backend/app/rules.py` on this branch is missing the heat rules (`heat_level` / `day_heat_level`), `GET /forecast` does not return the user-facing tip text from `docs/rules.md`, and `HeatCard.jsx` is still a placeholder. *(See Bug #1 & Bug #5)* |
| **F4.5** | Check that missing temperature or UV data does not cause the app to display invented values or an unsupported heat warning. | **Pass** | Verified `forecast._summarize_day` with `temperature_2m=None` and `apparent_temperature=None`: returns `high: null`, `low: null`, `heat_level: null` without inventing numbers or heat warnings. *(UV is absent altogether; `HeatCard.jsx` placeholder noted.)* |

---

## 4. Rain and Heat Rules (`docs/rules.md`, `backend/app/rules.py`, `backend/app/forecast.py`)

| ID | Check | Result | Notes / Evidence |
|---|---|---|---|
| **R1** | Rain rule threshold (`precipitation_probability >= 60%`) in `backend/app/rules.py` (`is_rainy`, `rainy_hours`). | **Pass** | `RAINY_THRESHOLD == 60`. Boundary checks: `0`, `40`, `59`, `59.9` -> `False`; `60`, `60.0`, `75`, `100` -> `True`; `None`, `NaN`, `bool` -> `False`. `rainy_hours()` handles dict lists, columnar Open-Meteo dicts, and numeric lists (`tests/test_rules.py`: 15/15 passed). |
| **R2** | Rain rule integration in `GET /forecast` (`rainy_hours` and `max_rain_chance`). | **Pass** | Verified across all 20 cities and raw Open-Meteo comparison (`manila`, `cebu-city`): `rainy_hours` includes only hours with `precipitation_probability >= 60%` (e.g., Manila max `57%` -> `[]`; Cebu City `60%–88%` -> exact matching timestamps/values; Davao City up to `100%`), and `max_rain_chance` matches daily peak. |
| **R3** | Heat rules (`OK` `< 33°C`, `Mag-ingat` `33°C–41.9°C`, `Delikado` `>= 42°C`) in `backend/app/rules.py`. | **Fail** | `backend/app/rules.py` on this branch contains only rain rules (`is_rainy`, `rainy_hours`) and does **not** implement `heat_level` / `day_heat_level` (`53-heat-level` is not merged). Heat classification is currently duplicated as private `_classify_heat` in `backend/app/forecast.py`. *(See Bug #1)* |
| **R4** | Heat level classification and daytime window (`08:00–17:00`) in `GET /forecast` (`backend/app/forecast.py`). | **Pass** | Verified `_classify_heat` boundaries (`30.0`, `32.9` -> `OK`; `33.0`, `38.0`, `41.5`, `41.9` -> `Mag-ingat`; `42.0`, `44.0` -> `Delikado`; `None`/`NaN`/`bool` -> `None`), daytime `08:00–17:00` window excludes `07:00`/`18:00`, and live `manila`/`cebu-city` `heat_level` matches Open-Meteo daytime peak `apparent_temperature`. |

---

## 5. Failures & Bug Reports (Drafts Pending Review — Not Yet Published)

| Bug Draft | Failed Checks | Summary | Owner | Issue Status |
|---|---|---|---|---|
| **Bug #1** | `R3`, `F4.4` | Heat level rules missing from `backend/app/rules.py` (duplicated privately in `forecast.py`) | Fredelina (`@gonzalesfredelinaphilceb`) | Draft (not yet published) |
| **Bug #2** | `F1.4`, `F4.2`, `F4.3` | `GET /forecast` and `fetch_forecast.py` omit `daily.uv_index_max` and `daily_units` | Fredelina (`@gonzalesfredelinaphilceb`), MJ (`@melvicjanesabandophilceb-dotcom`) | Draft (not yet published) |
| **Bug #3** | `F1.5` | `GET /forecast` omits hourly `temperature_2m`, `weather_code`, `wind_speed_10m`, full `precipitation_probability`, and `hourly_units` | Fredelina (`@gonzalesfredelinaphilceb`), MJ (`@melvicjanesabandophilceb-dotcom`) | Draft (not yet published) |
| **Bug #4** | `S5` | `docs/test-plan.md` `/forecast` checks are out of sync with updated `docs/api.md` contract | Angela (`@angeladelimaphilceb`), Fredelina (`@gonzalesfredelinaphilceb`) | Draft (not yet published) |
| **Bug #5** | `F1.1`, `F1.2–F1.5` (UI), `F4.1–F4.5` (UI) | Frontend `CityPicker`, `ForecastList`, and `HeatCard` are still Week 1 placeholders not connected to `/cities` or `/forecast` | Miguel (`@miguel0624`) | Draft (not yet published) |
