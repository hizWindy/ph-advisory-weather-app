# Ticket #83 GPT live

**Started:** 2026-12-14 16:39:12 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-14 16:40:09 (Asia/Manila, UTC+08:00)  
**Run status:** Completed  
**Completed outputs:** 8/8  
**AI outputs:** 8  
**Backup outputs:** 0  
**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 8 |
| Completed outputs | 8 |
| `message_source: ai` | 8 |
| `message_source: backup` | 0 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 1.86s |
| Average time per attempted call (including errors) | 1.86s |
| Average AI call time | 1.86s |
| Average backup-path call time | N/A |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 11 – Alis-Uwi: below threshold at departure, rainy at return (taglish)

- **Status:** completed
- **Elapsed time:** 3.73s
- **Message source:** `ai`

**Payo:**

> May 59% chance ng ulan sa alis mo ng 7 AM at 60% sa uwian mo ng 6 PM. Magdala ka ng payong para sa pag-uwi.

### Case 11 – Alis-Uwi: below threshold at departure, rainy at return (english)

- **Status:** completed
- **Elapsed time:** 1.51s
- **Message source:** `ai`

**Payo:**

> There is a 59% chance of rain when you leave at 7 AM and a 60% chance on your 6 PM trip home. Bring an umbrella for later.

### Case 12 – Alis-Uwi: rainy departure, lower return with exact minutes (taglish)

- **Status:** completed
- **Elapsed time:** 1.56s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa alis mo ng 7:30 AM, pero mas mababa sa uwian mo ng 6:15 PM. Magdala ka ng payong sa pag-alis.

### Case 12 – Alis-Uwi: rainy departure, lower return with exact minutes (english)

- **Status:** completed
- **Elapsed time:** 1.47s
- **Message source:** `ai`

**Payo:**

> Rain is likely when you leave at 7:30 AM but less likely on your 6:15 PM trip home. Bring an umbrella for your departure.

### Case 13 – Alis-Uwi: both trips rainy with cautious heat (taglish)

- **Status:** completed
- **Elapsed time:** 1.62s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa alis mo ng 8 AM at sa uwian mo ng 5 PM, kaya magdala ka ng payong. Magbaon din ng tubig at lumilim kapag nasa labas.

### Case 13 – Alis-Uwi: both trips rainy with cautious heat (english)

- **Status:** completed
- **Elapsed time:** 1.55s
- **Message source:** `ai`

**Payo:**

> Rain is likely for both your 8 AM departure and 5 PM trip home, so bring an umbrella. Bring water and stay in the shade because of the heat.

### Case 14 – Alis-Uwi: return forecast unavailable (taglish)

- **Status:** completed
- **Elapsed time:** 1.78s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa alis mo ng 7 AM, kaya magdala ka ng payong. Wala pang rain forecast sa uwian mo ng 6 PM, kaya i-check ulit bago bumiyahe.

### Case 14 – Alis-Uwi: return forecast unavailable (english)

- **Status:** completed
- **Elapsed time:** 1.65s
- **Message source:** `ai`

**Payo:**

> Rain is likely when you leave at 7 AM, so bring an umbrella. Rain data for your 6 PM trip home is unavailable, so check again before travelling.

## Review notes

| Case | Language | Naturalness (1–5) | Factual accuracy (1–5) | Reviewer notes |
|---|---|---:|---:|---|
| 11 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 11 | english | _Pending_ | _Pending_ | _Pending_ |
| 12 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 12 | english | _Pending_ | _Pending_ | _Pending_ |
| 13 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 13 | english | _Pending_ | _Pending_ | _Pending_ |
| 14 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 14 | english | _Pending_ | _Pending_ | _Pending_ |

## Reviewer sign-off

- [ ] Angela completed the quality check and linked her review.
- [ ] Khair reviewed the run results.
- [ ] Any unnatural or factually incorrect payos were documented for follow-up.

## Notes

- One case is called twice: once with `language: taglish` and once with `language: english`.
- `message_source` is taken from the actual `make_payo()` return value.
- Per-call elapsed time includes the real function's AI attempt and/or backup handling.
- The runner does not invent or fill missing outputs. Errors are recorded as errors.
