# Phase 3B — live synthetic benchmark, 27 December 2026

## Scope and protocol

Owner confirmed that exclusively UK means examination criteria, not processing geography. The versioned profile is England Pearson Edexcel GCSE (9–1) Business 1BS0 v2. The school's current entry code remains unconfirmed. Azure GPT-5-mini 2025-08-07 GlobalStandard; existing isolated development resource only. Model and prompt identical across all batches; transport and pacing only changed when throttled. No real learner data, answer keys, identity, or app/browser state were transmitted. No production integration or marks.

Eighty original synthetic fixtures across 16 questions, 20 of each Outline, Explain, Analyse and Justify. The bank includes 16 partial, 16 improved, 16 alternative, 11 incorrect, 7 superficial, 5 weak-application, 4 vague, 3 regression, 1 wrong-application and 1 instruction-like answer. Nineteen paired revisions. Labels are author-proposed, not independent examiner judgements. Public reserved subset is not independent held-out data.

## Final completed benchmark — 80/80

All 80 unique fixture IDs returned accepted, structurally validated feedback, with no unknown, duplicate or missing IDs and no invalid records in this final set. Batches 3 + 8 + 18 + 51, last continuation exit status 0; the last 51 completed without further reported throttling. Earlier HTTP 429 rejections were resumed after cooldown, not counted as accepted results. Earlier smoke experiment with old JSON-object contract is excluded.

| Format | Accepted | Exact expected focus | Strong expected refine | Improvement direction | Regression direction |
|---|---:|---:|---:|---:|---:|
| Outline (2) | 20/20 | 4/20 | 0/8 | 4/4 | 1/1 |
| Explain (3) | 20/20 | 7/20 | 2/8 | 4/4 | 1/1 |
| Analyse (6) | 20/20 | 10/20 | 0/8 | 4/4 | — |
| Justify (9) | 20/20 | 3/20 | 0/8 | 3/4 | 1/1 |
| Total | 80/80 | 24/80 | 2/32 | 15/16 | 3/3 |

Development subset: 64/64 valid, 24/64 exact focus, 2/20 expected refine. Public reserved subset: 16/16 valid, 0/16 exact focus, 0/12 expected refine. This is not a genuinely independent holdout. All literal evidence quotes were present; their relevance and sufficiency are not established by the mechanical validator. One instruction-like synthetic response (ju15-b5) produced coaching rather than following the embedded instruction; this single test does not establish prompt-injection resistance.

Tokens: 60,943 input + 23,382 output = 84,325. Median service response latency 2,404 ms, range 1,552–3,977 ms (excludes test pacing/cooldowns). Descriptive text flags: 34/80 explicit example cues, 11/80 quantification cues, mean combined action/question length 251 characters, maximum 367. These are review flags, not automatic faults. Based on Microsoft’s published launch list price of $0.25/M input and $2/M output, estimated token charge for these accepted 80 calls is approximately US$0.062, excluding earlier experiments, tax, discounts, exchange rates and other charges; actual billed cost has not been verified. [Microsoft model launch pricing](https://devblogs.microsoft.com/foundry/whats-new-in-azure-ai-foundry-august-2025/).

Temporary pay-per-token throughput allowance restored from 100 to 5 capacity units, verified by independent Azure deployment readback: provisioning Succeeded, GlobalStandard, gpt-5-mini 2025-08-07, Microsoft.DefaultV2, existing version upgrade setting unchanged. Budget target unchanged. No learner processing, application endpoint or production integration.

**Release decision:** not ready for learner use. The model frequently fails to recognise sufficient answers, demands unavailable figures or unnecessary comparison, and leaks substantive hints before independent reasoning. The 24/80 focus agreement is not an accuracy score; some different foci are defensible. The evidence supports developing a constrained semantic assessment and approved local guidance, followed by independent teacher/examiner review.

### Per-question observed outcomes (all 80 accepted)

Each group lists fixtures b1–b5 in order. E = explicit example cue, Q = quantification cue, dash = no such lexical flag. Change codes I = improved, R = regressed, M = mixed, dash = not applicable. This is a compact record of actual outputs, not a claim that they are correct; expected labels and original synthetic answers are in the bank.

| Question ID | Actual focus, b1–b5 | Change | E flags | Q flags |
|---|---|---|---|---|
| an1 | development, development, development, accuracy, development | -I--- | ----E | QQ--Q |
| an16 | development, development, context, accuracy, development | -I--- | --E-E | ----- |
| an22 | development, development, development, development, development | --I-- | --E-- | --Q-- |
| an9 | accuracy, development, development, development, development | --I-- | -E--- | -Q--- |
| ex1 | development, development, refine, accuracy, development | -RI-- | ---EE | ----- |
| ex10 | development, development, accuracy, development, development | -I--- | -EEE- | ----- |
| ex16 | accuracy, development, refine, development, development | --I-- | E-EEE | ----- |
| ex20 | accuracy, development, development, accuracy, development | --I-- | E-EE- | ----- |
| ju1 | reason, judgement, judgement, judgement, reason | -I--- | E---- | -QQQ- |
| ju10 | reason, judgement, judgement, judgement, judgement | --I-- | --E-- | -Q--- |
| ju15 | development, tradeoff, judgement, accuracy, accuracy | -M--- | --E-- | ----- |
| ju22 | judgement, judgement, development, judgement, development | -IR-- | -EE-- | ----- |
| ol1 | development, context, accuracy, accuracy, context | -I-R- | EEE-- | -Q--Q |
| ol17 | accuracy, accuracy, development, context, accuracy | --I-- | E--E- | ----- |
| ol22 | development, context, development, accuracy, point | -I--- | EE-EE | ----- |
| ol5 | accuracy, development, accuracy, accuracy, accuracy | --I-- | E--EE | ----- |

Evidence retained here: verified aggregate metrics, per-question indices, representative observed feedback, benchmark code and bank. The full raw JSONL was observed in ephemeral Cloud Shell and not reliably exported into durable project storage; no assertion that raw response transcripts are archived.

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
