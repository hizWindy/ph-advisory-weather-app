# Ticket #83 offline backup verification (strict #72 base)

**Started:** 2026-12-14 15:32:59 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-14 15:32:59 (Asia/Manila, UTC+08:00)  
**Run status:** Completed  
**Completed outputs:** 8/8  
**AI outputs:** 0  
**Backup outputs:** 8  
**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 8 |
| Completed outputs | 8 |
| `message_source: ai` | 0 |
| `message_source: backup` | 8 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 0.00s |
| Average time per attempted call (including errors) | 0.00s |
| Average AI call time | N/A |
| Average backup-path call time | 0.00s |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 11 – Alis-Uwi: below threshold at departure, rainy at return (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Okay naman ang init today. 59% ang chance ng ulan sa alis mo ng 7 AM at 60% sa uwian mo ng 6 PM, kaya magdala ka ng payong.

### Case 11 – Alis-Uwi: below threshold at departure, rainy at return (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> The heat should be manageable today. The rain chance is 59% for your 7 AM departure and 60% for your 6 PM trip home, so bring an umbrella.

### Case 12 – Alis-Uwi: rainy departure, lower return with exact minutes (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan sa alis mo ng 7:30 AM, pero mas mababa na lang sa uwian mo ng 6:15 PM; magdala ka pa rin ng payong sa pag-alis.

### Case 12 – Alis-Uwi: rainy departure, lower return with exact minutes (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> The heat should be manageable today. Rain is more likely when you leave at 7:30 AM, so bring an umbrella; the chance is lower by your 6:15 PM trip home.

### Case 13 – Alis-Uwi: both trips rainy with cautious heat (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mataas ang chance ng ulan sa alis mo ng 8 AM at sa uwian mo ng 5 PM, kaya magdala ka ng payong o kapote.

### Case 13 – Alis-Uwi: both trips rainy with cautious heat (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Be cautious of the heat today; bring water and use an umbrella for shade when you're outdoors. Rain is likely for both your 8 AM departure and 5 PM trip home, so bring an umbrella or raincoat.

### Case 14 – Alis-Uwi: return forecast unavailable (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Okay naman ang init today. Mataas ang chance ng ulan sa pag-alis mo ng 7 AM, kaya magdala ka ng payong o kapote; wala pang rain forecast para sa uwian mo ng 6 PM, kaya i-check ulit bago bumiyahe.

### Case 14 – Alis-Uwi: return forecast unavailable (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> The heat should be manageable today. Rain is likely when you leave at 7 AM, so bring an umbrella or raincoat; rain data for your 6 PM trip home is unavailable, so check again before travelling.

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
