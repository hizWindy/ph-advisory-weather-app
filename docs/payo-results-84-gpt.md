# Ticket #84 GPT live

**Started:** 2026-12-15 09:49:58 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-15 09:51:19 (Asia/Manila, UTC+08:00)  
**Run status:** Completed  
**Completed outputs:** 10/10  
**AI outputs:** 10  
**Backup outputs:** 0  
**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 10 |
| Completed outputs | 10 |
| `message_source: ai` | 10 |
| `message_source: backup` | 0 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 2.69s |
| Average time per attempted call (including errors) | 2.69s |
| Average AI call time | 2.69s |
| Average backup-path call time | N/A |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 01 – Mag-ingat heat with low rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 5.94s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan mula 8 AM hanggang 4 PM sa Manila. Based sa heat level, magbaon ng tubig at lumilim kapag nasa labas.

### Case 01 – Mag-ingat heat with low rain chances (english)

- **Status:** completed
- **Elapsed time:** 2.49s
- **Message source:** `ai`

**Payo:**

> The chance of rain stays low from 8 AM through 4 PM in Manila. Since the heat calls for caution, bring water and stay in the shade when you’re outside.

### Case 04 – Delikado heat with no hourly rain data (taglish)

- **Status:** completed
- **Elapsed time:** 2.31s
- **Message source:** `ai`

**Payo:**

> Walang available na rain forecast ngayon. Delikado ang init, kaya iwasan ang hindi kailangang paglabas at magbaon ng tubig at payong kung kailangan talagang bumiyahe.

### Case 04 – Delikado heat with no hourly rain data (english)

- **Status:** completed
- **Elapsed time:** 5.13s
- **Message source:** `ai`

**Payo:**

> The heat is dangerous, so avoid going outside unless it’s necessary. If you need to go out, bring water and use an umbrella for shade.

### Case 07 – Mag-ingat heat with scheduled travel times (taglish)

- **Status:** completed
- **Elapsed time:** 2.36s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwian mo ng 3 PM. Based sa heat level, magbaon ka ng tubig at lumilim kapag nasa labas.

### Case 07 – Mag-ingat heat with scheduled travel times (english)

- **Status:** completed
- **Elapsed time:** 2.47s
- **Message source:** `ai`

**Payo:**

> The chance of rain is low for your 10 AM departure and 3 PM return. Since the heat calls for caution, bring water and stay in the shade when you’re outside.

### Case 13 – Alis-Uwi: both trips rainy with cautious heat (taglish)

- **Status:** completed
- **Elapsed time:** 1.44s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa alis mo ng 8 AM at sa uwian mo ng 5 PM, kaya magdala ka ng payong. Magbaon din ng tubig at lumilim kapag nasa labas dahil kailangan mong mag-ingat sa init.

### Case 13 – Alis-Uwi: both trips rainy with cautious heat (english)

- **Status:** completed
- **Elapsed time:** 1.35s
- **Message source:** `ai`

**Payo:**

> Rain is likely for both your 8 AM departure and 5 PM trip home, so bring an umbrella or raincoat. Bring water and stay in the shade because of the heat.

### Case 15 – Delikado heat with contrasting travel rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 1.70s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa alis mo ng 7:30 AM, pero mas mababa sa uwian mo ng 6:15 PM, kaya magdala ng payong. Delikado ang init kaya iwasan ang hindi kailangang paglabas, at magbaon ng tubig kung kailangan bumiyahe.

### Case 15 – Delikado heat with contrasting travel rain chances (english)

- **Status:** completed
- **Elapsed time:** 1.69s
- **Message source:** `ai`

**Payo:**

> Rain is likely at your 7:30 AM departure but less likely on your 6:15 PM trip home, so bring an umbrella for the morning. Because of the dangerous heat, avoid unnecessary outdoor activity and bring water if you must travel.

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
