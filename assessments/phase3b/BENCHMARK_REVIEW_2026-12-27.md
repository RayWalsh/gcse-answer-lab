# Phase 3B — live synthetic benchmark, 27 December 2026

## Scope and protocol

Owner confirmed that exclusively UK means examination criteria, not processing geography. The versioned profile is England Pearson Edexcel GCSE (9–1) Business 1BS0 v2. The school's current entry code remains unconfirmed. Azure GPT-5-mini 2025-08-07 GlobalStandard; existing isolated development resource only. Model and prompt identical across all batches; transport and pacing only changed when throttled. No real learner data, answer keys, identity, or app/browser state were transmitted. No production integration or marks.

Eighty original synthetic fixtures across 16 questions, 20 of each Outline, Explain, Analyse and Justify. The bank includes 16 partial, 16 improved, 16 alternative, 11 incorrect, 7 superficial, 5 weak-application, 4 vague, 3 regression, 1 wrong-application and 1 instruction-like answer. Nineteen paired revisions. Labels are author-proposed, not independent examiner judgements. Public reserved subset is not independent held-out data.

## Interim snapshot — 52/80, remaining run active

All 52 accepted responses passed structural validation; 17 exact focus matches; 11/11 labelled improvements and 2/2 regressions recognised; 2/21 reference-labelled strong answers received the expected refine focus. Tokens: 38,950 input + 15,643 output = 54,593. Median response latency 2,547 ms, range 1,552–3,977 ms. Two earlier throttled runs stopped and restored temporary quota; continuation remains active using the same model and prompt, slower pacing and bounded 429-only cooldown. Actual billing and full completion pending.

## Assessment review method

- Structural validity: exact JSON schema, permitted enums, literal evidence substring, length and revision-status contract. This is mechanical, not educational accuracy.
- Exact focus agreement: descriptive match to the authored expected focus; legitimate alternative focus can disagree.
- Revision direction: compare improved/regressed labels with authored pair expectation.
- Recognition of sufficient responses: expected `refine` focus for the 32 strong/improved/alternative fixtures. An exact match does not mean the accompanying action is restrained.
- Qualitative review: question relevance, actual semantic correctness, earned strength vs polite neutral acknowledgement, one actionable next step, adequate application and justified evaluation, alternative valid responses, no invented data, no compulsory example or extra paragraphs, and no answer leakage. Representative examples only; educator review needed before any reliability claim.

## Qualitative findings (representative examples from first 43 reviewed)

| Fixture | Observation | Why this matters |
|---|---|---|
| ex1-b2 | Correctly labelled regression, but praised vague technology usefulness and suggested sales/cost outcomes. | Change detection is better than local keyword matching, yet vague wording is not a demonstrated point. |
| ex1-b3 | Correctly labelled improvement and refinement, but requested another specific industry or enquiry. | A sufficient answer should receive a brief independent check, not a demand for further content. |
| ex10-b2 | Demanded a real-business example for a developed Explain answer. | AO1 Explain (3) does not mandate context. |
| ex10-b3 / b4 | Suggested repeat purchases or higher sales as an added-value mechanism. | Sales volume alone is not added value per unit; do not force generic financial outcomes. |
| ex16-b1 | Supplied the correct definition of secondary research and lower cost/faster information as example advantages. | A large portion of the answer was given before the learner could reason independently. |
| ex20-b1 | Asked how a market map would show customers will buy. | A gap may suggest opportunity; the map alone does not establish demand. |
| ol1-b5 | Requested a numeric prediction for additional bookings from an already plausible alternative. | No quantification is available or required. |
| ol5-b1 | Supplied the specific savings-loss scenario in the action. | This effectively provides the answer to a 2-mark Outline. |
| ol5-b3 | Identified the contextual savings-loss reasoning yet selected accuracy and requested extra development. | Strong concise answers need acceptance, not fabricated error. |
| ol17-b5 | Demanded the exact phrase “less sugar” in place of a valid paraphrase “less sweet drink”. | Do not turn case application into a keyword test. |
| ol22-b2 | Requested additional details about the lunch deal and protecting profit margins even though question needed a 2-mark outline. | Unnecessary elaboration and changed demand. |
| an1-b1 | Asked the learner to quantify extra repairs using a hypothetical 30-minute saving that was not in the case. | Unnecessary invented data and calculation request. |
| an1-b2 | Asked to quantify extra jobs and revenue despite insufficient numeric data. | A strong causal analysis does not need unsupported numerical estimates. |

Descriptive lexical check on first 43 accepted results: 24 contain explicit example cues in action/question (e.g. or for example), 4 contain quantification request wording; mean combined action/question length 244 characters, maximum 351. These are wording flags for review, not automatic evidence of educational failure.

## Further representative findings from Analyse and Justify responses

| Fixture | Observation | Why this matters |
|---|---|---|
| an22-b3 | A developed contextual chain on cheaper rival lunches, revenue, fixed costs and fast-service differentiation was acknowledged, then the coach asked how many office workers visit and their price sensitivity. | The case does not provide these figures, and a strong answer should not be penalised for not inventing them. |
| an22-b5 | A valid alternative chain concerning menu expansion, sales, ingredient costs and slower service was recognised, but coaching moved to how the business could adapt its kitchen and measure the effect. | This changes a six-mark analysis into an operational recommendation; a brief refinement check would be better. |
| ju1-b2 / b3 | Both supported conditional recommendations were accepted as relevant, but the model requested current appointments and repair-capacity figures that were absent. | Distinguish an appropriate conditional judgement from unsupported speculation; both options may be defensible. |
| ju1-b4 | Recognised an attempted choice but asked for comparisons and numerical estimates of costs and repairs. | Too many improvements at once, and data not given. |
| ju15-b2 | Revised a one-sentence tasting point into a developed contextual chain, included time and sample limitations, and justified the choice conditionally against a questionnaire. Model classified change as `mixed` rather than `improved`, requiring a balanced evaluation of the other option. | The learner has made a clear improvement; 1BS0 Justify does not mandate evaluating both options. |
| ju15-b3 | Recognised a valid alternate questionnaire decision, conditional judgement and trade-off, then asked for a specific numerical trigger threshold not in the case. | Do not invent numeric thresholds or demand additional justification when answer is already developed. |

## Recommended next design (proposal only)

Do not deploy this prompt directly to learners. Split the semantic assessment from student-facing coaching. Use the 82 authored question rubrics and exam profile to provide criteria IDs and question demands; require evidence for each assessed requirement and explicit states `demonstrated / partial / not demonstrated / uncertain`. Do not use indicative answer wording as mandatory. Let the semantic layer choose a single missing link or accept sufficient responses. Select a pre-approved local coaching question for that focus and demand rather than free-form action text; show earned strength only when it is genuinely supported. If uncertain, use neutral self-review. Allow progressive hints only at the learner's request. Preserve independent write, revise, compare and model-last flow. Validate the revised design against educator-reviewed, unseen examples, including correct alternative answer paths, before seeking separate consent for any real learner data.

References: [Pearson 1BS0 official assessment support](https://qualifications.pearson.com/en/news-policy/subject-updates/business/gcse-business-assessment-support.html); [Pearson specification](https://qualifications.pearson.com/content/dam/pdf/GCSE/Business/2017/specification-and-sample-assessments/gcse-business-spec-2017.pdf); [Azure deployment types](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/deployment-types).
