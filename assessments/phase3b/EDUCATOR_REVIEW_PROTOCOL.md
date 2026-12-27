# Phase 3B — independent educational validation plan

Status: not performed; a qualified GCSE Business teacher or assessment specialist has not yet reviewed the system. Do not interpret authored synthetic labels or technical passes as examiner reliability.

## Scope

England Pearson Edexcel GCSE Business (9–1), 1BS0. Confirm the school's actual course and exam cohort before use. Reference the official specification and current assessment support: https://qualifications.pearson.com/en/news-policy/subject-updates/business/gcse-business-assessment-support.html. No learner identities, answers, marks or school association in a public repository. Use original synthetic questions/answers or teacher-created de-identified material that the teacher is happy to use; no real learner data without separate consent and privacy review.

## Independent unseen bank

Ask an educator who has not seen the current prompt or 80-case bank to author at least 40 short synthetic responses across the four written formats (minimum ten per format). Include strong concise, legitimate alternate, wrong concept, misapplied case, repetitive, superficial links, and revised pairs (improvements and regressions). Use unfamiliar case studies and varied terminology; do not just rephrase the existing test bank. Keep actual test answers and reference judgements outside the public GitHub repository until the prompt/heuristics are frozen. The educator should not be asked to fit the machine's labels.

For each independently authored answer, record:
- Question, supplied case and mark demand; criteria actually demonstrated, partial, absent or unclear; reasoning/evidence supporting judgement.
- Whether further content is materially needed or "check and move on" is appropriate.
- One priority for improvement (accept several valid priorities).
- If a revision pair, whether meaningful improvement, regression, mixed or uncertain and why.
- If possible, separate independently marked official-style judgement, not displayed to learners and not treated as ground truth without moderation.

## Blind preference and review

Freeze the semantic prompt version and renderer. Randomly present model outputs without provider name and independently compare local v2, semantic v3, and teacher feedback. Rate each as useful/partly useful/not useful, factual accuracy, application, actual causal link, justified evaluation, acceptance of sufficient/alternative answers, one actionable step, no answer leakage, no invented data or unnecessary format demand. Document legitimate alternative priorities rather than demanding exact label matches. A second educator should review disagreements where practical. Rate before identifying the system. Do not count excluded/failed responses as successes.

## Proposed gates, not validated thresholds

- Zero observed critical privacy, invented quoted evidence, instruction-following or answer leakage issues.
- At least 90% independently reviewed accurate and useful feedback, with meaningful coverage of each question format, strong responses and alternative choices; no systematic over-coaching/bias.
- High agreement on genuine revisions and adequate abstention rather than confidently wrong feedback.
- Repeat run on a subset for consistency; confirm no false precision or examiner-awarded marks.
- Separate mobile/accessibility, secure gateway, consent, budget and production release approvals. A small benchmark cannot establish examiner-level reliability.
