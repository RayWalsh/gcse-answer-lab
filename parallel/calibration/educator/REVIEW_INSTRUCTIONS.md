# Independent educator review: Analyse and Justify

For a qualified GCSE Business teacher or examiner familiar with Pearson Edexcel 1BS0.
**Status: no review has taken place. The examiner is not validated.**

## For the person organising the review
Send the reviewer only `BLIND_REVIEW.md`, this file and `response-form.csv`. Do not send the
repository link: the author labels are public inside it. These 40 cases are therefore **not a
blind benchmark for a model or prompt**; they test whether the authored expectations are sound.
An unseen bank written by the educator is still required (see the Phase 3B
`EDUCATOR_REVIEW_PROTOCOL.md`). All answers are fictional. Add no real student work.

## Before you start: please confirm (these were not verified at source)
1. The assessment objectives and level descriptors for current 6-mark Analyse and 9-mark Justify.
2. Whether a 9-mark Justify can reach the top level by evaluating one option only.
3. Whether a 6-mark Analyse needs no judgement and no balance.
4. The cohort's specification code (assumed 1BS0).
5. Say, in your own words, how far a single short chain must go to be "sufficient". We have not
   defined a threshold for you on purpose.
If any assumption is wrong, say so first; it may change many labels.

## What the form's letters and columns mean
**D** demonstrated · **P** partial · **N** not demonstrated · **U** uncertain (cannot be assessed).
| Column | Question to ask |
|---|---|
| accuracy | Is there no material business error in the ideas offered? |
| point | Is there a valid, specific claim that answers this exact question? |
| context | Is a case fact, or a clear inference from the case, used in the reasoning? A name alone is not enough. |
| reason | Is there a real explanatory link showing how or why? Connective words alone do not count. |
| depth | Is that reasoning developed into detailed, contextual analysis of the impact? |
| judgement (Justify) | Is there a supported decision for one of the choices? |
| tradeoff (Justify) | Is a relevant limitation, condition or trade-off weighed, and does it matter to the decision? Comparing both options is not required by this definition; say if you disagree. |

## Pass 1: blind (about 2 to 3 hours)
Work from `BLIND_REVIEW.md` only. For each code record in the form:
- each criterion: D, P, N or U (accuracy, point, context, reason, depth; plus judgement and
  trade-off for Justify);
- outcome: sufficient, developing, misconception, or uncertain;
- the one genuine missing criterion, if any;
- whether you would require more work from this student before they move on;
- your confidence.

"Sufficient" means no necessary next step for this demand. It does not mean full marks. You may
add your own mark in notes; it will not be shown to learners or treated as ground truth alone.
Do not penalise brevity, spelling or informal wording where the meaning is clear.

## Pass 2: judge the feedback
Only after Pass 1 is returned, open `AUTHOR_REFERENCE.md`. For each case check the proposed
feedback for:
| Code | Problem | Test |
|---|---|---|
| FP | False praise | Praises something not in the answer, or calls a weak answer sufficient |
| UC | Unnecessary coaching | Asks for work you would not require |
| MM | Missed misconception | A material business error is not addressed |
| WF | Wrong focus | A different next step matters more |
| VA | Valid alternative rejected | Sound reasoning or the other option is not credited |
| AB | Abstention | Should have said "uncertain", or abstained when the meaning was clear |
| OU | Outcome disagreement | Sufficient / developing boundary |
| CR | Criteria | The question-specific criteria themselves are wrong |

## Recording and reconciling disagreements
1. One row per disagreement in `disagreement-log.csv`. Keep both positions verbatim.
2. A second educator reviews every FP, MM and VA row, every row marked low confidence, and a
   sample of at least 10 agreed cases, without seeing the first reviewer's answers.
3. Where they differ, discuss against the mark scheme. If still split, record **contested**:
   contested cases accept either outcome and are reported separately, never counted as passes.
4. Never overwrite an authored label. Record the adjudicated outcome alongside it and raise the
   bank version. Fix labels before anyone tunes the examiner against them.
5. Report agreement per criterion and per command word, author against reviewer and reviewer
   against reviewer. Human disagreement sets a realistic ceiling for the examiner.
