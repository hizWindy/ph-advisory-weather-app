# Credit recovery verification

**Started:** 2026-12-15 13:23:23 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-15 13:23:43 (Asia/Manila, UTC+08:00)  
**Run status:** Completed  
**Completed outputs:** 2/2  
**AI outputs:** 2  
**Backup outputs:** 0  
**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 2 |
| Completed outputs | 2 |
| `message_source: ai` | 2 |
| `message_source: backup` | 0 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 2.39s |
| Average time per attempted call (including errors) | 2.39s |
| Average AI call time | 2.39s |
| Average backup-path call time | N/A |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 11 – Alis-Uwi: below threshold at departure, rainy at return (taglish)

- **Status:** completed
- **Elapsed time:** 3.32s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa alis mo ng 7 AM, pero mataas na ang chance sa uwian mo ng 6 PM. Magdala ka ng payong para sa pag-uwi mo.

### Case 11 – Alis-Uwi: below threshold at departure, rainy at return (english)

- **Status:** completed
- **Elapsed time:** 1.46s
- **Message source:** `ai`

**Payo:**

> There is a 59% chance of rain when you leave at 7 AM, which is below the rainy threshold but not a guarantee of dry weather. The chance rises to 60% on your 6 PM trip home, so bring an umbrella for the way back.

## Review notes

| Case | Language | Naturalness (1–5) | Factual accuracy (1–5) | Reviewer notes |
|---|---|---:|---:|---|
| 11 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 11 | english | _Pending_ | _Pending_ | _Pending_ |

## Reviewer sign-off

- [ ] Angela completed the quality check and linked her review.
- [ ] Khair reviewed the run results.
- [ ] Any unnatural or factually incorrect payos were documented for follow-up.

## Notes

- One case is called twice: once with `language: taglish` and once with `language: english`.
- `message_source` is taken from the actual `make_payo()` return value.
- Per-call elapsed time includes the real function's AI attempt and/or backup handling.
- The runner does not invent or fill missing outputs. Errors are recorded as errors.
