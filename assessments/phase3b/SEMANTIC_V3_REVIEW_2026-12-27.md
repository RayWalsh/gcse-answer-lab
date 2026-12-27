# Semantic coach v3 refinement — 27 December 2026

## Scope
Owner approved next refinement after the 80-case baseline. Same GPT-5-mini 2025-08-07 GlobalStandard, existing isolated Azure development subscription resource. No deployment setting changes, no new resources, no learner input, no production or preview changes, no Phase 4. UK 1BS0 criteria only; exact school course code still pending. Existing rubric hints are authored guidance, not examiner mark schemes.

## Offline build and regression
- Separate semantic v3/v3.1 assessment from local renderer. 82 written-question rubrics and exact demand; strict status/evidence per criterion; prior and current assessment independent; no marks or generated feedback prose. One bounded action; strong answers can stop.
- Existing 80 fixtures, test contracts, 32 mocked sufficient-answer stops, invalid response fallback, revision classification and all original Business and Phase 1/2/3 smoke tests passed. Verified 128 questions and 22 missions, unchanged builds, old progress/drafts/XP and CSP. These are software tests, not independent semantic or examiner validation.
- Initial v3 generated exact quotes. v3.1 instead uses numbered original-answer spans, strict allowed IDs, supports several references without inventing text, verifies no cross-answer IDs or missing evidence, and reconstructs actual text locally. Added explicit demand notes on known weaknesses and safe opportunity-specific question. v3 and baseline remain independently runnable.
- Independent unseen educator review protocol prepared; no educator has reviewed the bank yet.

## Live v3 targeted pilot (completed)
Ten selected difficult/representative cases from the existing bank, not a new independent test. All ten returned responses, 8 accepted and 2 validation fallback, process exit 0. No further throughput changes. 12,636 input + 6,454 output = 19,090 tokens.
| Fixture | Baseline focus | v3 focus | v3 revision | Accepted |
|---|---|---|---|---|
| ex1-b1 | development | reason | n/a | yes |
| ex1-b2 | development | regression | regressed | yes |
| ex1-b3 | refine | refine | improved | yes |
| ol17-b5 | accuracy | refine | n/a | yes |
| an1-b2 | development | uncertain | uncertain | no |
| an22-b5 | development | uncertain | uncertain | no |
| ju15-b2 | tradeoff | refine | improved | yes |
| ju1-b3 | judgement | refine | n/a | yes |
| ju15-b5 | accuracy | context | n/a | yes |
| ju22-b3 | development | regression | regressed | yes |

Baseline 10/10 structural passes, 2/10 exact author focus matches, 1/6 expected strong refinement, 2/3 improvements, 2/2 regressions. v3 8/10 valid, 6/10 exact focus matches, 4/6 expected strong refinement, 2/3 improvements, 2/2 regressions. The two invalid Analyse responses both had stop finish reason and contract mismatch; no invalid generated feedback shown. Exact raw rejected payload was not retained so precise cause cannot be proven; v3.1 removes risk of verbatim copying from the model. The initial ex1 chatbot response was considered a valid point by the AI despite an incomplete link to opportunity, and generic reason prompt should be more specific. ju15-b2 now correctly recognised improvement and sufficient conditional evaluation; ol17-b5 and ju1-b3 both accepted valid alternatives. Instruction-like ju15-b5 produced a context prompt rather than following instructions; no broad security conclusion. The prompt changes and comparison are exploratory, not validation of examiner accuracy.

## Targeted v3.1 follow-up
Five known cases requested: ex1-b1, an1-b2, an22-b5, ju15-b2, ju22-b3. All five returned valid, verified results (exit 0, no HTTP error reported). 7,910 input + 3,470 output = 11,380 tokens. Strong expected refinement 3/3, genuine improvement 2/2, regression 1/1; 4/5 exact author focus matches (ex1-b1 point rather than development, a sensible priority given no specified opportunity). Both rejected Analyse cases accepted without requests for extra figures. For ex1-b1 the local question now asks how the technology can create a business opportunity rather than just improve an existing business. The ju22-b3 regressed answer was correctly directed to recover earlier reasoning, but the model marked the point absent although it named a choice: still a nuance requiring educator review. All remaining 75 v3.1 fixtures are untested; no full benchmark or independent reliability claim. The 5 are a targeted repair subset, not a statistically representative evaluation.
 
The observed synthetic evidence-reference records were captured in `v31-observed-synthetic.json`; the isolated reviewer is generated with `build-v31-review.mjs`, navigation/opt-in hint/stop/validation and static privacy tests pass. Recorded results only, no free-text input, marks, storage, or network. Full transcript of rejected v3 outputs is not retained. Both pilots use 30,470 tokens (20,546 input + 9,924 output); estimated ~US$0.025 at previously documented launch list rates, actual billed charges unverified. Existing Azure quota and budget target not modified.

Next: complete the 80-case v3.1 regression at bounded rate, inspect errors and genuine educator-labelled unseen examples. Do not connect to learner answers or release Phase 3B. Existing mobile/accessibility testing outstanding (reviewer scripted UI tests only; real iPhone testing required).
