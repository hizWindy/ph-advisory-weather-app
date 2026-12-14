# OpenRouter model comparison – Ticket #30

**Generated:** 2026-12-09 16:46:55 (Asia/Manila)  
**Run:** 3 models × 5 Taglish samples = 15 planned calls  
**Successful calls:** 11/15  
**Failed calls:** 4/15  
**Request pacing:** 6.0s between requests; max attempts per sample: 2  
**Generation settings:** max output tokens 1024; reasoning effort `none`; temperature 0.2  
**Review status:** Human review pending unless filled in below.

## Models tested

Model IDs come from `OPENROUTER_MODELS` in `backend/.env` (or the script defaults). OpenRouter model availability, free quotas, and pricing can change; check each model page before rerunning.

| Model ID | Model-card link | Successful / planned |
|---|---|---:|
| `anthropic/claude-haiku-5.5` | [OpenRouter](https://openrouter.ai/anthropic/claude-haiku-5.5) | 5/5 |
| `openai/gpt-5.6-luna` | [OpenRouter](https://openrouter.ai/openai/gpt-5.6-luna) | 5/5 |
| `openai/gpt-4o` | [OpenRouter](https://openrouter.ai/openai/gpt-4o) | 1/5 |

## Run summary

| Model | Successful / 5 | Failed / 5 | Avg successful latency (s) | Avg attempts | Unsupported-number flags | Reviewer Taglish / 5 | Reviewer factual accuracy / 5 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `anthropic/claude-haiku-5.5` | 5/5 | 0/5 | 1.58 | 1.0 | 0 | _Pending_ | _Pending_ |
| `openai/gpt-5.6-luna` | 5/5 | 0/5 | 1.69 | 1.0 | 0 | _Pending_ | _Pending_ |
| `openai/gpt-4o` | 1/5 | 4/5 | 2.11 | 1.0 | 0 | _Pending_ | _Pending_ |

## Per-sample outputs and diagnostics

A failed request is recorded with its category, status code, provider code, retry information, and safe diagnostic details when the SDK exposes them. Secrets and authorization headers are not recorded.
The numeric scan is a screening aid only; reviewers must still verify that each probability is paired with the correct time.

### `anthropic/claude-haiku-5.5`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 2.03 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805911-LwJE1hCrunZWMPR3KlNM`  
**Tokens:** input 4658, output 75, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 5 PM, kaya magdala ka ng payong. Okay naman ang init ngayon, kaya yung ulan ang mas need mong bantayan.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 1.40 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805919-Vw95G98n6njgsKSYjef6`  
**Tokens:** input 4695, output 103, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan buong araw dito sa Cebu, mula 75% hanggang 85%, kaya magdala ka ng payong o kapote bago ka lumabas. Kung puwede, iwasan muna ang mga gawaing nasa labas para hindi ka mabasa.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 1.60 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805926-eNFLODnh1oVxa6XDH2LC`  
**Tokens:** input 4413, output 85, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Delikado ang init sa Davao ngayon, kaya iwasan mo muna ang paglabas kung hindi naman kailangan. Kung kailangan mo talagang lumabas, magdala ka ng tubig at payong pang-lilim.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 1.22 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805934-JVbYReV505bAv4J6g2wf`  
**Tokens:** input 4702, output 92, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan pag-alis mo ng 7 AM, kaya magdala ka ng payong o kapote. Mababa na lang ang chance pag-uwi mo ng 5 PM, kaya okay naman ang biyahe pauwi.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 1.66 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805941-pU7E9nHYtmmUSyfUvB9i`  
**Tokens:** input 4627, output 138, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, need mo mag-ingat sa init sa Davao ngayon, kaya magdala ka ng tubig at iwasan ang matagal na pagbabad sa araw. Mababa lang ang chance ng ulan sa alis mo ng 10 AM at sa uwi mo ng 3 PM, kaya payong lang ang kailangan kung sakaling magbago ang panahon.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

### `openai/gpt-5.6-luna`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 1.84 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805949-SMA3KKq9Yy7fcgu7vLEb`  
**Tokens:** input 2941, output 47, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mababa pa ang chance ng ulan sa hapon pero tumataas ito hanggang 70% sa alis mo ng 5 PM. Magdala ka ng payong para handa ka sa biyahe.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 1.97 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805957-wNWDeKy60J5e3PaHIKJ8`  
**Tokens:** input 2971, output 38, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan mula umaga hanggang gabi, lalo na bandang 12 PM. Magdala ka ng payong o kapote kung lalabas ka.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 1.60 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805964-ekHEdSHk2xZSTQK2QuIg`  
**Tokens:** input 2733, output 52, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Based sa heat level, delikado ang init today kaya iwasan muna ang paglabas kung hindi kailangan. Kung kailangan talagang lumabas, magdala ng tubig at gumamit ng payong bilang panangga sa araw.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 1.60 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805972-Jc6IAqbBRtkKJqoXYUKH`  
**Tokens:** input 2979, output 56, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 7 AM, pero mas mababa na ito sa uwian mong 5 PM. Magdala ka ng payong pag-alis, kahit mas okay ang chance ng panahon sa pag-uwi.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 1.46 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805980-jT9ZiPoQv9L4jcN9dmdv`  
**Tokens:** input 2913, output 50, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mababa lang ang chance ng ulan sa alis mong 10 AM at uwian ng 3 PM. Based sa heat level, need mo mag-ingat—magdala ng tubig at lumilim kapag nasa labas.

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

### `openai/gpt-4o`

#### Case 02 – Rain chance is high at departure, then lower later

**Attempts:** 1  
**Elapsed time:** 2.11 seconds  
**Provider:** `openrouter`  
**Finish reason:** `stop`  
**Response ID:** `gen-1796805987-31jFLkZekmfm1lJi17wj`  
**Tokens:** input 2942, output 30, reasoning —  
**Numeric screen:** PASS  
**Sentence count (approx.):** 2

> Mataas ang chance ng ulan sa alis mo ng 5 PM, kaya magdala ka ng payong. Ingat sa biyahe!

**Reviewer notes:** _Pending_  
**Taglish naturalness (1–5):** _Pending_ · **Factual accuracy (1–5):** _Pending_

#### Case 03 – High rain chances throughout the day

**Attempts:** 1  
**Elapsed time:** 0.81 seconds  
**HTTP status:** 402  
**Failure category:** `insufficient_credits`  
**Error:** `This request would exceed your available credits given your current in-flight requests. Retry after in-flight requests settle, or add credits.`  
**Retry-After:** 120.0 seconds  

#### Case 04 – Delikado heat with no hourly rain data

**Attempts:** 1  
**Elapsed time:** 0.51 seconds  
**HTTP status:** 402  
**Failure category:** `insufficient_credits`  
**Error:** `This request would exceed your available credits given your current in-flight requests. Retry after in-flight requests settle, or add credits.`  
**Retry-After:** 120.0 seconds  

#### Case 06 – High rain chance in the morning, lower at return

**Attempts:** 1  
**Elapsed time:** 0.57 seconds  
**HTTP status:** 402  
**Failure category:** `insufficient_credits`  
**Error:** `This request would exceed your available credits given your current in-flight requests. Retry after in-flight requests settle, or add credits.`  
**Retry-After:** 120.0 seconds  

#### Case 07 – Mag-ingat heat with scheduled travel times

**Attempts:** 1  
**Elapsed time:** 0.49 seconds  
**HTTP status:** 402  
**Failure category:** `insufficient_credits`  
**Error:** `This request would exceed your available credits given your current in-flight requests. Retry after in-flight requests settle, or add credits.`  
**Retry-After:** 120.0 seconds  

## Recommendation

**Recommended model:** _Pending successful outputs and reviewer assessment._

Do not recommend a model based only on availability or speed. First confirm that its outputs preserve the supplied facts and do not invent numbers, times, weather conditions, official warnings, or class/work suspensions. Among models that pass those checks, prioritize reviewer-rated Taglish naturalness; use latency as a tie-breaker.

## Sample selection and method

Cases tested: 02, 03, 04, 06, 07. These avoid the few-shot examples included in Ticket #29's prompt. Each case is a separate `language: taglish` request. All models receive the same system prompt, few-shot examples, facts, and generation parameters. Calls are sequential and request pacing is applied between requests. Per-call elapsed time includes retries and retry waits.

### Reviewer checklist

- [ ] All five outputs for each model sound natural when read aloud.
- [ ] Each weather statement matches the sample facts.
- [ ] Any stated percentage is supported and paired with the correct time.
- [ ] No invented weather conditions, official warnings, or class/work suspension claims.
- [ ] Response times, retries, provider failures, and error categories have been compared.
- [ ] Khair and Fredelina reviewed the comparison and selected one model.

*Test fixtures are illustrative sample forecasts, not live forecasts. Do not send personal or confidential information to free model endpoints.*
