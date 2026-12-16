# Ticket #84 offline backup verification (strict #72 base)

**Started:** 2026-12-14 15:33:00 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-14 15:33:00 (Asia/Manila, UTC+08:00)  
**Run status:** Completed  
**Completed outputs:** 10/10  
**AI outputs:** 0  
**Backup outputs:** 10  
**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 10 |
| Completed outputs | 10 |
| `message_source: ai` | 0 |
| `message_source: backup` | 10 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 0.00s |
| Average time per attempted call (including errors) | 0.00s |
| Average AI call time | N/A |
| Average backup-path call time | 0.00s |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 01 – Mag-ingat heat with low rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa mga oras na nakalista, pero silipin mo pa rin ang forecast bago umalis.

### Case 01 – Mag-ingat heat with low rain chances (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Be cautious of the heat today; bring water and use an umbrella for shade when you're outdoors. The chance of rain is low today, but check the latest forecast before heading out.

### Case 04 – Delikado heat with no hourly rain data (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Based sa heat level, delikado ang init ngayon, kaya 'wag ka muna lumabas kung hindi kailangan; kung kailangan talaga, mag-baon ka ng tubig at gumamit ng payong para may lilim habang naglalakad. Walang available na rain forecast ngayon, kaya silipin mo ulit bago bumiyahe.

### Case 04 – Delikado heat with no hourly rain data (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> It's dangerously hot out today, so avoid going out unless absolutely necessary; if you do, bring water and use an umbrella for shade. There isn't enough rain-forecast information right now, so check the latest forecast before heading out.

### Case 07 – Mag-ingat heat with scheduled travel times (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwian mo ng 3 PM, pero silipin mo pa rin ang forecast bago umalis.

### Case 07 – Mag-ingat heat with scheduled travel times (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Be cautious of the heat today; bring water and use an umbrella for shade when you're outdoors. Rain chances are low for both your 10 AM departure and 3 PM trip home, but check the forecast before heading out.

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

### Case 15 – Delikado heat with contrasting travel rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> Based sa heat level, delikado ang init ngayon, kaya 'wag ka muna lumabas kung hindi kailangan; kung kailangan talaga, mag-baon ka ng tubig at gumamit ng payong para may lilim habang naglalakad. Mataas ang chance ng ulan sa alis mo ng 7:30 AM, pero mas mababa na lang sa uwian mo ng 6:15 PM; magdala ka pa rin ng payong sa pag-alis.

### Case 15 – Delikado heat with contrasting travel rain chances (english)

- **Status:** completed
- **Elapsed time:** 0.00s
- **Message source:** `backup`
- **Fallback / warning log:** `AI payo attempt failed for model anthropic/claude-haiku-5.5 (PayoConfigurationError): OPENROUTER_API_KEY is missing. Add it to <verification-repo>/backend/.env; do not hardcode it. | Using local backup after AI attempts`

**Payo:**

> It's dangerously hot out today, so avoid going out unless absolutely necessary; if you do, bring water and use an umbrella for shade. Rain is more likely when you leave at 7:30 AM, so bring an umbrella; the chance is lower by your 6:15 PM trip home.

## Review notes

| Case | Language | Naturalness (1–5) | Factual accuracy (1–5) | Reviewer notes |
|---|---|---:|---:|---|
| 01 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 01 | english | _Pending_ | _Pending_ | _Pending_ |
| 04 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 04 | english | _Pending_ | _Pending_ | _Pending_ |
| 07 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 07 | english | _Pending_ | _Pending_ | _Pending_ |
| 13 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 13 | english | _Pending_ | _Pending_ | _Pending_ |
| 15 | taglish | _Pending_ | _Pending_ | _Pending_ |
| 15 | english | _Pending_ | _Pending_ | _Pending_ |

## Reviewer sign-off

- [ ] Angela completed the quality check and linked her review.
- [ ] Khair reviewed the run results.
- [ ] Any unnatural or factually incorrect payos were documented for follow-up.

## Notes

- One case is called twice: once with `language: taglish` and once with `language: english`.
- `message_source` is taken from the actual `make_payo()` return value.
- Per-call elapsed time includes the real function's AI attempt and/or backup handling.
- The runner does not invent or fill missing outputs. Errors are recorded as errors.
