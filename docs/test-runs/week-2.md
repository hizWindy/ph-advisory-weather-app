# Week 2 Test Run Report

## 1. Forecast API Test Results

**Endpoint:** `GET /forecast?city=manila`

| Test Case | Actual Result | Status |
|---|---|---|
| Forecast API response | HTTP 200 | PASS |
| Seven-day forecast | 7 days returned | PASS |
| Stale flag | `false` returned | PASS |
| High and low temperatures | Values returned | PASS |
| Rain probability | Values returned | PASS |
| Rainy hours | Empty for all 7 days | PASS |

## 2. Automated Test Results

| Test Suite | Passed | Failed | Result |
|---|---:|---:|---|
| Full Backend | 43 | 0 | PASS |
| Forecast Logic | 6 | 0 | PASS |
| Rain Rules | 15 | 0 | PASS |

## 3. Heat Rule Boundary Test Results

| Temperature | Expected Result | Actual Result | Status |
|---|---|---|---|
| 30°C | OK | OK | PASS |
| 32.9°C | OK | OK | PASS |
| 33°C | Mag-ingat | Mag-ingat | PASS |
| 38°C | Mag-ingat | Mag-ingat | PASS |
| 41.9°C | Mag-ingat | Mag-ingat | PASS |
| 42°C | Delikado | Delikado | PASS |
| 44°C | Delikado | Delikado | PASS |
| No temperature | None | None | PASS |

**Heat Rule Result: 8/8 PASSED**

## 4. Bug Reports

No failures were reported in the supplied test results.

No bug issues were required based on these results.

If a failure is discovered during additional testing, a GitHub issue must be created using the Bug Report template, and the responsible owner must be tagged or assigned and notified.

## 5. Overall Test Result

| Test Area | Result |
|---|---|
| Forecast API | PASS |
| Forecast Logic | PASS |
| Rain Rules | PASS |
| Heat Rules | PASS |

**Overall Result: PASS**

All recorded local automated tests passed with zero failures. The manual forecast API check returned a successful seven-day forecast, and all eight recorded heat boundary tests passed.