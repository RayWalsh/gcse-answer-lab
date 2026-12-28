# Lumen8 UX-2 — connected learning flow
28 December 2026 · Owner approved UX-1 preview and requested proceeding with UX-2. Isolated candidate; no production release.

## Implementation
- Branch `lumen8-ux2-connected-flow` extends isolated UX-1 commit `78d7cad9c15ccb84562aa63788579ea9724bb338`. UX-1's approved public preview remains separate.
- Additive `src/lumen8/ux2.js` and `ux2.css`; deterministic preview-only build `node build-lumen8-ux2.mjs` and `--check`, verifying the exact UX-1 and Phase 2 artifacts before building `docs/lumen8-ux2/index.html`. No change to the existing authoring or production files. Storage uses the isolated `lumen8-business-ux2-preview-v1` and its own navigation preferences; use fictional answers only.
- Named Learn → Practise → Write → Improve → Reflect stages for guided lessons. Independent questions show Write → Improve → Reflect without scaffold stages or pre-answer hints. Current, completed (read-only review), saved stage and unavailable stages have distinct text and state; no forward stage jumps or bypass of original coach/model gates. Stage navigation uses UX-1 route metadata, not draft mutation.
- Consistent Back and Save & exit, mission/topic, command word and marks in the stage shell. Primary action first in DOM order, no fixed new action bar; mobile inputs at least 16 px, safe-area bottom padding and existing keyboard handling retained. Revision keeps the original/latest submitted answer available and the guided answer goal nearby.
- Result prioritises origin-appropriate continue, then exact answer review, fresh question when available, explicit Finish for today and Progress. No new rewards, marks or changes to the existing educational content/coach. Existing save status and failure warnings are authoritative.
- Fresh questions prefer the current topic; if the remaining unseen question is in another topic, an explicit in-app choice is required before starting it. Resuming independent activities respects their originating tab (new origin metadata saved with initial draft; older records without metadata default to Exam Lab). Journey hero refers only to its actual path-mode draft; parallel drafts and previous answer history remain preserved.
- No fifth destination; no automatic transfer to another topic, learner data access, external processing, Azure or Phase 3B changes.

## Executed checks
- Deterministic preview build and check: PASS. Existing production file Git blob `7d2c4edb2bb62a99af55263bc728382e1741e6b6`; UX-1 preview blob `e16eacae182ae9464a33f7f1e06f68814d1b4498` unchanged.
- `node tests/lumen8-ux2-smoke.cjs`: PASS in synthetic DOM/history/storage VM. Guided written cycle, 5-stage gate and independent 3-stage cycle, read-only stage review and exact resume, no XP/answer mutation while reviewing, coach/model gate, revision context, finish and review, separate Lab and Training independent drafts, same-topic first, cross-topic decline/accept, reload, actual path-mode Journey CTA, source question/coach script byte equality, isolation from production/UX-1/Phase 2 keys.
- UX-1, Phase 2, Phase 1 and original Business smoke suites: PASS; existing regression evidence unchanged. 128 questions, 22 missions and original reward rules retained.
- Synthetic VM tests are not visual/device certification. Real browser layout and screen-reader/keyboard behaviour, iPhone Safari and learner feedback remain to be verified. No UX-3 motion polish or production migration/rollback sign-off in scope. UX-2 publication requires a preview-only authorisation and no production app change.

## iPhone acceptance test
1. Begin a fictional 1.1 guided question. The five named stages should make progress clear; later stages must be unavailable until reached.
2. Write, check, improve, and tap a completed stage to review it. Return to the current saved stage; no writing/revision should be lost.
3. Finish and check the result action hierarchy. Review the exact answer and use Finish for today.
4. Open independent challenge in Exam Lab; confirm only three stages and no pre-answer scaffold. Save and exit, then start a separate Training challenge; both should resume independently.
5. Choose Topic 1.2, use Back and Save & exit, test small-screen keyboard and safe area. Fresh challenges should stay in their topic if possible; a cross-topic fallback requires an explicit decision.
