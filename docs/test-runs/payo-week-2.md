# Ticket #62 – Payo Quality Review (Week 2)

## 1. Review Information

- **Total JC outputs:** 20
- **Live Payo API tests:** 10 (Completed)
- **Total outputs evaluated:** 30 (Preliminary review; final approval pending)

## 2. Existing Run Summary – JC's 20 Outputs

| Metric | Result |
|---|---:|
| Planned outputs | 20 |
| Completed outputs | 20 |
| AI-generated outputs | 0 |
| Backup-generated outputs | 20 |
| Errors without output | 0 |

The Week 2 run completed all 20 calls and returned a Payo for each one. The run log recorded `NotFoundResponseError` for AI generation and used the local backup response for all 20 outputs. A successful backup response is not counted as a successful AI generation.

Note: The sample forecasts in this run are illustrative test fixtures, not live weather forecasts.

## 3. Scoring Criteria and Applicable Rules

Scores use a 1–5 scale and are preliminary reviewer assessments.

- **Naturalness:** How natural and conversational the Payo sounds.
- **Factual accuracy:** Whether the weather information in the Payo matches the supplied weather facts.
- **Completeness:** Whether the Payo communicates the important weather risks and relevant details for the scenario.

A score of 5 means accurate, natural, and complete. A score of 4 means the main information is correct but a useful detail is missing. A score of 3 means an important detail is missing or the advice needs noticeable improvement.

### Sentence-length rule to confirm

The project documents currently describe different sentence-length requirements:

- `docs/advice-contract.md` specifies a Payo of **2–3 sentences**.
- `backend/ai/prompts.md` instructs the model to write **exactly 2 sentences**.
- `backend/app/ai/fact_check.py` flags responses with **3 or more sentences**.

The team should confirm which requirement is authoritative. In this report, the live-test summary distinguishes compliance with the documented 2–3 sentence contract from compliance with the prompt/fact-checker rule.

## 4. JC's 20 Payo Review Results

The following ratings are preliminary and should be confirmed during the final team review.

| Case | Language | Naturalness | Factual Accuracy | Reviewer Notes |
|---|---|---:|---:|---|
| 01 | Taglish | 3 | 5 | Heat and low-rain information are correct. The word “lumilim” sounds awkward in this context. |
| 01 | English | 4 | 5 | Correct heat advice and low-rain information. |
| 02 | Taglish | 4 | 4 | Correctly identifies high rain chance at 5 PM but omits the lower chance later. |
| 02 | English | 4 | 4 | Correct departure forecast but omits the improvement later. |
| 03 | Taglish | 4 | 4 | Correctly identifies high rain chance around noon but does not communicate that rain chances remain high through the day. |
| 03 | English | 4 | 4 | Correct midday forecast but incomplete description of the day's rain. |
| 04 | Taglish | 4 | 4 | Correct Delikado heat advice. Mentions unavailable rain forecast even though the scenario asks not to mention rain. |
| 04 | English | 4 | 4 | Correct heat advice but mentions unavailable rain forecast. |
| 05 | Taglish | 4 | 4 | Correct high rain chance at 5 PM but omits the low chance at departure. |
| 05 | English | 4 | 4 | Correct return forecast but omits the low departure risk. |
| 06 | Taglish | 4 | 4 | Correct high rain chance at 7 AM but omits the lower chance at 5 PM. |
| 06 | English | 4 | 4 | Correct morning forecast but omits the improved return forecast. |
| 07 | Taglish | 3 | 5 | Correct Mag-ingat heat and low-rain advice. The word “lumilim” sounds awkward in this context. |
| 07 | English | 4 | 5 | Correct heat and low-rain information. |
| 08 | Taglish | 4 | 5 | Correctly identifies very high rain chance at 6 PM. |
| 08 | English | 4 | 5 | Correct return forecast and practical advice. |
| 09 | Taglish | 4 | 4 | Correct high rain chance but lacks specific laundry advice. |
| 09 | English | 4 | 4 | Correct rain information but lacks laundry-specific advice. |
| 10 | Taglish | 4 | 4 | Correct high rain chance at 4 PM but lacks specific outdoor-work advice. |
| 10 | English | 4 | 4 | Correct rain information but lacks specific work-planning advice. |

### Initial Quality Findings

- All 20 JC outputs contain two sentences.
- The recorded heat advice matches the supplied sample heat levels in the reviewed cases.
- The rain statements use the supplied sample facts and the project's 60% rainy-hour threshold.
- Some outputs omit useful travel-time or later-hour forecast information.
- Cases 01 and 07 have an unnatural Taglish expression (“lumilim”).
- Cases 09 and 10 could provide more activity-specific advice for laundry and outdoor work.

## 5. Live Payo Testing – 10 API Requests

All tests below were run against the local `/payo` endpoint on 2026-12-09. The `source` field was `backup` in all 10 responses. The actual Payo text and returned facts are recorded below.

### Test 01 – Parañaque City (Taglish)

- **Date:** 2026-12-09
- **Leave:** 14:00
- **Return:** 18:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 0%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 6:00 PM.

**Evaluation:** The rain probabilities at departure and return are consistent with the returned facts, and the heat advice matches the Mag-ingat level. The response contains three sentences. The API returned a backup-generated response; AI generation was not exercised in this request because the local OpenRouter API key was not configured.

### Test 02 – Parañaque City (English)

- **Date:** 2026-12-09
- **Leave:** 14:00
- **Return:** 18:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 0%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 0% chance of rain at your 6:00 PM return.

**Evaluation:** The heat and rain information match the returned facts. The message is understandable and provides appropriate heat precautions. The response was generated by the backup path.

**Encoding verification:** The source JSON and Python-parsed API response contain the correct Parañaque City name. The garbled spelling appeared in PowerShell's display; no application data-encoding issue was confirmed.

### Test 03 – Manila (Taglish)

- **Date:** 2026-12-09
- **Leave:** 13:00
- **Return:** 18:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 0%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 6:00 PM.

**Evaluation:** The rain and heat information match the returned facts. The advice is understandable, but the wording repeats the same pattern used in the earlier Taglish response. The response was generated by the backup path.

### Test 04 – Quezon City (English)

- **Date:** 2026-12-09
- **Leave:** 12:00
- **Return:** 19:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 0%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 0% chance of rain at your 7:00 PM return.

**Evaluation:** The rain probabilities at departure and return match the returned weather facts. The heat advice is appropriate for the Mag-ingat level. The message is understandable, although the use of the Tagalog heat-level label in an English response could be improved. The response was generated by the backup path.

### Test 05 – Manila (English)

- **Date:** 2026-12-09
- **Leave:** 06:00
- **Return:** 17:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 15%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 0% chance of rain at your 5:00 PM return.

**Evaluation:** The return rain probability and heat level match the returned weather facts. The departure rain probability is 15%, below the project's 60% rainy-hour threshold. The advice does not mention the departure percentage, but this is not a high-rain condition under the documented threshold. The response was generated by the backup path.

### Test 06 – Parañaque City (Taglish)

- **Date:** 2026-12-09
- **Leave:** 07:00
- **Return:** 17:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 8%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 5:00 PM.

**Evaluation:** The rain probabilities and heat level match the returned weather facts. The departure rain probability is below the 60% rainy-hour threshold. The advice provides appropriate heat precautions. The response was generated by the backup path.

### Test 07 – Quezon City (Taglish)

- **Date:** 2026-12-09
- **Leave:** 08:00
- **Return:** 16:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 2%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 4:00 PM.

**Evaluation:** The rain probabilities and heat level match the returned weather facts. The departure rain probability is below the 60% rainy-hour threshold. The advice provides appropriate heat precautions. The response was generated by the backup path.

### Test 08 – Manila (Taglish)

- **Date:** 2026-12-09
- **Leave:** 10:00
- **Return:** 20:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 0%
- **Rain at return:** 0%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy:** 5/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 8:00 PM.

**Evaluation:** The rain probabilities and heat level match the returned weather facts. The advice is understandable but follows nearly the same wording as the previous Taglish responses. The response was generated by the backup path.

### Test 09 – Cebu City (Taglish)

- **Date:** 2026-12-09
- **Leave:** Not specified
- **Return:** Not specified
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** N/A
- **Rain at return:** N/A
- **Highest hourly rain probability:** 100%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy and completeness:** 3/5 (provisional)
- **Sentence count:** 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. Tignan muna ang latest forecast bago ka umalis.

**Evaluation:** The heat advice matches the returned Mag-ingat level. However, the hourly forecast contains high rain probabilities across much of the day, reaching 100%. The generated advice does not communicate this high rain risk and only recommends checking the latest forecast. This is a preliminary completeness issue for review against the expected behavior. The response was generated by the backup path.

### Test 10 – Cebu City (English)

- **Date:** 2026-12-09
- **Leave:** 08:00
- **Return:** 18:00
- **Source:** `backup`
- **Heat level:** Mag-ingat
- **Rain at departure:** 88%
- **Rain at return:** 31%
- **Naturalness:** 4/5 (provisional)
- **Factual accuracy and completeness:** 3/5 (provisional)
- **Sentence count:** 4

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 31% chance of rain at your 6:00 PM return. Bring an umbrella.

**Evaluation:** The return rain probability and heat level match the returned weather facts. However, the advice omits the 88% chance of rain at departure. The response also contains four sentences, exceeding both the documented 2–3 sentence contract and the prompt/fact-checker's stricter sentence limit. This is a preliminary completeness and formatting issue. The response was generated by the backup path.

## 6. Live Testing Summary

A total of 10 live Payo API requests were completed successfully.

| Metric | Result |
|---|---:|
| Total live tests | 10 |
| Successful API responses | 10 |
| AI-generated responses | 0 |
| Backup-generated responses | 10 |
| Responses with 2–3 sentences | 9 |
| Responses exceeding 3 sentences | 1 |
| Responses with exactly 2 sentences | 0 |
| Tests with notable rain-information omissions | 2 |

### AI Generation Investigation

All 10 live Payo requests returned `source: backup`. Inspection of the local backend configuration showed that `OPENROUTER_API_KEY` was not present in the local environment. The active `/payo` endpoint imports `make_payo` from `ai.advice`; that function returns the backup response immediately when the API key is missing. Therefore, the 10 live requests verified the endpoint and backup behavior, but did not test actual AI generation.

This is separate from JC's earlier 20-output run, whose run log recorded `NotFoundResponseError` and used the backup response for all 20 outputs.

### Sentence-Length Finding

The live responses contain three sentences in Tests 01–09 and four sentences in Test 10. Therefore, nine responses meet the documented 2–3 sentence contract, while Test 10 does not. None of the 10 responses meets the prompt's “exactly 2 sentences” instruction, and the fact checker flags responses with three or more sentences. The team should reconcile these rules before marking sentence-length compliance as final.

## 7. Demo Findings

**Status:** In Progress

1. **Rain advice may omit important forecast information.** Test 09 did not summarize the high hourly rain probabilities when no travel times were provided. Test 10 omitted the 88% departure rain probability while mentioning the 31% return probability.
3. **Sentence-length requirements are inconsistent and the backup output exceeds them.** The contract allows 2–3 sentences, the prompt says exactly 2, and the fact checker rejects 3 or more. Test 10 returned four sentences; Tests 01–09 returned three.

These are preliminary findings. Confirm expected behavior with the team before filing or labeling them as confirmed bugs.

- [x] Record the 10 live API responses.
- [x] Document preliminary quality findings.
- [ ] Confirm expected rain-summary behavior with the team.
- [ ] Confirm the authoritative sentence-length requirement.

## 8. Reviewer Sign-off

**Status:** Pending

- [ ] Angela completed the final review of all 30 outputs.
- [ ] Khair reviewed the results.
- [ ] Findings were shared at the team demo.
