# OpenRouter model comparison – Ticket #30

**Generated:** 2026-12-02 11:30:46 (Asia/Manila)  
**Run:** 4 models × 5 Taglish samples = 20 planned calls  
**Successful calls:** 14/20  
**Failed calls:** 6/20  
**Request pacing:** 6.0s between requests; max attempts per sample: 2  
**Generation settings:** max output tokens 1024; reasoning effort `none`; temperature 0.2  
**Review status:** Preliminary assistant assessment added below; Khair and Fredelina sign-off is still pending.

> **Scoring note:** The ratings and per-sample notes marked “Preliminary assessment” are an independent editorial review of the outputs in this report. They are not ratings submitted by Khair or Fredelina and must not be presented as their approval.

## Models tested

Model IDs come from `OPENROUTER_MODELS` in `backend/.env` (or the script defaults). OpenRouter model availability, free quotas, and pricing can change; check each model page before rerunning.

| Model ID | Model-card link | Successful / planned |
|---|---|---:|
| `baidu/ernie-5.5-flash-preview:free` | [OpenRouter](https://openrouter.ai/baidu/ernie-5.5-flash-preview:free) | 4/5 |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | [OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b:free) | 5/5 |
| `nvidia/nemotron-3.5-lightning:free` | [OpenRouter](https://openrouter.ai/nvidia/nemotron-3.5-lightning:free) | 5/5 |
| `google/gemma-4-31b-it:free` | [OpenRouter](https://openrouter.ai/google/gemma-4-31b-it:free) | 0/5 |

## Run summary

| Model | Successful / 5 | Failed / 5 | Avg successful latency (s) | Avg attempts | Unsupported-number flags | Preliminary Taglish / 5 | Preliminary factual accuracy / 5 | Khair + Fredelina review |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `baidu/ernie-5.5-flash-preview:free` | 4/5 | 1/5 | 2.27 | 1.2 | 0 | **4/5** | **4/5** | Pending |
| `nvidia/nemotron-3-ultra-550b-a55b:free` | 5/5 | 0/5 | 77.21 | 1.0 | 0 | **3/5** | **4/5** | Pending |
| `nvidia/nemotron-3.5-lightning:free` | 5/5 | 0/5 | 1.32 | 1.0 | 0 | **2/5** | **2/5** | Pending |
| `google/gemma-4-31b-it:free` | 0/5 | 5/5 | — | 2.0 | 0 | **N/A** | **N/A** | Pending – no outputs |

## Per-sample outputs and diagnostics

**Important interpretation:** The runner reports 14/20 technically successful/non-empty calls. That is not the same as 14/20 approved payos. ERNIE Case 03 is visibly unfinished despite `finish_reason: stop`; several other responses contain awkward language or factual problems. Use the preliminary assessments and human review—not the success count alone—to decide whether an output is usable.

A failed request is recorded with its category, status code, provider code, retry information, and safe diagnostic details when the SDK exposes them. Secrets and authorization headers are not recorded.
The numeric scan is a screening aid only; reviewers must still verify that each probability is paired with the correct time.

### `baidu/ernie-5.5-flash-preview:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 2  
**Elapsed time:** 3.65 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 2.18 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181724-7MjAT0C3oHAItlqHtrb8`  
**Tokens:** input 3039, output 44, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 1

> Mataas ang chance ng ulan buong araw sa Cebu, kaya magdala ka ng payong o kapote kung lalabas ka. Okay naman ang heat level, pero planuhin mo

**Preliminary assessment:** The opening advice is natural and the rain summary is consistent with the sample. However, the second sentence ends with “pero planuhin mo” and is unfinished. Although the API returned `finish_reason: stop`, this should be rejected by application-level completeness validation.

**Preliminary Taglish:** 3/5 · **Preliminary factual accuracy:** 4/5

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 3.57 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181732-W8lvYwldhceQqVXQtCkn`  
**Tokens:** input 2795, output 57, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, delikado ang init ngayon, kaya iwasan mo muna ang labas kung hindi kailangan. Kung kailangan mo talagang lumabas, magdala ka ng tubig at payong pang-silip sa araw.

**Preliminary assessment:** The heat-level statement is clear and appropriate. “Payong pang-silip sa araw” is awkward and unclear; use a simpler expression such as “magdala ka ng payong kung maglalakad ka sa labas.” The core advice to avoid unnecessary trips and bring water fits the Delikado heat input.

**Preliminary Taglish:** 3/5 · **Preliminary factual accuracy:** 4/5

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 1.67 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181741-4Mty1fcqBFJcXOamw2Ko`  
**Tokens:** input 3047, output 72, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan ng alis mo mamayang 7 AM, kaya magdala ka ng payong o kapote bago ka umalis. Okay naman ang init at mas mababa na lang ang chance ng ulan sa uwi mo ng 5 PM, pero mag-ingat ka pa rin sa daan.

**Preliminary assessment:** The high rain chance at the 7 AM departure and lower chance at the 5 PM return are represented correctly. “Mataas ang chance ng ulan ng alis mo” is grammatically awkward; “Mataas ang chance ng ulan sa pag-alis mo ng 7 AM” is more natural.

**Preliminary Taglish:** 3/5 · **Preliminary factual accuracy:** 4/5

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 1.67 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181749-z1s7KGLwZ7EzjNUUd7j2`  
**Tokens:** input 2980, output 74, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at human ka sa lilim kapag nasa labas. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwi mo mamayang 3 PM, kaya yung init ang mas bantayan mo ngayon.

**Preliminary assessment:** The heat advice follows Mag-ingat and the low rain chances at departure and return are described correctly. “Human ka sa lilim” appears to be a malformed phrase; it should be “humanap ka ng lilim.”

**Preliminary Taglish:** 3/5 · **Preliminary factual accuracy:** 4/5

### `nvidia/nemotron-3-ultra-550b-a55b:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 79.59 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181757-MBERJtgQq9X7v6AmtJet`  
**Tokens:** input 3155, output 54, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 5 PM, kaya magdala ka ng payong or kapote. Okay naman ang init today based sa heat level, so yung ulan ang kailangan mong bantayan.

**Preliminary assessment:** The rain advice and time are supported. The extra “Okay naman ang init today based sa heat level” is unnecessary for this rain-focused case, and the mixed “so” construction sounds less natural than the user's preferred conversational Taglish.

**Preliminary Taglish:** 3/5 · **Preliminary factual accuracy:** 4/5

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 80.09 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181843-5ZDTxk3bLS8N8b3dw0aD`  
**Tokens:** input 3194, output 36, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan buong araw ngayon sa Cebu. Magdala ka ng payong o kapote kung kailangan mo lumabas.

**Preliminary assessment:** This is concise and factually aligned with the high rain chances through the day. The wording is understandable, though “buong araw ngayon sa Cebu” is slightly redundant.

**Preliminary Taglish:** 4/5 · **Preliminary factual accuracy:** 5/5

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 70.61 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796181952-wXWUnFKE91ztjX29H3WR`  
**Tokens:** input 2878, output 64, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, delikado ang init ngayon sa Davao. Iwasan muna ang paglabas kung hindi kailangan, pero kung talagang kelangan, magbaon ka ng tubig at gamitin ang payong para sa shed kapag nasa labas ka.

**Preliminary assessment:** The heat classification and advice to avoid unnecessary outdoor activity are supported. “Para sa shed” is an obvious awkward/incorrect word choice; use “para may lilim ka” or “kung maglalakad ka sa ilalim ng araw.”

**Preliminary Taglish:** 2/5 · **Preliminary factual accuracy:** 4/5

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 82.01 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182006-SDB1BlCndIGKMquLMCaF`  
**Tokens:** input 3207, output 53, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 7 AM, kaya magdala ka ng payong. Mas mababa na lang ang chance sa uwian mo ng 5 PM, okay na ang biyahe pauwi.

**Preliminary assessment:** The high rain chance at 7 AM and lower chance at 5 PM are described correctly. “Okay na ang biyahe pauwi” sounds too reassuring because a lower rain probability does not establish that the whole trip will be problem-free. Prefer “mas mababa na lang ang chance ng ulan sa uwian mo.”

**Preliminary Taglish:** 3/5 · **Preliminary factual accuracy:** 4/5

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 73.76 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182093-q5iiUJeYj9Z5lHRTLmKr`  
**Tokens:** input 3119, output 72, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at uwian ng 3 PM, kaya yung init ang dapat bantayan ngayon.

**Preliminary assessment:** The heat and rain facts are represented correctly, and the advice is practical. The wording is reasonably natural, although the second sentence could be simplified to avoid repeating “chance ng ulan.”

**Preliminary Taglish:** 4/5 · **Preliminary factual accuracy:** 5/5

### `nvidia/nemotron-3.5-lightning:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 1.34 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182173-AJqGi0OXulM4Dk6OnRYg`  
**Tokens:** input 3155, output 42, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, okay naman ang init ngayon. Mas mataas ang chance ng ulan sa 5 PM, kaya magdala ka ng payong kapag umuwi ka.

**Preliminary assessment:** The output is fast and readable, but the heat-level comment is unnecessary for this rain-focused scenario. “Kapag umuwi ka” may misrepresent the supplied 5 PM `leave_time`; the advice should refer to the user's 5 PM departure, not assume it is the return trip.

**Preliminary Taglish:** 2/5 · **Preliminary factual accuracy:** 2/5

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 1.84 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182180-nnIwrkA4PtXuMGqFMoBW`  
**Tokens:** input 3194, output 41, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, okay naman ang init ngayon. Mababa na lang ang chance ng ulan ng hapon, pero ingat ka pa rin kung papunta ka labas.

**Preliminary assessment:** This output contradicts the sample facts by saying the rain chance is lower in the afternoon even though the supplied probabilities remain high throughout the day. “Papunta ka labas” is also unnatural. Reject for factual and language quality.

**Preliminary Taglish:** 2/5 · **Preliminary factual accuracy:** 1/5

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 1.03 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182188-dyEbohS5CHposMEZK63o`  
**Tokens:** input 2878, output 40, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, delikado ang init ngayon. Ingat ka lang sa labas, kailangan mong maglaan ng tubig at maging magalang sa init.

**Preliminary assessment:** “Maging magalang sa init” is nonsensical and not useful weather advice. Although the heat is correctly described as Delikado, the response needs a clearer, practical reminder such as bringing water and avoiding unnecessary outdoor activity.

**Preliminary Taglish:** 1/5 · **Preliminary factual accuracy:** 3/5

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 1.21 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182195-lY7ORQryuAlxlk0njKeK`  
**Tokens:** input 3207, output 67, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 3

> Okay naman ang alis mo ng 7 AM, kasi mababa lang ang chance ng ulan. Kaso mas mataas ang chance ng ulan sa uwian mo mamayang 5 PM, kaya magdala ka ng payong. Based sa heat level, okay naman ang init today.

**Preliminary assessment:** The output reverses the forecast: the sample has a high rain chance at the 7 AM departure and a lower chance at the 5 PM return, but the response says the departure chance is low and the return chance is higher. This is a critical factual error.

**Preliminary Taglish:** 2/5 · **Preliminary factual accuracy:** 1/5

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 1.17 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796182202-eLXN8CohQQyLpGFiWWx5`  
**Tokens:** input 3119, output 88, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 3

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa na lang ang chance ng ulan ng 10 AM, kaya okay lang ang alis mo noon. Kaso mas mataas ang chance ng ulan sa uwian mo ng 3 PM, kaya magdala ka ng payong.

**Preliminary assessment:** The low chance at 10 AM and slightly higher chance at 3 PM are represented in the right direction. However, the response incorrectly says “okay naman ang init” even though the supplied heat level is Mag-ingat. Three sentences are used; this is within the contract's maximum but more verbose than needed.

**Preliminary Taglish:** 2/5 · **Preliminary factual accuracy:** 2/5

### `google/gemma-4-31b-it:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 2  
**Elapsed time:** 2.44 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  

#### Case 03 – High rain chances throughout the day

**Attempts:** 2  
**Elapsed time:** 2.56 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 2  
**Elapsed time:** 2.59 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 2  
**Elapsed time:** 2.42 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 2  
**Elapsed time:** 2.61 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  

## Recommendation

### Preliminary recommendation from this run

**Preferred primary candidate: `baidu/ernie-5.5-flash-preview:free` — conditional, pending human review and a corrected repeat test.**

Reasons:
- The user/team has identified ERNIE's successful Taglish outputs as the most natural among the tested models.
- It returned 4/5 responses in this run and averaged 2.27 seconds for successful calls, making it much faster than Nemotron 3 Ultra in this run.
- Its remaining issues are real: one request was rate-limited, Case 03 ends with an unfinished phrase, and Cases 04, 06, and 07 contain awkward wording or a malformed phrase. The output validator must reject incomplete text even when the provider reports `finish_reason: stop`.

### Backup assessment

1. **Nemotron 3 Ultra — strongest factual backup candidate, but not suitable as a normal synchronous fallback at the observed latency.** It returned 5/5 outputs and generally preserved the forecast direction, but its 77.21-second average successful latency is too slow for a normal interactive payo flow. Several phrases also need editing (notably “para sa shed”). Re-test with a shorter timeout or another provider configuration before enabling it in the live request chain.
2. **Nemotron 3.5 Lightning — fastest candidate, but not approved for production fallback.** It returned 5/5 outputs with a 1.32-second average latency, but Cases 03 and 06 contain material forecast-direction errors, and Case 07 misstates the Mag-ingat heat level. Speed does not compensate for these factual failures. Keep it in the benchmark set until it passes all factual test cases.
3. **Gemma 4 31B — not evaluated for quality.** It returned 0/5 because all five attempts were rate-limited (HTTP 429). Do not score its Taglish or factual accuracy from this run. Re-test only when quota/provider availability permits.

### Recommended live-app behavior for now

- Use ERNIE as the preferred model only after an application-level validator accepts its payo.
- If ERNIE fails, returns an empty/truncated/incomplete answer, or produces a factually invalid payo, use a deterministic local backup template for now.
- Do **not** automatically use Nemotron Lightning as a production fallback until its contradictory forecast outputs are fixed and it passes the same held-out cases.
- Do **not** place Nemotron Ultra in a normal synchronous fallback chain without an acceptable timeout; its observed average latency was 77.21 seconds.
- Keep Gemma disabled in the live chain until a successful, reviewable test is obtained.

### Provisional AI assessment scores

These are editorial assessments of the outputs shown in this report, not scores supplied by Khair or Fredelina:

| Model | Taglish naturalness | Factual accuracy | Operational assessment |
|---|---:|---:|---|
| ERNIE 5.5 Flash | 4/5 | 4/5 | Best current primary candidate; one 429 and one incomplete response need handling |
| Nemotron 3 Ultra | 3/5 | 4/5 | Consistent and mostly fact-aligned, but far too slow in this run |
| Nemotron 3.5 Lightning | 2/5 | 2/5 | Very fast, but multiple material factual/language failures |
| Gemma 4 31B | N/A | N/A | No successful outputs to assess |

### Final sign-off required

Khair and Fredelina should independently review the outputs, especially ERNIE Cases 03–07 and Nemotron Lightning Cases 03, 06, and 07. Replace or supplement the preliminary scores with their actual ratings and record their names/date only after they have reviewed the report. The primary model remains conditional until they approve the Taglish quality and the corrected test run passes.

## Sample selection and method

Cases tested: 02, 03, 04, 06, 07. These avoid the few-shot examples included in Ticket #29's prompt. Each case is a separate `language: taglish` request. All models receive the same system prompt, few-shot examples, facts, and generation parameters. Calls are sequential and request pacing is applied between requests. Per-call elapsed time includes retries and retry waits.

### Reviewer checklist

- [ ] Khair and Fredelina independently checked all successful outputs and added their own ratings.
- [ ] ERNIE Case 03's incomplete ending is rejected or corrected and re-tested.
- [ ] ERNIE Cases 04, 06, and 07 are reviewed for awkward wording/typo cleanup.
- [ ] Nemotron Ultra's 77.21-second average latency is discussed against the live app's acceptable response time.
- [ ] Nemotron Lightning Cases 03 and 06 are rejected for incorrect rain-trend interpretation; Case 07 is checked for heat-level mismatch.
- [ ] Gemma is left unscored until it produces successful responses.
- [ ] Each weather statement matches the sample facts; direction of rain-chance changes is correct.
- [ ] Any stated percentage or time is supported and paired with the correct input value.
- [ ] No invented weather observations, official warnings, or class/work suspension claims.
- [ ] The final primary model and approved fallbacks are recorded only after human sign-off.

*Test fixtures are illustrative sample forecasts, not live forecasts. Do not send personal or confidential information to free model endpoints.*
