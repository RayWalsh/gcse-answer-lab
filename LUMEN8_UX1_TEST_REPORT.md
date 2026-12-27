# Lumen8 UX-1 — isolated navigation candidate
27 December 2026 · Preview only; production promotion not authorised.

- Branch: `lumen8-ux-navigation-motion`; base `b3bb0952465562188463b8fa348258ee9fd1ba19` (released Phase 2).
- Build: `node build-lumen8-ux.mjs` and `node build-lumen8-ux.mjs --check`. The builder verifies the exact Phase 2 production composition and writes only `docs/lumen8-ux/index.html`; no production switch.
- Storage: `lumen8-business-ux-preview-v1` and independent `:navigation` preferences. Use fictional answers; no production key access, Azure calls, or automatic network requests. Existing CSP retained.
- Source: additive `src/lumen8/ux.js` and `ux.css`. Existing Phase 2 question/coach scripts, reward and save logic unchanged. No changes to Phase 3B.

## What changed
- Exactly four tabs, detail screens retain the origin tab. Journey shows one topic at a time, scoped hero, explicit question/mission state, independent per-topic scroll.
- Finished single attempt opens read-only exact question, original/revised text, recorded revision rounds, saved pasted feedback and local focus; multiple records/drafts list latest completed plus resume alternatives. Completed Phase 2 records imply model reveal because finish is gated; older records without proof do not reveal examples. Practice again and another question are deliberate actions.
- Progress history near top with topic/command/status/question filters, no separate navigation home or duplicate data store. Training revisit opens exact completed record.
- History state contains safe route IDs and view metadata, never answers. Back/Forward, reload, topic/scroll/focus restoration and Save & exit use origin-aware route; earlier stages are read-only rather than invalidating later feedback. Missing records recover to origin or a known completed attempt. Imported replacement invalidates prior route epoch.
- Result return respects origin; fresh result questions stay in the topic when available. Motion overhaul and named-stage UI remain UX-2/3 scope.

## Executed checks
- Deterministic baseline Phase 2 release and isolated preview build checks PASS; UX build and check PASS.
- `node tests/lumen8-ux-smoke.cjs` PASS (VM with synthetic DOM/history/storage): 4 tabs/11 missions per topic, completed 1.1 → 1.2 → exact 1.1 review; original/revised/feedback text, prior model gating, history/XP byte-equivalent while reviewing, Back/Forward/reload, per-topic scroll, previous stage read-only, simultaneous pending and completed attempts, Journey/Exam Lab/Training/Progress origins, separate keys, corrupt storage, 128 questions/22 missions and identical data/coach scripts.
- `node tests/lumen8-phase2-smoke.cjs` PASS (released Phase 2, actual Phase 1 compatibility, independent drafts, rewards/duplicate prevention, coaching/model gate, backup, corrupt/conflict protection).
- `node tests/lumen8-smoke.cjs` PASS (frozen Phase 1).
- Chromium local launch attempted; executable wrapper exists but underlying browser binary missing. VM evidence is not browser/device certification. Actual iPhone Safari, keyboard/safe area/VoiceOver, zoom, native back gesture and learner usability pending. Production migration/rollback and comprehensive accessibility checks remain gates. No real learner data used.

## Owner iPhone test
1. Open the separate UX preview. Complete a fictional Explain answer in 1.1, revise, compare example, finish. Note first and revised answers.
2. Choose 1.2, begin an activity, Save & exit; choose 1.1 and tap the completed mission. It should immediately reopen both answers. No new blank question.
3. Review older attempts, practise again explicitly, save and exit; ensure the completed record and unfinished draft appear separately.
4. Check Exam Lab, Training and Progress return to their own tab, and Progress filters. Use Safari Back/Forward and reload; check keyboard, scrolling, large text, focus and VoiceOver where possible.
5. Report any differences. Do not import real learner progress or promote production before approval.
