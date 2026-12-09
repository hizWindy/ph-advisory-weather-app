# Payo run results – Week 2 (Ticket #59)

-**Started:** 2026-12-08 09:42:47 (Asia/Manila, UTC+08:00)
-**Last updated:** 2026-12-08 09:43:56 (Asia/Manila, UTC+08:00)
-**Run status:** Completed
-**Completed outputs:** 20/20
-**AI outputs:** 0
-**Backup outputs:** 20
-**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 20 |
| Completed outputs | 20 |
| `message_source: ai` | 0 |
| `message_source: backup` | 20 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 0.37s |
| Average time per attempted call (including errors) | 0.37s |
| Average AI call time | N/A |
| Average backup-path call time | 0.37s |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 01 – Mag-ingat heat with low rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 2.66s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan today, pero silipin mo pa rin ang forecast bago umalis.

### Case 01 – Mag-ingat heat with low rain chances (english)

- **Status:** completed
- **Elapsed time:** 0.22s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Based on the heat level, take care, bring water, and stay in the shade when you're outside. The chance of rain is low today, but check the forecast again before heading out.

### Case 02 – Rain chance is high at departure, then lower later (taglish)

- **Status:** completed
- **Elapsed time:** 0.25s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan sa pag-alis mo ng 5 PM, kaya magdala ka ng payong o kapote.

### Case 02 – Rain chance is high at departure, then lower later (english)

- **Status:** completed
- **Elapsed time:** 0.58s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain when you leave at 5 PM, so bring an umbrella or raincoat.

### Case 03 – High rain chances throughout the day (taglish)

- **Status:** completed
- **Elapsed time:** 0.24s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan bandang 12 PM, kaya magdala ka ng payong o kapote kung lalabas ka.

### Case 03 – High rain chances throughout the day (english)

- **Status:** completed
- **Elapsed time:** 0.25s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain around 12 PM, so bring an umbrella or raincoat if you're going out.

### Case 04 – Delikado heat with no hourly rain data (taglish)

- **Status:** completed
- **Elapsed time:** 0.21s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Based sa heat level, delikado ang init ngayon, kaya 'wag ka muna lumabas kung hindi kailangan at mag-baon ka ng tubig kung lalabas. Walang available na rain forecast sa ngayon, kaya silipin mo ulit bago bumiyahe.

### Case 04 – Delikado heat with no hourly rain data (english)

- **Status:** completed
- **Elapsed time:** 0.20s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Based on the heat level, the heat is dangerous today, so stay indoors if you do not need to go out and bring water if you must. Rain forecast information is not available right now, so check it again before travelling.

### Case 05 – Low rain chance at departure, higher at return (taglish)

- **Status:** completed
- **Elapsed time:** 0.21s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan sa uwian mo ng 5 PM, kaya magdala ka ng payong o kapote.

### Case 05 – Low rain chance at departure, higher at return (english)

- **Status:** completed
- **Elapsed time:** 0.20s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain on your way home at 5 PM, so bring an umbrella or raincoat.

### Case 06 – High rain chance in the morning, lower at return (taglish)

- **Status:** completed
- **Elapsed time:** 0.23s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan sa pag-alis mo ng 7 AM, kaya magdala ka ng payong o kapote.

### Case 06 – High rain chance in the morning, lower at return (english)

- **Status:** completed
- **Elapsed time:** 0.24s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain when you leave at 7 AM, so bring an umbrella or raincoat.

### Case 07 – Mag-ingat heat with scheduled travel times (taglish)

- **Status:** completed
- **Elapsed time:** 0.21s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan today, pero silipin mo pa rin ang forecast bago umalis.

### Case 07 – Mag-ingat heat with scheduled travel times (english)

- **Status:** completed
- **Elapsed time:** 0.20s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Based on the heat level, take care, bring water, and stay in the shade when you're outside. The chance of rain is low today, but check the forecast again before heading out.

### Case 08 – Very high rain chance during the return trip (taglish)

- **Status:** completed
- **Elapsed time:** 0.33s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan sa uwian mo ng 6 PM, kaya magdala ka ng payong o kapote.

### Case 08 – Very high rain chance during the return trip (english)

- **Status:** completed
- **Elapsed time:** 0.23s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain on your way home at 6 PM, so bring an umbrella or raincoat.

### Case 09 – Laundry planning (taglish)

- **Status:** completed
- **Elapsed time:** 0.36s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan bandang 5 PM, kaya magdala ka ng payong o kapote kung lalabas ka.

### Case 09 – Laundry planning (english)

- **Status:** completed
- **Elapsed time:** 0.22s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain around 5 PM, so bring an umbrella or raincoat if you're going out.

### Case 10 – Farm or outdoor work with later rain (taglish)

- **Status:** completed
- **Elapsed time:** 0.20s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan bandang 4 PM, kaya magdala ka ng payong o kapote kung lalabas ka.

### Case 10 – Farm or outdoor work with later rain (english)

- **Status:** completed
- **Elapsed time:** 0.19s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo generation failed (NotFoundResponseError); using local backup.`

**Payo:**

> The heat level is okay today. There's a high chance of rain around 4 PM, so bring an umbrella or raincoat if you're going out.

## Review notes

| Case | Language | Naturalness (1–5) | Factual accuracy (1–5) | Reviewer notes |
|---|---|---:|---:|---|
| 01 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 01 | english | _Pending_ | _Pending_ | _Pending_ |
| 02 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 02 | english | _Pending_ | _Pending_ | _Pending_ |
| 03 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 03 | english | _Pending_ | _Pending_ | _Pending_ |
| 04 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 04 | english | _Pending_ | _Pending_ | _Pending_ |
| 05 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 05 | english | _Pending_ | _Pending_ | _Pending_ |
| 06 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 06 | english | _Pending_ | _Pending_ | _Pending_ |
| 07 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 07 | english | _Pending_ | _Pending_ | _Pending_ |
| 08 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 08 | english | _Pending_ | _Pending_ | _Pending_ |
| 09 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 09 | english | _Pending_ | _Pending_ | _Pending_ |
| 10 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 10 | english | _Pending_ | _Pending_ | _Pending_ |

## Reviewer sign-off

- [ ] Angela completed the quality check and linked her review.
- [ ] Khair reviewed the run results.
- [ ] Any unnatural or factually incorrect payos were documented for follow-up.

## Notes

- One case is called twice: once with `language: taglish` and once with `language: english`.
- `message_source` is taken from the actual `make_payo()` return value.
- Per-call elapsed time includes the real function's AI attempt and/or backup handling.
- The runner does not invent or fill missing outputs. Errors are recorded as errors.
