# Week 3 Test Run & Bug Bash Report (Ticket #77)
---

## 1. Task Overview

Ticket #77 focuses on testing the PH Weather Advisory application, identifying bugs, checking the main features, and documenting the test results.

My responsibilities included:

- Reviewing and using the application test plan.
- Testing the main application features.
- Recording bugs using the bug report template.
- Organizing bugs into Must-fix and After-v1 categories.
- Recording bug descriptions, labels, and assigned owners.
- Updating `docs/test-plan.md`.
- Updating and testing the Postman collection.
- Recording the results in `docs/test-runs/week-3.md`.

## 2. Bug Bash Process

The bug bash requirement was for each team member to spend one hour testing another teammate's assigned feature using the test plan.

Any issues found were to be documented using the bug report template and sorted into two categories:

- **Must-fix:** Issues that need to be fixed before Thursday, December 17, at 3:00 PM.
- **After-v1:** Issues that can be addressed after the first version.

The findings collected during testing are listed in Section 5. Team participation and the creation, labels, and assignments of all corresponding GitHub issues must be verified before the ticket is closed.

## 3. Testing Environment and Limitations

The following environment was used during testing:

- **Operating System:** Windows
- **Python:** 3.11.9
- **Node.js:** v22.23.1
- **Newman:** v6.2.3
- **Backend:** FastAPI at `http://127.0.0.1:8000`

The following limitations affected testing:

- **PostgreSQL / Docker:** Docker Desktop was not running, so the local PostgreSQL database was unavailable. Live database persistence and caching could not be verified.
- **OpenRouter AI:** The local `OPENROUTER_API_KEY` was blank, so live AI-generated Payo responses could not be fully tested. The backup response was available.
- **Python compatibility:** The backend test collection encountered syntax errors involving f-string expressions in the local Python 3.11.9 environment.

These limitations were recorded so the team knows which areas still require follow-up.

## 4. Automated Testing Results

### Backend Tests (`pytest`)

**Command used:**

```powershell
python -m pytest tests -v --tb=short
```

| Test Run | Result | Status |
|---|---|---|
| Full backend test collection | 5 collection errors | FAIL |
| Tests excluding the affected files | 218 passed, 1 failed | FAIL |

The five collection errors were related to Python syntax compatibility in the affected test files.

The remaining failed test was:

`test_backup_messages_pass_fact_check_for_all_ten_samples_in_both_languages`

**Result:** Backend test issues were documented for follow-up by the backend team.

### Postman API Testing

The updated Postman collection was tested using Newman against the local FastAPI backend.

**Command used:**

```powershell
newman run .\docs\postman\ph-weather-advisory.postman_collection.json
```

**Latest Newman Results — December 16, 2026**

| Test | Result |
|---|---:|
| Requests executed | 6 |
| Requests passed | 6 |
| Requests failed | 0 |
| Test scripts passed | 6 |
| Assertions passed | 16 |
| Assertions failed | 0 |
| Test duration | 3.8 seconds |

### Endpoints Tested

| API Request | Result |
|---|---|
| `GET /health` | PASS |
| `GET /cities` | PASS |
| `GET /cities/{id}` | PASS |
| Unknown city — 404 | PASS |
| `GET /forecast` | PASS |
| `GET /payo` | PASS |

**Postman Result: PASS**

All six API requests completed successfully, and all 16 assertions passed.

## 5. Full Test Plan Results

### Initial Test Run

The initial test plan recorded the following results:

| Test Area | Passed | Failed |
|---|---:|---:|
| Setup Instructions | 5 | 0 |
| 7-Day Forecast | 4 | 1 |
| Payo for Today | 2 | 3 |
| Alis-Uwi Rain Planner | 2 | 3 |
| Heat Check | 2 | 3 |
| **Initial Total** | **15** | **10** |

The initial test run identified issues involving frontend data integration, outdated API fields, rain percentages, and heat thresholds.

### Manual Frontend Retest — December 16, 2026

After clearing the browser cache and restarting the frontend development server, the four main application features were manually checked again.

| Feature | Result |
|---|---|
| Dashboard / 7-Day Forecast | PASS |
| Payo for Today | PASS |
| Alis-Uwi Rain Planner | PASS |
| Heat Check | PASS |

All four feature sections were reported as passing during the manual retest.

**Note:** These manual retest results are recorded separately from the initial test plan results. They do not represent a complete fresh rerun of all 25 checks.

## 6. Bug Bash Findings

The following findings were organized into Must-fix and After-v1 categories.

### Must-Fix Bugs

| Bug | Description | Owner | Labels | Status |
|---|---|---|---|---|
| BUG-1 | Alis-Uwi uses incorrect API response fields and mock data | Miguel | `bug`, `must-fix`, `frontend` | Pending confirmation |
| BUG-2 | 7-Day Forecast does not display the correct rain percentage | Miguel | `bug`, `must-fix`, `frontend` | Pending confirmation |
| BUG-3 | Heat Check uses an incorrect temperature threshold and static data | Miguel | `bug`, `must-fix`, `frontend` | Pending confirmation |
| BUG-4 | Postman collection uses outdated API fields | Angela | `bug`, `must-fix`, `testing`, `docs` | Updated in QA branch; Newman passed; pending review |
| BUG-5 | Backend tests encounter Python syntax compatibility errors | JC / Fredelina | `bug`, `must-fix`, `backend` | Pending fix or acceptance |
| BUG-6 | Test plan contains outdated API fields and duplicate checklist content | Angela | `bug`, `must-fix`, `docs`, `testing` | Updated in QA branch; pending review |

### After-v1 Bugs

| Bug | Description | Owner | Labels | Status |
|---|---|---|---|---|
| BUG-7 | `AlisUwi.jsx` and `HeatCard.jsx` components are not integrated | Miguel | `bug`, `after-v1`, `frontend` | Open |
| BUG-8 | Frontend default city IDs do not match backend IDs | Miguel | `bug`, `after-v1`, `frontend` | Open |
| BUG-9 | Payo heat calculation uses incorrect time and missing-data rules | Fredelina | `bug`, `after-v1`, `backend` | Open |

**Environment limitations:** The unavailable local PostgreSQL database and blank OpenRouter API key are recorded in Section 3. They are testing limitations and are not counted as confirmed application bugs.

### My Bug-Related Work

**BUG-4 — Postman Collection**

- Corrected outdated API assertions.
- Updated the collection to follow `docs/api.md`.
- Tested the collection using Newman.
- Verified that all six requests and 16 assertions passed.

**BUG-6 — Test Plan**

- Updated outdated Payo response fields.
- Corrected Alis-Uwi travel-time field references.
- Updated the test cases to follow the current API contract.
- Removed outdated information and the duplicate Review Checklist.

Both documentation updates are included in the `77-test-pass-w3` branch and are pending PR review.

## 7. Documentation Updates

### `docs/test-plan.md`

- Updated test cases based on the current API documentation.
- Corrected Payo and Alis-Uwi response fields.
- Updated forecast and weather information checks.
- Clarified the rainy-hour threshold of 60% or higher.
- Removed outdated information and the duplicate Review Checklist.

### `docs/postman/ph-weather-advisory.postman_collection.json`

- Updated API request assertions.
- Corrected outdated city, forecast, and Payo response checks.
- Added validation for unknown city responses.
- Added forecast date, rainy-hour, and heat-level checks.
- Added Payo travel rain flag validation.
- Verified all six requests and 16 assertions using Newman.

### `docs/test-runs/week-3.md`

- Recorded the backend automated test results.
- Documented the initial test plan results.
- Recorded the manual frontend retest results.
- Added the latest Newman API test results.
- Listed bug findings, owners, labels, and statuses.
- Documented environment limitations and remaining actions.

## 8. Remaining Actions

| Action | Responsible | Status |
|---|---|---|
| Confirm that each teammate completed the one-hour peer testing activity | QA team | To verify |
| Verify that every bug has a GitHub issue, label, and owner | QA team | To verify |
| Confirm frontend Must-fix bug fixes | Miguel | Pending |
| Fix or obtain acceptance for backend pytest issues | JC / Fredelina / Khair | Pending |
| Confirm that all Must-fix bugs are closed or accepted by Khair | Khair | Pending |
| Review the updated Postman collection and test plan | Khair / Fredelina | Pending PR review |
| Complete the final full test plan and Postman retest | QA team | Scheduled for December 17 |

## 9. Final Summary

The Week 3 QA work covered application testing, bug documentation, backend API testing, and updates to the test plan and Postman collection.

The latest Newman run on December 16 passed all six API requests and 16 assertions. The four main application feature sections also passed during the subsequent manual frontend retest.

The initial backend test issues and application test failures were documented for follow-up. The updated QA documentation and Postman collection are prepared in the `77-test-pass-w3` branch.

The ticket's Thursday, December 17 requirement still calls for another complete test plan run and Postman collection run. The December 16 results should only count as the final scheduled run if Khair approves the early retest.

**Current Status:** QA documentation updates and December 16 testing completed. Final retest, must-fix bug confirmation, and team approval remain pending.