# OpenRouter model comparison 

**Generated:** 2026-12-01 16:11:14 (Asia/Manila)  
**Run:** 3 models × 5 Taglish samples = 15 planned calls  
**Successful calls:** 11/15  
**Failed calls:** 4/15  
**Request pacing:** 3.1s between requests; max attempts per sample: 2  
**Generation settings:** max output tokens 1024; reasoning effort `minimal`; temperature 0.2  
**Review status:** Preliminary desk review completed; formal review and 1–5 scores from Khair and Fredelina are still pending. The notes below are an assistant-authored first-pass assessment, not sign-off from either reviewer.

## Review status and scoring note

The per-output notes below are a **preliminary editorial and factual review** based only on the supplied sample facts and the generated text. They are included to give Khair and Fredelina concrete points to confirm or correct. They are **not** represented as comments or scores from those reviewers. The two reviewer score columns remain pending until the named reviewers assess the outputs themselves.

The automatic numeric screen passed for all non-empty outputs, but it only checks for unsupported numeric tokens. It does not establish that the advice is natural, that every fact is correctly interpreted, or that a weather statement is semantically safe.

## Models tested

Model IDs come from `OPENROUTER_MODELS` in `backend/.env` (or the script defaults). OpenRouter model availability, free quotas, and pricing can change; check each model page before rerunning.

| Model ID | Model-card link | Successful / planned |
|---|---|---:|
| `nvidia/nemotron-3-ultra-550b-a55b:free` | [OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b:free) | 5/5 |
| `baidu/ernie-5.5-flash-preview:free` | [OpenRouter](https://openrouter.ai/baidu/ernie-5.5-flash-preview:free) | 2/5 |
| `nvidia/nemotron-3.5-super-vl:free` | [OpenRouter](https://openrouter.ai/nvidia/nemotron-3.5-super-vl:free) | 4/5 |

## Run summary

| Model | Successful / 5 | Failed / 5 | Avg successful latency (s) | Avg attempts | Unsupported-number flags | Reviewer Taglish / 5 | Reviewer factual accuracy / 5 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `nvidia/nemotron-3-ultra-550b-a55b:free` | 5/5 | 0/5 | 6.55 | 1.0 | 0 | _Pending_ | _Pending_ |
| `baidu/ernie-5.5-flash-preview:free` | 2/5 | 3/5 | 2.49 | 1.6 | 0 | _Pending_ | _Pending_ |
| `nvidia/nemotron-3.5-super-vl:free` | 4/5 | 1/5 | 8.60 | 1.0 | 0 | _Pending_ | _Pending_ |

## Per-sample outputs and diagnostics

A failed request is recorded with its category, status code, provider code, retry information, and safe diagnostic details when the SDK exposes them. Secrets and authorization headers are not recorded.
The numeric scan is a screening aid only; reviewers must still verify that each probability is paired with the correct time.

### `nvidia/nemotron-3-ultra-550b-a55b:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 7.22 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112530-wHOKcVzdldpgM5KDYeoS`  
**Tokens:** input 2586, output 351, reasoning 293  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 5 PM, kaya magdala ka ng payong o kapote. Bumababa na lang ang chance pagkatapos ng 6 PM kung pwede mo pang maantay ang biyahe.

**Preliminary review note (Nemotron Ultra — Case 02):** Good overall match to the 5 PM high chance and the lower chance later in the evening. “Kung pwede mo pang maantay ang biyahe” is awkward; prefer a natural form such as “Pwede ka ring maghintay muna hanggang 7 PM, kasi mas mababa na ang chance ng ulan.” Check that the advice is framed as optional, not as a guarantee that it will not rain.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 6.86 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112539-lh9mge8N5KNj0kESjNqu`  
**Tokens:** input 2625, output 272, reasoning 217  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan buong araw ngayon sa Cebu, kaya magdala ka ng payong o kapote pag labas. Okay naman ang init, kaya yung ulan ang kailangan mong bantayan.

**Preliminary review note (Nemotron Ultra — Case 03):** The high-rain summary and umbrella/raincoat advice are supported by the hourly values. “Buong araw ngayon sa Cebu” is slightly repetitive, and “Okay naman ang init” is unnecessary even though the supplied heat level is OK. Consider ending after the practical rain reminder.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 6.62 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112549-UK2uufJ9pq0M3ke46t8W`  
**Tokens:** input 2309, output 305, reasoning 241  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Delikado ang init ngayon sa Davao, kaya iwasan muna ang paglabas kung hindi talaga kailangan. Kung kailangan mo talagang lumabas, magdala ka ng tubig at gamitin ang payong para sa shed habang nakalakad.

**Preliminary review note (Nemotron Ultra — Case 04):** The serious advice is appropriate for Delikado heat and does not invent rain information. “Para sa shed habang nakalakad” is an obvious wording error; use “para may lilim habang naglalakad” or the simpler “magdala ka ng payong kung maglalakad sa labas.”  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 7.49 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112559-YzAOpdo3vsVzllJCiQpk`  
**Tokens:** input 2638, output 334, reasoning 279  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 7 AM, kaya magdala ka ng payong o kapote. Okay naman ang uwian mo ng 5 PM kasi mababa na lang ang chance ng ulan.

**Preliminary review note (Nemotron Ultra — Case 06):** This is one of the stronger outputs: it clearly contrasts the high chance at 7 AM with the lower chance at 5 PM and gives relevant umbrella advice. “Okay naman ang uwian mo” is conversational and understandable.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 4.59 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112570-Ne5C7xKvt7YBjEbvQmjH`  
**Tokens:** input 2550, output 323, reasoning 234  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, need mo mag-ingat kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwian mo ng 3 PM, kaya okay naman maglakad nang walang payong pero handa ka na lang kung biglang umambon.

**Preliminary review note (Nemotron Ultra — Case 07):** The heat reminder and low-rain summary are mostly aligned with the input. “Kung biglang umambon” introduces a drizzle scenario that is not supplied by the contract, even though it is phrased conditionally; remove it to keep advice grounded. “Okay naman maglakad nang walang payong” is more reassuring than necessary. A cleaner ending is simply that rain chance is low at both travel times.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

### `baidu/ernie-5.5-flash-preview:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 2.94 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112577-iRElYFIbe7k3qsnlCQwG`  
**Tokens:** input 2463, output 485, reasoning 429  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 5 PM, kaya magdala ka ng payong o kapote. Mas mababa naman ang chance mamayang 7 PM, pero mag-ingat ka pa rin sa biyahe.

**Preliminary review note (ERNIE — Case 02):** Natural, concise, and closely aligned with the user’s preferred Taglish style. It correctly says rain chance is high at departure and lower by 7 PM. The umbrella/raincoat suggestion is relevant. Formal reviewer confirmation is still needed.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 03 – High rain chances throughout the day

**Attempts:** 2  
**Elapsed time:** 2.84 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  
**Preliminary review note:** No payo was returned for this case, so naturalness and factual accuracy cannot be reviewed. This is an availability/rate-limit failure, not evidence of poor language quality.

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 2  
**Elapsed time:** 3.03 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  
**Preliminary review note:** No payo was returned for this case, so naturalness and factual accuracy cannot be reviewed. This is an availability/rate-limit failure, not evidence of poor language quality.

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 2  
**Elapsed time:** 2.77 seconds  
**HTTP status:** 429  
**Failure category:** `rate_limited`  
**Error:** `Provider returned error`  
**Preliminary review note:** No payo was returned for this case, so naturalness and factual accuracy cannot be reviewed. This is an availability/rate-limit failure, not evidence of poor language quality.

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 2.04 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112601-32FVRPJGKodO0xJ7jfyJ`  
**Tokens:** input 2434, output 240, reasoning 173  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, need mo mag-ingat, kaya mag-baon ka ng tubig at lumilim kapag nasa labas. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwi mo ng 3 PM, kaya yung init ang bantayan mo.

**Preliminary review note (ERNIE — Case 07):** This is a strong, natural heat-and-travel response. The “Based sa heat level, need mo mag-ingat” construction follows the team’s preferred style, and it correctly describes rain chances as low at both departure and return. Slightly repetitive use of “chance ng ulan” could be tightened, but the meaning is clear.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

### `nvidia/nemotron-3.5-super-vl:free`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 8.86 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112607-VpHW6A8to4m1w5deFU0J`  
**Tokens:** input 2586, output 785, reasoning 749  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan pagkaalis mo mamayang 5 PM. Magdala ka ng payong or kapote para hindi ka maulan.

**Preliminary review note (Nemotron Super VL — Case 02):** The output communicates a high rain chance near departure, but “pagkaalis mo” can mean after the user has already left, rather than at the departure time. “Para hindi ka maulan” is unnatural; “para hindi ka mabasa” is more idiomatic. It also omits the useful fact that the chance is lower by 7 PM.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 9.35 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112618-XFCYqxduzGVExTF76NIm`  
**Tokens:** input 2625, output 874, reasoning 828  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa Cebu ngayong araw, kaya magdala ka ng payong or kapote. Heat level ay okay naman, kaya okay ka na lang sa init.

**Preliminary review note (Nemotron Super VL — Case 03):** The rain advice is broadly supported, but “Heat level ay okay naman” and “okay ka na lang sa init” sound robotic and repetitive. The heat comment adds little value. Recommend focusing on the high rain chance and what to bring.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 8.21 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112631-cFQx4zAuX9uKGCeCpl8b`  
**Tokens:** input 2309, output 952, reasoning 890  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Delikado ang init sa Davao ngayon, kaya 'wag ka na lang lumabas kung hindi naman kailangan. Kung talagang kailangan pumunta sa labas, magdala ka ng tubig at gamitin mo ang payong para sa init.

**Preliminary review note (Nemotron Super VL — Case 04):** The instruction to avoid unnecessary outdoor activity and bring water is appropriate for Delikado heat. “Gamitin mo ang payong para sa init” is understandable but could be more natural as “magdala ka ng payong kung maglalakad ka sa labas.”  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 7.96 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796112642-k32cF8JAdGp6UE05vh2D`  
**Tokens:** input 2638, output 682, reasoning 637  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mas mataas ang chance ng ulan pag-alis mo ng 7 AM, kaya magdala ka ng payong. Mas mababa na lang ang chance sa uwian mo ng 5 PM.

**Preliminary review note (Nemotron Super VL — Case 06):** Clear and factually aligned: it compares the high morning chance with the lower chance during the 5 PM trip home. It is concise and avoids unnecessary percentages. It could be slightly more helpful by explicitly suggesting an umbrella for the 7 AM departure, but the current wording is acceptable.  
**Khair / Fredelina review:** _Pending_ · **Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 8.62 seconds  
**Provider:** `openrouter`  
**Finish reason:** `length`  
**Response ID:** `gen-1796112653-KEl5H0Aq5dzSr2XeMcpQ`  
**Failure category:** `output_truncated`  
**Error:** `Model response was truncated at the output-token limit`  
**Tokens before failure:** input 2550, output 1024, reasoning 1024  
**Diagnostic details:** `provider=openrouter, finish_reason=length, response_id=gen-1796112653-KEl5H0Aq5dzSr2XeMcpQ, returned_model=nvidia/nemotron-3.5-super-vl:free, content_type=str, additional_keys=reasoning_content, reasoning_details`  
**Preliminary review note:** Incomplete output; exclude it from content-quality scoring. The 1,024-token output allowance was consumed by reasoning tokens, leaving no complete user-facing payo.

## Recommendation

### Provisional primary candidate: NVIDIA Nemotron 3 Ultra (free)

**Model ID:** `nvidia/nemotron-3-ultra-550b-a55b:free`  
**Observed result:** 5/5 successful responses, 6.55 seconds average successful latency, 1.0 average attempts, and zero unsupported-number flags in this run.

Based on the current run, Nemotron 3 Ultra is the strongest **operational candidate**. It completed all five test cases on the first attempt and produced relevant advice across rain, heat, and scheduled travel scenarios. This is a stronger reliability result than the other two models in this particular run.

This is a **provisional recommendation**, not final approval. The initial editorial review found several wording points to improve:

- Case 02: “maantay ang biyahe” is awkward; prefer “maghintay muna” and tie the suggestion to the lower chance at 7 PM.
- Case 03: “Okay naman ang init” is unnecessary. Keep the payo focused on the high chance of rain and practical preparation.
- Case 04: “para sa shed habang nakalakad” is unnatural and should be rewritten using “lilim” or a simple umbrella reminder.
- Case 07: remove the speculative “kung biglang umambon” because current observed drizzle is not part of the input facts; avoid over-reassuring the user that they can walk without an umbrella.

The model's numeric screening passed, but reviewers must still confirm that each weather statement maps correctly to the actual input facts. Khair and Fredelina should complete the naturalness and factual-accuracy scores before final sign-off.

### Backup candidates for the next test round

The following are **not yet tested in this project’s five-case comparison**. They are selected as candidates for a controlled follow-up run, not as proven second- and third-place models. OpenRouter's current model pages list both as free variants as of December 1, 2026; free endpoint access and provider availability can change.

| Role for next round | Model ID | Reason to test | Current catalog information |
|---|---|---|---|
| Backup candidate 1 | [`nvidia/nemotron-3.5-lightning:free`](https://openrouter.ai/nvidia/nemotron-3.5-lightning:free) | A smaller NVIDIA mixture-of-experts model (3B active parameters out of 30B total) positioned for high-throughput workloads. It is a useful test of whether a lighter Nemotron variant can retain adequate Taglish quality with better latency. | OpenRouter lists the free variant with a 1M-token context window. The model page reports recent availability, but this is not a quality result. |
| Backup candidate 2 | [`google/gemma-4-31b-it:free`](https://openrouter.ai/google/gemma-4-31b-it:free) | A different model family/provider. Its stated multilingual support makes it a worthwhile candidate for Filipino/Taglish evaluation rather than relying only on NVIDIA models. | OpenRouter lists the free variant with a 262K-token context window and multilingual support across 140+ languages. This does not guarantee natural Filipino Taglish. |

**Next-round model list** (set in the local `backend/.env`):

```dotenv
OPENROUTER_MODELS=nvidia/nemotron-3-ultra-550b-a55b:free,nvidia/nemotron-3.5-lightning:free,google/gemma-4-31b-it:free
```

Use the same five held-out cases (02, 03, 04, 06, and 07), prompt, generation settings, and scoring rubric for all three models. Do not combine next-round outputs with this December 1 run; record them as a separate run in this report so the results remain traceable.

### Why ERNIE and Nemotron Super VL are not the selected backups yet

- **ERNIE 5.5 Flash Preview:** 2/5 responses completed; the other three failed with HTTP 429 rate-limit errors. Its two outputs were relatively natural, especially Case 07, but the sample coverage is too incomplete to recommend it.
- **Nemotron 3.5 Super VL:** 4/5 responses completed, but Case 02 and Case 03 contain awkward wording, and Case 07 was truncated at the output-token limit. It is less consistent than Nemotron 3 Ultra for this prompt in the observed run.

These outcomes are specific to this run and may reflect provider capacity as well as model behavior. They should not be treated as definitive general rankings.

### Decision rule for final approval

1. Exclude outputs that are empty, truncated, or contain unsupported weather claims.
2. Confirm factual accuracy against the sample input, including exact departure/return times and probabilities.
3. Have Khair and Fredelina rate Taglish naturalness and factual accuracy from 1–5.
4. Prefer the model with the strongest combined correctness and naturalness. Use latency and successful-call rate as tie-breakers.
5. Approve Nemotron 3 Ultra as the production choice only after reviewer sign-off and the follow-up comparison with both backup candidates.

**Current decision:** Nemotron 3 Ultra is the provisional primary candidate. Nemotron 3.5 Lightning and Gemma 4 31B are the proposed backups to test next. Final model selection remains pending human review and the next controlled run.

---

## Sample selection and method

Cases tested: 02, 03, 04, 06, 07. These avoid the few-shot examples included in Ticket #29's prompt. Each case is a separate `language: taglish` request. All models receive the same system prompt, few-shot examples, facts, and generation parameters. Calls are sequential and request pacing is applied between requests. Per-call elapsed time includes retries and retry waits.

### Reviewer checklist

- [ ] Khair and Fredelina have read the successful outputs aloud and confirmed or revised the preliminary notes above.
- [ ] Each weather statement matches the sample facts.
- [ ] Any stated percentage is supported and paired with the correct time.
- [ ] No invented weather conditions, observed drizzle/rain claims, official warnings, or class/work suspension claims.
- [ ] Both reviewers have entered separate 1–5 Taglish-naturalness and factual-accuracy scores.
- [ ] Response times, retries, provider failures, and error categories have been compared.
- [ ] The next-round Nemotron Ultra, Nemotron Lightning, and Gemma 4 31B test has been run under the same conditions.
- [ ] The team has selected one primary model and confirmed at least one tested fallback.

## External model references (checked December 1, 2026)

- [NVIDIA Nemotron 3 Ultra (free)](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b:free) — model details and current listing.
- [NVIDIA Nemotron 3.5 Lightning (free)](https://openrouter.ai/nvidia/nemotron-3.5-lightning:free) — OpenRouter lists a 30B-total / 3B-active MoE model with a 1M-token context window.
- [Google Gemma 4 31B (free)](https://openrouter.ai/google/gemma-4-31b-it:free) — OpenRouter lists a 30.7B dense model, 262K context, and multilingual support across 140+ languages.
- [OpenRouter free-model collection and rate-limit guidance](https://openrouter.ai/collections/free-models/) — free variants are rate-limited; failed attempts can count toward the daily allowance.

*Test fixtures are illustrative sample forecasts, not live forecasts. Do not send personal or confidential information to free model endpoints. OpenRouter model availability, provider routing, pricing, and free quotas can change; verify before each run.*
