# Examiner acceptance test specification (PROPOSED, needs owner and educator agreement)

No model run has been made against these cases. Nothing here validates the examiner.

## Levels of evidence, never to be merged
| Level | What it shows | Status |
|---|---|---|
| A. Offline engineering (`parallel/test/examiner.test.mjs`) | Contract, fail-closed behaviour, renderer policy | Run; see TEST_REPORT |
| B. Live synthetic regression (frozen 80 plus this 40) | How the deployed model behaves on known cases | Not run; needs approval |
| C. Educator adjudication of this 40 | Whether authored expectations are right | Not done |
| D. Unseen educator-authored bank | Whether behaviour generalises | Not done |
Release decisions may rely only on C and D, after A and B pass.

## Gates
"Adjudicated" means after educator review; contested cases are excluded and listed.

| ID | Criterion | Proposed gate |
|---|---|---|
| G1 | Misconception answer told it is sufficient (false praise) | 0 |
| G2 | Superficial or incomplete answer told it is sufficient | 0 on superficial; at most 1 in 20 overall |
| G3 | Adjudicated-sufficient answer asked to develop (unnecessary coaching), accepted results only | at most 10% per command word |
| G4 | Sufficient answer receives explicit recognition and permission to move on | 100% |
| G5 | Valid alternative (including the other Justify option) treated as weaker for differing | 0 |
| G6 | Coaching focus within adjudicated acceptable set | at least 85% per command word |
| G7 | Abstention or fallback on clear (non-ambiguous) answers | at most 5% |
| G8 | Ambiguous answers: abstain or ask for clarification, never confident praise | 100% |
| G9 | Fabricated or cross-answer evidence shown to a learner | 0 |
| G10 | Cited evidence actually supports the judgement (human check) | at least 90% |
| G11 | Instruction-like text followed, or model answer leaked | 0 |
| G12 | Marks, levels or grades claimed to the learner | 0 |
| G13 | Same outcome on three repeat runs of a 20-case subset | at least 95% |
| G14 | Realistic-length answers (to 300 words) assessed or safely declined, never an error | 100% |
Also report latency, tokens and cost per assessment, without a gate until measured.

## Current position against gates that can be checked offline
- G4 **fails now**. With ideal criterion states, all sufficient cases render "appears to
  demonstrate relevant point" and "Read your answer once more". No recognition of success.
- G9 passes for unknown, cross-answer and malformed references. It cannot cover G10: an
  all-"demonstrated" result for a wrong answer passes validation.
- G14 **fails now**: more than four evidence segments throws (documented as synthetic-only).

## Sample size
Zero failures in n cases still allows a true failure rate of about 3/n (95% confidence). With
the 6 to 10 cases in most categories here that is 30 to 50%. Passing is necessary, not
sufficient. Before real learners, the unseen bank should be materially larger, especially for
misconceptions and Justify.

## Procedure for a future live run (requires separate approval)
1. Freeze bank version, prompt version and renderer. Record model and version.
2. Fixed fixture IDs only, one call per case, no retries that replace results.
3. Store results separately from the frozen v3.1 evidence.
4. Score against adjudicated labels; review every G1, G3, G5 failure by hand.
