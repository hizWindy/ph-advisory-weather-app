
# Ticket #62 – Payo Quality Review (Week 2)

## 1. Review Information

- **Branch:** `62-payo-quality-w2`
- **Reviewer:** Angela – QA and Docs
- **Source:** `docs/payo-results-w2.md`
- **Total JC outputs:** 20
- **Live Payo outputs:** 10 (Completed)

## 2. Existing Run Summary

| Metric | Result |
|---|---:|
| Planned outputs | 20 |
| Completed outputs | 20 |
| AI-generated outputs | 0 |
| Backup-generated outputs | 20 |
| Errors without output | 0 |

All 20 outputs were generated using the backup response because AI generation returned `NotFoundResponseError`.

Note: The sample forecasts are illustrative test data, not live weather forecasts.

## 3. Scoring Criteria

Scores use a 1–5 scale.

- Naturalness: How natural and conversational the payo sounds.
- Factual accuracy: Whether the weather information and advice match the sample facts.
- Completeness: Whether the Payo communicates important weather risks relevant to the user's situation.

A score of 5 means accurate and complete. A score of 4 means the main facts are correct but some useful scenario details are missing.

## 4. JC's 20 Payo Review Results

| Case | Language | Naturalness | Factual Accuracy | Reviewer Notes |
|---|---|---:|---:|---|
| 01 | Taglish | 3 | 5 | Heat and low rain information are correct. "Lumilim" sounds awkward. |
| 01 | English | 4 | 5 | Correct heat advice and low rain information. |
| 02 | Taglish | 4 | 4 | Correct high rain chance at 5 PM but omits the lower chance at 7 PM. |
| 02 | English | 4 | 4 | Correct departure forecast but omits the improvement later. |
| 03 | Taglish | 4 | 4 | Correct high rain chance at noon but does not mention rain remains high throughout the day. |
| 03 | English | 4 | 4 | Correct midday forecast but incomplete description of the day's rain. |
| 04 | Taglish | 4 | 4 | Correct Delikado heat advice. Mentions unavailable rain forecast despite the scenario asking not to mention rain. |
| 04 | English | 4 | 4 | Correct heat advice but mentions unavailable rain forecast. |
| 05 | Taglish | 4 | 4 | Correct high rain chance at 5 PM but omits the low chance at departure. |
| 05 | English | 4 | 4 | Correct return forecast but omits the low departure risk. |
| 06 | Taglish | 4 | 4 | Correct high rain chance at 7 AM but omits the lower chance at 5 PM. |
| 06 | English | 4 | 4 | Correct morning forecast but omits the improved return forecast. |
| 07 | Taglish | 3 | 5 | Correct Mag-ingat heat and low rain advice. "Lumilim" sounds awkward. |
| 07 | English | 4 | 5 | Correct heat and low rain information. |
| 08 | Taglish | 4 | 5 | Correctly identifies very high rain chance at 6 PM. |
| 08 | English | 4 | 5 | Correct return forecast and practical advice. |
| 09 | Taglish | 4 | 4 | Correct high rain chance but lacks specific laundry advice. |
| 09 | English | 4 | 4 | Correct rain information but lacks laundry-specific advice. |
| 10 | Taglish | 4 | 4 | Correct high rain chance at 4 PM but lacks specific outdoor-work advice. |
| 10 | English | 4 | 4 | Correct rain information but lacks specific work-planning advice. |

## 5. Initial Quality Findings

- All 20 outputs contain 2 sentences.
- Heat levels match the supplied sample facts.
- Rain probability statements match the 60% rainy-hour threshold.
- Some outputs omit useful travel-time information.
- Cases 01 and 07 have an unnatural Taglish expression.
- Cases 09 and 10 need more activity-specific advice.

## 6. Live Payo Testing

### Test 01 – Parañaque City (Taglish)

- Date: 2026-12-09
- Leave: 14:00
- Return: 18:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 0%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3


**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 6:00 PM.

**Evaluation:** Rain and heat advice match the returned weather facts. The message contains three sentences and is understandable. The API returned a backup-generated response. AI generation was not tested because the local OpenRouter API key was not configured.



### Test 02 – Parañaque City (English)

- Date: 2026-12-09
- Leave: 14:00
- Return: 18:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 0%
- Rain at return: 0%
- Naturalness: 4/5 (provisional)
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 0% chance of rain at your 6:00 PM return.

**Evaluation:** The heat and rain information match the returned facts. The message is understandable and provides appropriate heat precautions. AI generation used the backup response.

**Encoding verification:** The source JSON and Python-parsed API response
both contain the correct Parañaque City name. PowerShell displayed
a different character encoding. No application encoding bug was confirmed.


### Test 03 – Manila (Taglish)

- Date: 2026-12-09
- Leave: 13:00
- Return: 18:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 0%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 6:00 PM.

**Evaluation:** The rain and heat information match the returned facts. The advice is understandable, but the wording is repetitive compared with the previous outputs. AI generation used the backup response.


### Test 04 – Quezon City (English)

- Date: 2026-12-09
- Leave: 12:00
- Return: 19:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 0%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 0% chance of rain at your 7:00 PM return.

**Evaluation:** The rain probabilities at departure and return match the returned weather facts. The heat advice is appropriate for the Mag-ingat level. The message is understandable, although the use of the Tagalog heat-level label in an English response could be improved. AI generation used the backup response.


### Test 05 – Manila (English)

- Date: 2026-12-09
- Leave: 06:00
- Return: 17:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 15%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 0% chance of rain at your 5:00 PM return.

**Evaluation:** The return rain probability and heat level match the returned weather facts. The departure rain probability is 15%, below the 60% high-rain threshold. The advice is understandable but does not explicitly mention the departure conditions. AI generation used the backup response.


### Test 06 – Parañaque City (Taglish)

- Date: 2026-12-09
- Leave: 07:00
- Return: 17:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 8%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 5:00 PM.

**Evaluation:** The rain probabilities and heat level match the returned weather facts. The advice provides appropriate heat precautions. The departure rain probability is below the 60% high-rain threshold. AI generation used the backup response.


### Test 07 – Quezon City (Taglish)

- Date: 2026-12-09
- Leave: 08:00
- Return: 16:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 2%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 4:00 PM.

**Evaluation:** The rain probabilities and heat level match the returned weather facts. The departure rain probability is below the 60% high-rain threshold. The advice provides appropriate heat precautions. AI generation used the backup response.


### Test 08 – Manila (Taglish)

- Date: 2026-12-09
- Leave: 10:00
- Return: 20:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 0%
- Rain at return: 0%
- Naturalness: 4/5
- Factual accuracy: 5/5
- Sentence count: 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. May 0% chance ng ulan sa uwian mo ng 8:00 PM.

**Evaluation:** The rain probabilities and heat level match the returned weather facts. The advice is understandable but follows nearly the same wording as the previous Taglish responses. AI generation used the backup response.


### Test 09 – Cebu City (Taglish)

- Date: 2026-12-09
- Leave: Not specified
- Return: Not specified
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: N/A
- Rain at return: N/A
- Naturalness: 4/5
- Factual accuracy and completeness: 3/5
- Sentence count: 3

**Actual Payo:**

> Based sa heat level, mag-ingat sa init ngayon. Magdala ng tubig at humanap ng lilim. Tignan muna ang latest forecast bago ka umalis.

**Evaluation:** The heat advice matches the returned Mag-ingat level. However, the hourly forecast shows high rain probabilities throughout much of the day, reaching 100%. The generated advice does not communicate the high rain risk and only recommends checking the latest forecast. AI generation used the backup response.


### Test 10 – Cebu City (English)

- Date: 2026-12-09
- Leave: 08:00
- Return: 18:00
- Source: backup
- Heat level: Mag-ingat
- Rain at departure: 88%
- Rain at return: 31%
- Naturalness: 4/5
- Factual accuracy and completeness: 3/5
- Sentence count: 4

**Actual Payo:**

> The heat level is Mag-ingat today. Drink water and take breaks in the shade. There is a 31% chance of rain at your 6:00 PM return. Bring an umbrella.

**Evaluation:** The return rain probability and heat level match the returned weather facts. However, the advice omits the 88% chance of rain at departure. The response also contains four sentences, exceeding the target of 2–3 sentences. AI generation used the backup response.

Status: Completed (10/10 tests)

- [x] Test 10 live Payo outputs through `/payo`.
- [x] Record actual API responses.
- [x] Check rain accuracy.
- [x] Check heat accuracy.
- [x] Check sentence count.
- [x] Check naturalness (provisional scores).


## 7. Live Testing Summary

A total of 10 live Payo API requests were completed successfully.

| Metric | Result |
|---|---:|
| Total live tests | 10 |
| Successful API responses | 10 |
| AI-generated responses | 0 |
| Backup-generated responses | 10 |
| Responses with 2–3 sentences | 9 |
| Responses exceeding 3 sentences | 1 |
| Tests with notable rain-information omissions | 2 |

### Key Findings


1. **AI Generation Configuration Issue**

   All 10 live Payo requests returned `source: backup`.

   Investigation confirmed that the `OPENROUTER_API_KEY` environment variable is not configured in the local backend environment.

   The active Payo implementation uses the backup generator when the API key is missing. Therefore, AI generation was not tested during these 10 requests.

   **Status:** Blocked by missing API configuration.

   **Action:** Coordinate with the AI Integrator to obtain the appropriate test configuration and verify AI generation separately.


2. **Incomplete rain advice:** Test 09 did not mention the high rain probabilities shown in the hourly forecast. Test 10 omitted the 88% rain probability at departure.

3. **Sentence length:** Test 10 produced four sentences, exceeding the target of 2–3 sentences.

4. **Heat accuracy:** All 10 responses returned the Mag-ingat heat level and included appropriate heat precautions.

### Overall Assessment

The backend successfully processed all 10 live Payo requests and returned weather facts and generated advice. However, improvements are needed in AI generation, rain-information completeness, and sentence-length consistency.


## 8. Bug Reports and Demo Findings

Status: In Progress

- [x] Document preliminary quality issues.
- [ ] File bug reports for confirmed incorrect outputs.
- [x] Identify the top 3 preliminary issues.
- [ ] Share findings at the team demo.


## 9. Pending Actions

- [ ] Configure OpenRouter credentials and perform actual AI testing.
- [ ] Investigate the NotFoundResponseError recorded in the earlier 20-output run.
- [ ] Review the rain-information omissions in Tests 09 and 10.
- [ ] Investigate the four-sentence response in Test 10.
- [ ] Finalize the scoring of all 30 outputs.
- [ ] Document confirmed bugs in GitHub.
- [ ] Share the top three findings during the team demo.
- [ ] Obtain team review and approval.


## 10. Reviewer Sign-off

Status: Pending

- [ ] Angela completed the final 30-output quality review.
- [ ] Khair reviewed the results.
- [ ] Findings were shared at the demo.