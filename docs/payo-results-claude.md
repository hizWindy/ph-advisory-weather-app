# Payo run results – Week 2 (Ticket #59)

**Started:** 2026-12-10 11:48:40 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-10 11:51:14 (Asia/Manila, UTC+08:00)  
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
| Average time per completed call | 1.98s |
| Average time per attempted call (including errors) | 1.98s |
| Average AI call time | 1.98s |
| Average backup-path call time | N/A |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 01 – Mag-ingat heat with low rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 3.43s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, need mo mag-ingat sa init, kaya magdala ka ng tubig at magpahinga sa lilim kapag nasa labas ka. Mababa lang ang chance ng ulan buong araw, kaya ang init talaga ang dapat mong bantayan.

### Case 01 – Mag-ingat heat with low rain chances (english)

- **Status:** completed
- **Elapsed time:** 1.15s
- **Message source:** `ai`

**Payo:**

> Based on the heat level, you need to be careful today, so bring water and stay in the shade when you're outside. The chance of rain stays low through the afternoon, so the heat is what you should watch out for.

### Case 02 – Rain chance is high at departure, then lower later (taglish)

- **Status:** completed
- **Elapsed time:** 2.69s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan pag-alis mo ng 5 PM, kaya magdala ka ng payong. Kung kaya mo namang maghintay, mas mababa na lang ang chance ng ulan mamayang 7 PM.

### Case 02 – Rain chance is high at departure, then lower later (english)

- **Status:** completed
- **Elapsed time:** 2.91s
- **Message source:** `ai`

**Payo:**

> The chance of rain is high around your 5 PM departure, so it's quite possible you'll get rained on as you head out. Bring an umbrella with you so you're ready before you leave.

### Case 03 – High rain chances throughout the day (taglish)

- **Status:** completed
- **Elapsed time:** 1.33s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan dito sa Cebu buong araw, kasi halos 70 to 85 percent ang nakikita sa forecast. Magdala ka ng payong o kapote bago ka lumabas, para hindi ka mabasa.

### Case 03 – High rain chances throughout the day (english)

- **Status:** completed
- **Elapsed time:** 2.25s
- **Message source:** `ai`

**Payo:**

> Rain chances stay high for most of the day in Cebu, peaking around 12 PM. Since the heat level is OK, the main thing to plan for is rain, so keep an umbrella or raincoat with you when heading out.

### Case 04 – Delikado heat with no hourly rain data (taglish)

- **Status:** completed
- **Elapsed time:** 2.23s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, delikado ang init ngayon sa Davao, kaya iwasan muna ang paglabas kung hindi naman kailangan. Kung kailangan mo talagang lumabas, magdala ka ng tubig at payong para may lilim ka habang naglalakad.

### Case 04 – Delikado heat with no hourly rain data (english)

- **Status:** completed
- **Elapsed time:** 1.13s
- **Message source:** `ai`

**Payo:**

> Heat is the main concern in Davao today, so try to stay indoors as much as you can and only go out if you really need to. If you do head out, bring water and use an umbrella for shade.

### Case 05 – Low rain chance at departure, higher at return (taglish)

- **Status:** completed
- **Elapsed time:** 1.18s
- **Message source:** `ai`

**Payo:**

> Okay naman ang alis mo ng 7 AM kasi mababa lang ang chance ng ulan. Pero mas mataas ang chance ng ulan sa uwi mo ng 5 PM, kaya magdala ka ng payong.

### Case 05 – Low rain chance at departure, higher at return (english)

- **Status:** completed
- **Elapsed time:** 1.05s
- **Message source:** `ai`

**Payo:**

> Your 7 AM departure looks fine since the chance of rain is low. But rain is more likely on your way home at 5 PM, so bring an umbrella.

### Case 06 – High rain chance in the morning, lower at return (taglish)

- **Status:** completed
- **Elapsed time:** 1.36s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan pagka-alis mo ng 7 AM, kaya magdala ka ng payong o kapote. Mas mababa na lang ang chance pag-uwi mo ng 5 PM, kaya okay naman ang biyahe pauwi.

### Case 06 – High rain chance in the morning, lower at return (english)

- **Status:** completed
- **Elapsed time:** 1.37s
- **Message source:** `ai`

**Payo:**

> Your 7 AM departure has a high chance of rain, so bring an umbrella or raincoat before you head out. The chance drops to 20% by your 5 PM return, so the trip back should be much drier.

### Case 07 – Mag-ingat heat with scheduled travel times (taglish)

- **Status:** completed
- **Elapsed time:** 1.47s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya magdala ka ng tubig at umiwas sa direktang init kapag nasa labas ka. Mababa lang ang chance ng ulan mula alis mo ng 10 AM hanggang uwi mo ng 3 PM, kaya hindi na kailangan ng payong sa biyahe mo.

### Case 07 – Mag-ingat heat with scheduled travel times (english)

- **Status:** completed
- **Elapsed time:** 1.91s
- **Message source:** `ai`

**Payo:**

> Based on the heat level, take care today, so bring water and stay in the shade when you're outside. The chance of rain is low for your 10 AM departure and 3 PM return, so the heat is the bigger thing to watch.

### Case 08 – Very high rain chance during the return trip (taglish)

- **Status:** completed
- **Elapsed time:** 1.13s
- **Message source:** `ai`

**Payo:**

> Okay naman ang alis mo ng 8 AM kasi mababa lang ang chance ng ulan. Pero sobrang taas ng chance umulan sa uwi mo ng 6 PM, kaya magdala ka ng payong o kapote.

### Case 08 – Very high rain chance during the return trip (english)

- **Status:** completed
- **Elapsed time:** 1.34s
- **Message source:** `ai`

**Payo:**

> Your 8 AM departure has a fairly low chance of rain, but rain becomes much more likely by your 6 PM return, so bring an umbrella or raincoat for the trip home. The heat is fine today, so the rain is the thing to plan around.

### Case 09 – Laundry planning (taglish)

- **Status:** completed
- **Elapsed time:** 3.84s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan hanggang bandang 1 PM, pero tumataas na ito simula 3 PM at mataas na pagsapit ng 5 PM. Kaya kung may lakad o gawain ka sa labas sa hapon, magdala ka na ng payong at tapusin mo na agad ang mga iyon bago mag-3 PM.

### Case 09 – Laundry planning (english)

- **Status:** completed
- **Elapsed time:** 2.39s
- **Message source:** `ai`

**Payo:**

> The chance of rain is low in the morning but climbs by 3 PM and is much higher around 5 PM. Keep an umbrella handy for the afternoon, especially if you'll be out after 3 PM.

### Case 10 – Farm or outdoor work with later rain (taglish)

- **Status:** completed
- **Elapsed time:** 2.83s
- **Message source:** `ai`

**Payo:**

> Mababa pa ang chance ng ulan sa umaga at tanghali, pero mas tumataas ito pagsapit ng hapon, kaya tapusin mo nang maaga ang mga lakad sa labas. Kung may lakad ka pa mamayang 4 PM, magdala ka ng payong.

### Case 10 – Farm or outdoor work with later rain (english)

- **Status:** completed
- **Elapsed time:** 2.67s
- **Message source:** `ai`

**Payo:**

> The chance of rain stays low through the morning and noon, then climbs in the afternoon, reaching 65% by 4 PM. If you'll be out later in the day, bring an umbrella, or finish any outdoor errands before the afternoon rain chance rises.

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
