# Test report, 28 December 2026

Environment: Linux container, Node 22.24.0, installed Playwright Chromium. No network
services, no model inference, no Azure access, no learner data.

## Automated (executed, passing)
| Suite | Result |
|---|---|
| `node --test parallel/test/*.test.mjs` (bank, examiner contract, engine) | all pass |
| `calibration/build.mjs --check`, `prototype/build.mjs --check` | verified |
| Existing: business, Phase 1, Phase 2, UX-4 production smoke and flow | all exit 0 |
| Existing build checks: Phase 1, Phase 2, UX-4 production | verified |
| Phase 3B at `d30c883`, scratch copy: v3, v3.1, v3.2, Azure offline, bank, gateway, hosted | all exit 0 |

## Browser (executed in headless Chromium)
`parallel/test/prototype-browser.cjs`, 22 checks passing: four tabs, recommendation and
course path separation, no hints before submit, recognition, one optional prompt, assisted
labelling, misconception, abstention, drill isolation, draft resume, Back, storage isolation
with a live-key sentinel, empty and uncertain states, no errors or requests, no overflow and
44px targets at 320/375/390/1280px, reduced motion, focus reachable.

## Findings about the current Phase 3B examiner (offline)
All use the authored criterion states as if the model had returned them. They describe the
**contract and renderer**, not model accuracy.

1. **No recognition of success.** All 20 sufficient cases render "Your answer appears to
   demonstrate relevant point." and "Read your answer once more…".
2. **Brittle sufficiency.** Changing only accuracy, or only depth, to partial turns 20 of 20
   sufficient cases into coaching.
3. **Wrong prompt for wrong case** (L8C-JU-18): asks about the business concept.
4. **Length bound.** Four realistic 7 to 8 sentence answers throw instead of abstaining. The
   v3.2 document states the bound is for the synthetic bank only.
5. **Structural checks cannot stop false praise.** An all-"demonstrated" result for a
   misconception passes validation.
6. Positive: malformed, cross-answer and missing evidence, refusals and truncation all
   abstain safely; no model prose reaches the screen.

## Not tested
Real iPhone Safari, on-screen keyboard, safe areas, VoiceOver, zoom and large text, colour
contrast audit, performance. Model behaviour on the 40 cases. Educator validation. Learner
experience. Pearson requirements at source (the site was blocked; only web-search extracts
and the repository's earlier record were available).
