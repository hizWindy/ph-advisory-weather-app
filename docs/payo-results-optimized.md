# Payo run results – Week 2 (Ticket #59)

**Started:** 2026-12-10 11:56:49 (Asia/Manila, UTC+08:00)  
**Last updated:** 2026-12-10 11:59:27 (Asia/Manila, UTC+08:00)  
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
| Average time per completed call | 2.21s |
| Average time per attempted call (including errors) | 2.21s |
| Average AI call time | 2.21s |
| Average backup-path call time | N/A |

> Each elapsed time measures the complete synchronous `make_payo()` call, including model initialization, request time, validation, and local fallback work. Inter-request pacing is excluded.
> These sample facts are illustrative test fixtures, not live weather forecasts. A backup output is a successful application response but not a successful AI generation.

## Per-sample results

### Case 01 – Mag-ingat heat with low rain chances (taglish)

- **Status:** completed
- **Elapsed time:** 4.71s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, need mo mag-ingat sa init, kaya magdala ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan mula 8 AM hanggang 4 PM, kaya yung init ang mas kailangan mong bantayan.

### Case 01 – Mag-ingat heat with low rain chances (english)

- **Status:** completed
- **Elapsed time:** 1.15s
- **Message source:** `ai`

**Payo:**

> Based on the heat level, take care today, so bring water and stay in the shade when you're outside. The chance of rain stays low through the afternoon, so the heat is the thing to watch out for.

### Case 02 – Rain chance is high at departure, then lower later (taglish)

- **Status:** completed
- **Elapsed time:** 4.07s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan pag-alis mo ng 5 PM, kaya magdala ka ng payong. Bumababa naman ang chance mamayang 7 PM, pero magdala ka pa rin ng payong kasi hindi ibig sabihin nun na wala nang ulan.

### Case 02 – Rain chance is high at departure, then lower later (english)

- **Status:** completed
- **Elapsed time:** 2.98s
- **Message source:** `ai`

**Payo:**

> The chance of rain is high around your 5 PM departure, so bring an umbrella. Keep it handy before you head out, since rain may start as you leave.

### Case 03 – High rain chances throughout the day (taglish)

- **Status:** completed
- **Elapsed time:** 1.79s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan dito sa Cebu buong araw, kaya magdala ka ng payong o kapote bago ka lumabas. Kung may lakad ka, mas mabuting planuhin mo na may dala kang panangga sa ulan mula umaga hanggang gabi.

### Case 03 – High rain chances throughout the day (english)

- **Status:** completed
- **Elapsed time:** 2.33s
- **Message source:** `ai`

**Payo:**

> Rain chances stay high for most of the day in Cebu, peaking around 12 PM, so it's a good idea to bring an umbrella or raincoat before heading out. Since the heat level is fine, you can focus on keeping your things dry rather than worrying about the sun.

### Case 04 – Delikado heat with no hourly rain data (taglish)

- **Status:** completed
- **Elapsed time:** 2.53s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, delikado ang init ngayon, kaya iwasan mo muna ang lumabas kung hindi naman kailangan. Kung may talagang kailangan kang puntahan sa labas, magdala ka ng maraming tubig at payong pang-lilim.

### Case 04 – Delikado heat with no hourly rain data (english)

- **Status:** completed
- **Elapsed time:** 1.04s
- **Message source:** `ai`

**Payo:**

> Heat is the main concern in Davao today, so try to avoid going outside unless you really need to. If you do have to head out, bring plenty of water and use an umbrella for shade while you walk.

### Case 05 – Low rain chance at departure, higher at return (taglish)

- **Status:** completed
- **Elapsed time:** 1.14s
- **Message source:** `ai`

**Payo:**

> Okay naman ang alis mo ng 7 AM kasi mababa lang ang chance ng ulan. Kaso mataas ang chance ng ulan pag-uwi mo ng 5 PM, kaya magdala ka ng payong.

### Case 05 – Low rain chance at departure, higher at return (english)

- **Status:** completed
- **Elapsed time:** 0.99s
- **Message source:** `ai`

**Payo:**

> Your 7 AM departure looks fine since the chance of rain is low. But rain is much more likely on your way home at 5 PM, so bring an umbrella.

### Case 06 – High rain chance in the morning, lower at return (taglish)

- **Status:** completed
- **Elapsed time:** 3.48s
- **Message source:** `ai`

**Payo:**

> Mataas ang chance ng ulan pag-alis mo ng 7 AM, kaya magdala ka na ng payong bago ka umalis. Mas mababa na lang ang chance pag-uwi mo ng 5 PM, kaya hindi mo na masyadong kailangan ipag-alala ang ulan pauwi.

### Case 06 – High rain chance in the morning, lower at return (english)

- **Status:** completed
- **Elapsed time:** 1.11s
- **Message source:** `ai`

**Payo:**

> Your 7 AM departure has a high chance of rain, so bring an umbrella or raincoat before you head out. By 5 PM, the chance drops to 20%, so your trip home should be much drier.

### Case 07 – Mag-ingat heat with scheduled travel times (taglish)

- **Status:** completed
- **Elapsed time:** 1.28s
- **Message source:** `ai`

**Payo:**

> Based sa heat level, need mo mag-ingat, kaya magdala ka ng tubig at sumilong sa lilim kapag nasa labas ka. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwi mo ng 3 PM, kaya yung init ang mas need mong bantayan.

### Case 07 – Mag-ingat heat with scheduled travel times (english)

- **Status:** completed
- **Elapsed time:** 1.30s
- **Message source:** `ai`

**Payo:**

> Since the heat level is "Mag-ingat," bring water and stay in the shade when you're outside. Rain is unlikely for your 10 AM leave and 3 PM return, with only a low chance of around 10% to 15%, so the heat is the main thing to watch today.

### Case 08 – Very high rain chance during the return trip (taglish)

- **Status:** completed
- **Elapsed time:** 1.01s
- **Message source:** `ai`

**Payo:**

> Okay naman ang alis mo ng 8 AM kasi 25% lang ang chance ng ulan. Pero sobrang taas ng chance umulan sa uwi mo ng 6 PM, kaya magdala ka ng payong o kapote.

### Case 08 – Very high rain chance during the return trip (english)

- **Status:** completed
- **Elapsed time:** 1.41s
- **Message source:** `ai`

**Payo:**

> Your 8 AM departure looks fine since the chance of rain is low. But rain is very likely by your 6 PM return, so bring an umbrella or raincoat for the trip home.

### Case 09 – Laundry planning (taglish)

- **Status:** completed
- **Elapsed time:** 3.14s
- **Message source:** `ai`

**Payo:**

> Mababa lang ang chance ng ulan sa umaga at tanghali, pero tumataas ito simula 3 PM at mataas na pagdating ng 5 PM. Kaya kung lalabas ka sa hapon, magdala ka ng payong, o tapusin mo muna ang mga gawain sa labas bago mag-3 PM.

### Case 09 – Laundry planning (english)

- **Status:** completed
- **Elapsed time:** 2.70s
- **Message source:** `ai`

**Payo:**

> Rain chances stay low through the morning but climb in the afternoon, reaching a higher chance by 3 PM and even more by 5 PM. If you'll be out later in the day, bring an umbrella and try to finish outdoor errands before 3 PM.

### Case 10 – Farm or outdoor work with later rain (taglish)

- **Status:** completed
- **Elapsed time:** 3.22s
- **Message source:** `ai`

**Payo:**

> Mababa pa ang chance ng ulan hanggang tanghali, pero tumataas na ito mula 2 PM at mataas na pagsapit ng 4 PM. Kaya kung may gawain ka sa labas, mas maganda na tapusin mo ito bago mag-2 PM, o magdala ka ng payong kung hapon ka pa lalabas.

### Case 10 – Farm or outdoor work with later rain (english)

- **Status:** completed
- **Elapsed time:** 2.72s
- **Message source:** `ai`

**Payo:**

> The chance of rain stays low in the morning but climbs a lot by 4 PM. If you'll be out in the afternoon, bring an umbrella or finish outdoor errands before 2 PM.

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
