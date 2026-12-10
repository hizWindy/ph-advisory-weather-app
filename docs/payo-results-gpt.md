# Payo run results – Week 2 (Ticket #59)

**Started:** 2026-12-10 11:41:57 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-10 11:44:30 (Asia/Manila, UTC+08:00)  
**Run status:** Completed  
**Completed outputs:** 20/20  
**AI outputs:** 20  
**Backup outputs:** 0  
**Errors without an output:** 0

## Summary

| Metric | Result |
|---|---:|
| Planned outputs | 20 |
| Completed outputs | 20 |
| `message_source: ai` | 20 |
| `message_source: backup` | 0 |
| Failed calls without a returned payo | 0 |
| Average time per completed call | 1.94s |
| Average time per attempted call (including errors) | 1.94s |
| Average AI call time | 1.94s |
| Average backup-path call time | N/A |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 01 – Mag-ingat heat with low rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 4.79s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa Manila mula umaga hanggang hapon. Based sa heat level, need mo mag-ingat, kaya magdala ng tubig at lumilim kapag nasa labas.

### Case 01 – Mag-ingat heat with low rain chances (english)

- **Status:** completed
- **Elapsed time:** 3.34s
- **Message source:** `ai`

**Payo:**

> The chance of rain stays low during the listed hours, with a slight increase around noon and 2 PM. Based on the heat level, bring water and stay in the shade when you’re outdoors.

### Case 02 – Rain chance is high at departure, then lower later (taglish)

- **Status:** completed
- **Elapsed time:** 1.63s
- **Message source:** `ai`

**Payo:**

> Mas mataas ang chance ng ulan sa alis mo ng 5 PM, at tumataas ito mula hapon. Magdala ka ng payong para handa ka sa biyahe.

### Case 02 – Rain chance is high at departure, then lower later (english)

- **Status:** completed
- **Elapsed time:** 1.37s
- **Message source:** `ai`

**Payo:**

> The chance of rain is high when you leave at 5 PM, after rising through the afternoon. Bring an umbrella for your trip.

### Case 03 – High rain chances throughout the day (taglish)

- **Status:** completed
- **Elapsed time:** 1.39s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa Cebu buong araw, na pinakamataas bandang 12 PM. Magdala ka ng payong o kapote kung lalabas ka.

### Case 03 – High rain chances throughout the day (english)

- **Status:** completed
- **Elapsed time:** 1.45s
- **Message source:** `ai`

**Payo:**

> Rain is likely throughout the day in Cebu, with the chance staying high from 6 AM to 6 PM. Bring an umbrella or raincoat when going out.

### Case 04 – Delikado heat with no hourly rain data (taglish)

- **Status:** completed
- **Elapsed time:** 1.51s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, delikado ang init ngayon kaya iwasan munang lumabas kung hindi kailangan. Kung kailangan talagang lumabas, magdala ng tubig at gumamit ng payong bilang panangga sa araw.

### Case 04 – Delikado heat with no hourly rain data (english)

- **Status:** completed
- **Elapsed time:** 1.43s
- **Message source:** `ai`

**Payo:**

> Based on the heat level, it is dangerous outside today, so avoid going out unless necessary. If you really need to go out, bring water and use an umbrella for shade.

### Case 05 – Low rain chance at departure, higher at return (taglish)

- **Status:** completed
- **Elapsed time:** 2.06s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa alis mo ng 7 AM, pero mas mataas ito sa uwian mo ng 5 PM. Magdala ka ng payong para handa ka sa pag-uwi.

### Case 05 – Low rain chance at departure, higher at return (english)

- **Status:** completed
- **Elapsed time:** 1.55s
- **Message source:** `ai`

**Payo:**

> Your 7 AM departure has a low chance of rain, but rain is more likely when you return at 5 PM. Bring an umbrella for the trip home.

### Case 06 – High rain chance in the morning, lower at return (taglish)

- **Status:** completed
- **Elapsed time:** 1.56s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan sa alis mo ng 7 AM, pero mas mababa na ito sa uwian mo ng 5 PM. Magdala ka pa rin ng payong para handa ka sa pag-alis.

### Case 06 – High rain chance in the morning, lower at return (english)

- **Status:** completed
- **Elapsed time:** 1.65s
- **Message source:** `ai`

**Payo:**

> There’s a high chance of rain when you leave at 7 AM, but it will be lower by your return at 5 PM. Bring an umbrella for your morning trip.

### Case 07 – Mag-ingat heat with scheduled travel times (taglish)

- **Status:** completed
- **Elapsed time:** 1.68s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa alis mo ng 10 AM at bahagyang mas mataas sa uwian mong 3 PM. Based sa heat level, magdala ka ng tubig at lumilim kapag nasa labas.

### Case 07 – Mag-ingat heat with scheduled travel times (english)

- **Status:** completed
- **Elapsed time:** 1.45s
- **Message source:** `ai`

**Payo:**

> The chance of rain is low at your 10 AM departure and still low at your 3 PM return. Based on the heat level, bring water and stay in the shade when you’re outdoors.

### Case 08 – Very high rain chance during the return trip (taglish)

- **Status:** completed
- **Elapsed time:** 1.73s
- **Message source:** `ai`

**Payo:**

> Mababa ang chance ng ulan sa alis mo ng 8 AM, pero sobrang taas nito sa uwian mong 6 PM. Magdala ka ng payong o kapote para handa sa pag-uwi.

### Case 08 – Very high rain chance during the return trip (english)

- **Status:** completed
- **Elapsed time:** 1.42s
- **Message source:** `ai`

**Payo:**

> Your 8 AM departure has a low chance of rain, but rain is very likely by your 6 PM return. Bring an umbrella or raincoat for the trip home.

### Case 09 – Laundry planning (taglish)

- **Status:** completed
- **Elapsed time:** 2.99s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa umaga, pero tumataas ito mula hapon hanggang 5 PM. Magdala ka ng payong kung lalabas ka mamayang hapon.

### Case 09 – Laundry planning (english)

- **Status:** completed
- **Elapsed time:** 1.37s
- **Message source:** `ai`

**Payo:**

> The chance of rain is low in the morning but increases from the afternoon into the evening. Bring an umbrella if you’ll be out later in the day.

### Case 10 – Farm or outdoor work with later rain (taglish)

- **Status:** completed
- **Elapsed time:** 2.97s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa umaga, pero tumataas ito mula 2 PM at mas mataas na pagsapit ng 4 PM. Magdala ka ng payong kung lalabas ka sa hapon.

### Case 10 – Farm or outdoor work with later rain (english)

- **Status:** completed
- **Elapsed time:** 1.43s
- **Message source:** `ai`

**Payo:**

> The chance of rain is low in the morning but rises by 4 PM. Bring an umbrella if you’ll be out later in the day.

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
