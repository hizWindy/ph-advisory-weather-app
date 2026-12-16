# Ticket #84 — heat safety review

The five fixtures are Cases 01, 04, 07, 13 and 15 in `backend/ai/samples.md`. Run both models in both languages with the selected-case benchmark runner. Angela must review the actual outputs; expected wording and mocked tests are not live evidence.

| Case | Heat | Coverage | Angela review |
|---|---|---|---|
| 01 | Mag-ingat | Low rain, no travel | Pending |
| 04 | Delikado | Missing rain data | Pending |
| 07 | Mag-ingat | Both travel times, lower rain | Pending |
| 13 | Mag-ingat | Both travel times rainy | Pending |
| 15 | Delikado | Rainy departure, lower return, minute times | Pending |

Check both languages for an actionable water/shade/avoid-noon-sun tip, exactly two sentences, supported facts, and natural wording. Reject an output that merely mentions heat, or recommends avoiding hydration. The checker is a conservative phrase matcher, not a full semantic verifier.

The shared routing rejects an unsafe primary response and tries the secondary. If neither passes, the existing local backup supplies a heat tip. An injected single model that fails the heat gate goes directly to backup. This preserves the earlier optimization; confirm that interpretation with Khair.

## Coordination with Joan (#68)

Suggested UI wording for Joan to review (not changes to her files):

| Level | Taglish | English |
|---|---|---|
| Mag-ingat | Magbaon ng tubig at lumilim kapag nasa labas. | Bring water and stay in the shade when outdoors. |
| Delikado | Iwasan ang hindi kailangang paglabas; magbaon ng tubig kung kailangan bumiyahe. | Avoid unnecessary outdoor activity; bring water if you must go out. |

- [ ] Angela checked five heat cases (both languages).
- [ ] Joan reviewed app-message wording and coordinated any UI changes.
- [ ] Khair approved.
