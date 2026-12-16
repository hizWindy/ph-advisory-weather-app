# Week 3 Test Run & Bug Bash Report (Ticket #77)

> **Environment Scope & Limitations**
> - **Docker / PostgreSQL:** Docker Desktop daemon was not running locally, so PostgreSQL (`localhost:5433`) was offline. Backend `/forecast` fetched live data directly from Open-Meteo; DB caching and stale-after-3h DB persistence were verified via `pytest` unit tests rather than live DB queries.
> - **OpenRouter AI:** `OPENROUTER_API_KEY` is blank in local `backend/.env`, so live `GET /payo` calls exercised the deterministic `backup` path (`source: "backup"`). Live OpenRouter AI generation was not exercised in this run.
> - **Frontend Build:** `frontend/node_modules` is in the workspace root (`77-test-pass-w3`), while Week 3 frontend code (`#70`, `#71`, `#73`) on `main` was audited statically against `docs/api.md` and `docs/rules.md`.

---

## 1. Automated Test Results (`pytest` on `main`)

**Command:** `python -m pytest tests -v --tb=short` (Python `3.11.9` in `backend/.venv`)

| Run Scope | Collected | Passed | Failed / Collection Errors | Status |
|---|---:|---:|---:|---|
| Full `backend/tests` collection | 219 + 5 erroring files | — | 5 collection errors (`SyntaxError`) | **FAIL** |
| Excluding the 5 blocked files (`--ignore=...`) | 219 | 218 | 1 failed (`test_backup_messages_pass_fact_check_for_all_ten_samples_in_both_languages`) | **FAIL** |

**Root Cause (Single Shared Defect):**
`backend/scripts/run_payo_results_w2.py` lines 193 and 195 use Python 3.12+ f-string backslash syntax (`f"...{item.fallback_reason.replace('`', '\\`')}..."`). On Python `3.11.9` (`README.md` documents `Python 3.10+`), this raises `SyntaxError: f-string expression part cannot include a backslash`, blocking:
- `tests/test_alis_uwi_payo.py` (collection error)
- `tests/test_heat_payo.py` (collection error)
- `tests/test_payo_cache.py` (collection error)
- `tests/test_payo_results_w2.py` (collection error)
- `tests/test_payo_routing.py` (collection error)
- `tests/test_backup_payo.py::test_backup_messages_pass_fact_check_for_all_ten_samples_in_both_languages` (runtime import error)

All 218 other tests across `test_backup_payo.py`, `test_demo_reset.py`, `test_fact_check.py`, `test_fetch_forecast.py`, `test_forecast.py`, `test_forecasts.py`, `test_main.py`, `test_payo.py`, `test_payo_travel_regressions.py`, `test_refresh_all.py`, `test_report.py`, `test_rules.py`, and `test_try_models.py` **PASSED**.

---

## 2. Postman Collection Results (`docs/postman/ph-weather-advisory.postman_collection.json`)

Executed using Newman 6.2.3 against the local FastAPI backend (`http://127.0.0.1:8000`).

**Command:**
```powershell
newman run .\docs\postman\ph-weather-advisory.postman_collection.json
```

| Request | Actual API Response | Status |
|---|---|---|
| `GET /health` | HTTP 200; health status, timestamp, and uptime verified | **PASS** |
| `GET /cities` | HTTP 200; non-empty cities list and documented city fields verified | **PASS** |
| `GET /cities/{id}` (`manila`) | HTTP 200; requested city ID and documented fields verified | **PASS** |
| `GET /cities/{id} (Unknown City - 404)` | HTTP 404; error detail verified | **PASS** |
| `GET /forecast` | HTTP 200; documented forecast fields, dates, heat levels, and rainy-hour threshold verified | **PASS** |
| `GET /payo` | HTTP 200; response fields, normalized language, travel times, and rain flags verified | **PASS** |

**Postman Collection Summary:** **6/6 requests passed, 16/16 assertions passed, and 0 failures.**

The Postman collection assertions were updated to match the current `docs/api.md` contract. Outdated Week 1 fields were removed from the city, forecast, and Payo tests.

**Result:** BUG-4 successfully fixed and verified locally using Newman 6.2.3.

## 3. Full Test Plan Results (`docs/test-plan.md`)

### Section 1: Setup Instructions

| Check | Result & Evidence | Status |
|---|---|---|
| 1. Start the Weather App and make sure the API is reachable | FastAPI `uvicorn app.main:app` started and responded on `/health` | **PASS** |
| 2. Call `GET /health` -> `status: "healthy"`, `timestamp`, `uptime` | `HTTP 200`, `status="healthy"`, ISO UTC `timestamp`, numeric `uptime` | **PASS** |
| 3. Call `GET /cities` -> `cities` list | `HTTP 200`, 20 Philippine cities returned | **PASS** |
| 4. Use valid city `id` (`manila`, `cebu-city`, `davao-city`) | All three city IDs resolved via `/cities/{id}`, `/forecast`, and `/payo` | **PASS** |
| 5. Call `GET /forecast?city=manila` -> `city`, `stale`, 7 chronological `days[]` fields | `HTTP 200`, all required fields present across 7 chronological days | **PASS** |

### Section 2 – Feature 1: 7-Day Forecast

| Check | Result & Evidence | Status |
|---|---|---|
| 1. Select city from `GET /cities` using `id`; verify `name` and `province`/`region` | `manila`, `cebu-city`, `davao-city` match `backend/data/cities.json` | **PASS** |
| 2. `days` contains 7 chronological dates in `YYYY-MM-DD` format | Verified `2026-12-16` through `2026-12-22` | **PASS** |
| 3. `days[].high` and `days[].low` contain daily max/min temps in °C | Backend computes `max(temps)` and `min(temps)` in °C (`test_forecast.py` + live API) | **PASS** |
| 4. `days[].max_rain_chance` matches peak hourly rain; `rainy_hours` only `>= 60%` | Backend **PASS**; Frontend `ForecastList.jsx` & `SevenDayOutlookCard.tsx` omit `max_rain_chance` and display `0%` (**FAIL**) | **FAIL** |
| 5. `stale` returned as Boolean representing forecast freshness | Backend returns `bool` (`False` on live fetch; `> 3h` verified in `test_forecast.py`) | **PASS** |

### Section 2 – Feature 2: Payo for Today

| Check | Result & Evidence | Status |
|---|---|---|
| 1. Payo receives selected `city` & `lang`; response matches request | Backend normalizes `fil`/`tl` -> `taglish` and `en` -> `english`; echoes `facts.city` and `facts.language` | **PASS** |
| 2. Payo displays `summary` in requested language | `docs/test-plan.md` references removed field `summary` (API returns `text`); `PayoCard.jsx` renders `res.text` | **FAIL** |
| 3. Payo displays advice from `recommendations` without inventing advice | `docs/test-plan.md` references removed field `recommendations` (API returns `text`); `fact_check.py` enforces factual grounding | **FAIL** |
| 4. Displayed highlights match `weather_highlights.*` | `docs/test-plan.md` references removed `weather_highlights.*` (API returns `facts`) | **FAIL** |
| 5. Rain warning consistent with threshold; no invented/altered numbers | Verified via `test_fact_check.py`, `test_backup_payo.py`, and live `GET /payo` (`source=backup`) | **PASS** |

### Section 2 – Feature 3: Alis-Uwi Rain Planner

| Check | Result & Evidence | Status |
|---|---|---|
| 1. Planner sends `city`, `leave`, `return`, `lang` to `GET /payo` | `DashboardView.tsx` & `AlisUwi.jsx` call `getPayo` with those params (`PlannerView.tsx` uses local mock helpers only) | **PASS** |
| 2. Response `travel_window.leave` & `travel_window.return` match selected dates | `docs/test-plan.md` references `travel_window` dates, whereas `docs/api.md` returns `facts.leave_time` / `facts.return_time` (`HH:mm`); `DashboardView.tsx` also drops `res.text` | **FAIL** |
| 3. Response `language` matches requested `lang` | Verified for `fil` -> `taglish` and `en` -> `english` | **PASS** |
| 4. Planner uses `recommendations` & `rain_probability_peak` to explain rain | Backend returns `text` + `facts.rain_chance_at_leave_percent`/`return_percent`, but `DashboardView.tsx` & `AlisUwi.jsx` read `res.payo`/`res.message` and `forecastData.hourly`, falling back to static mock data | **FAIL** |
| 5. Rain advice consistent with weather data; no invented rain chances | Backend API + `fact_check.py` **PASS**; Frontend shows mock fallback advice because `res.text` is ignored | **FAIL** |

### Section 2 – Feature 4: Heat Check

| Check | Result & Evidence | Status |
|---|---|---|
| 1. Selected date's high/low match `days[].high` & `days[].low` | Backend `/forecast` **PASS**; Frontend `DashboardView.tsx` reads static mock `activeCity` values instead of `/forecast` | **FAIL** |
| 2. `days[].heat_level` matches peak feels-like temperature between 08:00–17:00 | Backend `forecast.py` & `test_rules.py` **PASS**; Frontend `DashboardView.tsx` uses mock `activeCity.feelsLikeC` | **PASS** (Backend) / **FAIL** (Frontend) → **FAIL** |
| 3. Temperatures in °C; heat levels only `OK`, `Mag-ingat`, `Delikado`, or `null` | Backend strictly returns these values; `DashboardView.tsx` & `HeatCard.jsx` display `<32°C` instead of `<33°C` | **PASS** |
| 4. Heat advice/warnings shown only when agreed thresholds are met | `DashboardView.tsx` (line 506) & `HeatCard.jsx` (line 7) show `OK <32°C` instead of `OK <33°C` (`docs/rules.md`), leaving 32–32.9°C mismatched | **FAIL** |
| 5. Missing temp/feels-like data does not display invented values/warnings | Backend `/forecast` returns `null` (`test_rules.py`, `test_forecast.py`); note `/payo` defaults missing feels-like to `"OK"` | **PASS** |

**Test Plan Check Totals:** **15 PASS / 10 FAIL** (Setup: 5/5 PASS; Feature 1: 4/5 PASS; Feature 2: 2/5 PASS; Feature 3: 2/5 PASS; Feature 4: 2/5 PASS).

---

## 4. Bug Bash Findings (Formatted with `.github/ISSUE_TEMPLATE/bug_report.md`)

### A. Must-Fix Bugs (Before Thursday 3:00)

#### BUG-1: `[BUG] Dashboard Alis-Uwi card ignores /payo res.text and /forecast schema, falling back to mock rain & advice`
- **Labels:** `bug`, `must-fix`, `frontend`
- **Owner:** Miguel
- **Status:** Open

**Steps to Reproduce**
1. Start the FastAPI backend (`uvicorn app.main:app`) and the React frontend (`npm run dev`).
2. Open the Dashboard and inspect the **Alis at Uwi** card (`DashboardView.tsx`) or `AlisUwi.jsx`.
3. Observe network responses for `GET /payo` and `GET /forecast` vs rendered UI text and percentages.

**Expected Behavior**
- Alis-Uwi displays the live `text` returned by `GET /payo` and the live `facts.rain_chance_at_leave_percent` / `facts.rain_chance_at_return_percent` (or `days[].rainy_hours`).

**Actual Behavior**
- `DashboardView.tsx` (lines 216–221) checks `res?.payo` and `res?.message`, ignoring `res?.text`, so `payoText` stays `""` and falls back to static `fallbackCommuteAdvice`.
- `DashboardView.tsx` (lines 241–267) and `AlisUwi.jsx` (lines 16–48) look for `forecastData.hourly` (which does not exist in `GET /forecast`), falling back to mock `citiesWeather.ts` rain probabilities.
- `AlisUwi.jsx` also defaults `cityId` to `'manila-metro-manila'`, which returns HTTP 404 from the backend.

**Screenshot / Code Reference**
- `frontend/src/views/DashboardView.tsx#L213-L267`
- `frontend/src/components/AlisUwi.jsx#L16-L54`

---

#### BUG-2: `[BUG] 7-Day Forecast cards ignore days[].max_rain_chance from GET /forecast and show 0% rain`
- **Labels:** `bug`, `must-fix`, `frontend`
- **Owner:** Miguel
- **Status:** Open

**Steps to Reproduce**
1. Start the backend so `GET /forecast?city=manila` returns real `days[]` with `max_rain_chance` (e.g., `61`).
2. View the **7-day outlook** (`ForecastList.jsx` / `SevenDayOutlookCard.tsx`) in the frontend.

**Expected Behavior**
- Each forecast day displays `days[].max_rain_chance` (e.g., `61%`) as defined in `docs/api.md`.

**Actual Behavior**
- `normalizeForecastDays` in both `ForecastList.jsx` (lines 162–173) and `SevenDayOutlookCard.tsx` (lines 209–220) checks `rain_chance`, `rainChance`, `rain_prob`, `rainProb`, `rain_probability`, `precipitation_probability`, and `pop`, but omits `max_rain_chance`. All live days fall back to `0%`.

**Screenshot / Code Reference**
- `frontend/src/components/ForecastList.jsx#L162-L173`
- `frontend/src/components/SevenDayOutlookCard.tsx#L209-L220`

---

#### BUG-3: `[BUG] Heat card displays '<32°C' threshold instead of '<33°C' and reads static mock feelsLikeC instead of /forecast`
- **Labels:** `bug`, `must-fix`, `frontend`
- **Owner:** Miguel
- **Status:** Open

**Steps to Reproduce**
1. Open the Dashboard Heat Card (`DashboardView.tsx`) or inspect `HeatCard.jsx`.
2. Compare the displayed threshold legend against `docs/rules.md`.
3. Compare the displayed heat index/level with live `GET /forecast?city=manila` (`days[0].heat_level`).

**Expected Behavior**
- Legend shows `OK <33°C · Mag-ingat 33–41°C · Delikado ≥42°C` per `docs/rules.md`, and the Heat Card reflects live `GET /forecast` data (`days[0].heat_level`).

**Actual Behavior**
- Both `DashboardView.tsx` (line 506) and `HeatCard.jsx` (line 7) display `OK <32°C · Mag-ingat 33–41°C · Delikado ≥42°C`, leaving 32.0–32.9°C inconsistent with `getHeatTier()` (`feelsLikeC >= 33`) and `docs/rules.md`.
- `DashboardView.tsx` reads `activeCity.feelsLikeC` from static `citiesWeather.ts` rather than live `GET /forecast`.

**Screenshot / Code Reference**
- `frontend/src/views/DashboardView.tsx#L294-L298` and `#L506`
- `frontend/src/components/HeatCard.jsx#L7`

---

#### BUG-4: `[BUG] Postman collection fails 3 assertions due to outdated Week 1 fields on /cities, /cities/{id}, and /forecast`
- **Labels:** `bug`, `must-fix`, `testing`, `docs`
- **Owner:** Angela
- **Status:** Open

**Steps to Reproduce**
1. Import `docs/postman/ph-weather-advisory.postman_collection.json` into Postman.
2. Run the collection against the local FastAPI backend (`http://127.0.0.1:8000`).

**Expected Behavior**
- All 6 collection requests assert the current `docs/api.md` contract and pass.

**Actual Behavior**
- `GET /cities` and `GET /cities/{id}` fail asserting `country` and `elevation` (absent in `cities.json` and `docs/api.md`).
- `GET /forecast` fails asserting raw Open-Meteo top-level fields (`latitude`, `hourly_units`, `hourly`, `daily_units`, `daily`) instead of `{ city, stale, days[] }`.

**Screenshot / Code Reference**
- `docs/postman/ph-weather-advisory.postman_collection.json#L100-L105`, `#L153-L157`, `#L252-L302`

---

#### BUG-5: `[BUG] pytest fails collection of 5 test files on Python 3.11 due to Python 3.12 f-string backslash in run_payo_results_w2.py`
- **Labels:** `bug`, `must-fix`, `backend`
- **Owner:** JC / Fredelina
- **Status:** Open

**Steps to Reproduce**
1. Activate `backend/.venv` (Python 3.11.9, matching `README.md` `Python 3.10+`).
2. Run `python -m pytest` inside `backend/`.

**Expected Behavior**
- All test files collect and run cleanly on Python 3.10+.

**Actual Behavior**
- `backend/scripts/run_payo_results_w2.py` lines 193 and 195 contain `f"...{...replace('`', '\\`')}..."`, raising `SyntaxError` on Python < 3.12. This aborts collection for 5 test files and fails 1 test in `test_backup_payo.py`.

**Screenshot / Code Reference**
- `backend/scripts/run_payo_results_w2.py#L193-L195`

---

#### BUG-6: `[BUG] docs/test-plan.md references outdated /payo response fields and duplicates Review Checklist`
- **Labels:** `bug`, `must-fix`, `docs`, `testing`
- **Owner:** Angela
- **Status:** Open

**Steps to Reproduce**
1. Open `docs/test-plan.md` and compare Feature 2 (`Payo for Today`), Feature 3 (`Alis-Uwi`), and Section 3 against `docs/api.md`.

**Expected Behavior**
- Test plan checks reference `GET /payo` fields from `docs/api.md` (`text`, `source`, `facts.*`, `HH:mm` times) with a single Review Checklist.

**Actual Behavior**
- `docs/test-plan.md` (lines 51–64, 101–111) still references `summary`, `recommendations`, `weather_highlights.*`, and `travel_window` dates. Section 5 (`Review Checklist`) appears twice (lines 113–119 and 146–152).

**Screenshot / Code Reference**
- `docs/test-plan.md#L51-L64` and `#L101-L152`

---

### B. After-v1 Bugs (Post-v1 Polish / Follow-Up)

#### BUG-7: `[BUG] Standalone AlisUwi.jsx and HeatCard.jsx components (#70, #71) are not wired into the app`
- **Labels:** `bug`, `after-v1`, `frontend`
- **Owner:** Miguel
- **Status:** Open

**Steps to Reproduce**
1. Search `frontend/src/` for imports of `AlisUwi` or `HeatCard`.

**Expected Behavior**
- Either the dedicated components are rendered in `DashboardView.tsx` or redundant duplicates are removed.

**Actual Behavior**
- Neither `AlisUwi.jsx` nor `HeatCard.jsx` is imported anywhere; `DashboardView.tsx` renders inline `commuteCard` and `heatCard` JSX instead.

---

#### BUG-8: `[BUG] Frontend default city IDs ('manila-metro-manila', 'cebu-city-cebu') mismatch backend city slugs ('manila', 'cebu-city')`
- **Labels:** `bug`, `after-v1`, `frontend`
- **Owner:** Miguel
- **Status:** Open

**Steps to Reproduce**
1. Inspect `AdlawContext.tsx` initial `activeCityId`, `cityPickerSelectedId`, and `klimaCityId` against `GET /cities`.

**Expected Behavior**
- Default IDs match canonical `cities.json` slugs (`manila`, `cebu-city`).

**Actual Behavior**
- `AdlawContext.tsx` defaults to `'manila-metro-manila'` / `'cebu-city-cebu'`, forcing fallback matching in `activeCity` / `cityPickerSelected` and causing `AlisUwi.jsx` fallback `'manila-metro-manila'` to 404.

---

#### BUG-9: `[BUG] GET /payo computes heat_level over all hours instead of 08:00–17:00 and defaults missing data to "OK"`
- **Labels:** `bug`, `after-v1`, `backend`
- **Owner:** Fredelina
- **Status:** Open

**Steps to Reproduce**
1. Compare `backend/app/main.py` lines 468–485 (`/payo`) with `backend/app/forecast.py` lines 271–292 (`/forecast`).

**Expected Behavior**
- `heat_level` in `/payo` uses the same daytime window (08:00–17:00) and missing-data rules as `/forecast`.

**Actual Behavior**
- `/payo` computes `max(heat_values_for_date)` across all 24 hours and falls back to `"OK"` when `apparent_temperature` is unavailable.

---

#### BUG-10: `[BUG] Local .env lacks OPENROUTER_API_KEY and Docker Postgres was offline during run, preventing live AI & DB cache verification`
- **Labels:** `bug`, `after-v1`, `testing`, `ops`
- **Owner:** Angela / Khair
- **Status:** Open

**Steps to Reproduce**
1. Run `docker ps` and inspect key presence in `backend/.env`.
2. Call `GET /payo` and observe `source`.

**Expected Behavior**
- Demo/staging verification environment has Postgres running (`docker compose up`) and a funded `OPENROUTER_API_KEY` to verify `source: "ai"` and DB persistence end to end.

**Actual Behavior**
- Docker daemon was stopped and `OPENROUTER_API_KEY` was blank, so `/payo` returned `source: "backup"` and `/forecast` bypassed DB persistence.

---

## 5. Overall Week 3 Sign-Off Status

| Area | Status | Notes |
|---|---|---|
| Backend API (`GET /health`, `/cities`, `/forecast`, `/payo`) | **PASS (with backup AI & no-DB mode)** | Live Open-Meteo 7-day forecast, rain threshold, heat levels, `/payo` validation/cache verified |
| Backend `pytest` Suite | **FAIL (Python 3.11 syntax bug)** | 218 passed, 1 failed + 5 collection errors from `run_payo_results_w2.py` |
| Postman Collection | **PASS (6/6 requests)** | 16/16 assertions passed using Newman 6.2.3 |
| Frontend Integration (`#70`, `#71`, ForecastList) | **FAIL (Must-Fix UI/API bugs)** | Dashboard Alis-Uwi, forecast rain display, and Heat Check issues remain |
| **Overall Week 3 Gate** | **HOLD — Fix Remaining Must-Fix Bugs** | Postman assertions updated and verified; remaining issues require fixes, retesting, and team review |