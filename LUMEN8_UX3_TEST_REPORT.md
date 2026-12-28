# Lumen8 UX-3 — Motion and premium polish
**28 December 2026 · isolated development candidate · production not authorised**

## Baseline and scope
Owner confirmed UX-2 was good and requested continuation. UX-3 branches from UX-2 development commit `27bb5ecbda0ac4e15b530a7b5f6175b52314b58f` (includes the staged result → review → Back correction). The public UX-2 artifact is still `be25974da0bd3ec43ed5863e4a98fa32dbbbedf3`; its development counterpart is `12dbd54ae421ae96b3a2ffa0db991e7922c24f9a`. Neither earlier preview nor live app is modified. Phase 3B remains on its own branch. New generated preview only: `docs/lumen8-ux3/index.html`; key `lumen8-business-ux3-preview-v1` with own navigation preference key. No real learner data, Azure, network processing, scoring or reward changes.

## Implementation decisions
- Original palette, typography, Lumi and four named destinations retained. Consistent original line SVGs for destinations, mission states, stage states, Back and rewards, with visible labels and hidden decorative icons. Subtle card depth, more distinct current stage and gold-only XP treatment; no new navigation destination.
- Shared 90/130/150/210/200/250/300/440 ms timing tokens and ease-out motion. Direction follows stage/route/topic relationship. Common controls acknowledge taps without functional delays; prior animations cancel on render/navigation and runtime reduced-motion changes. Native scrolling and typing untouched; browser lacking Web Animations or matching capability simply presents final state. No wait, blocking overlay, custom scrolling, shake or confetti.
- Native disclosure/hint/packet opens from the top of its content; no fixed overlay, fake waiting state or extra focus trap. No repeated opening animation for saved open details. Actual progress meters animate only known changed values on the same page/topic or previously observed Journey/Progress; latest ARIA value stays authoritative.
- Completion has one short Lumi flourish only on new saved written history, and a separate gold reward flourish only for actual newly awarded XP. Returning to a result or refreshing cannot replay the celebration; zero-XP replay remains valuable. Existing feedback and self-review caveats remain. On-device technique checks are labelled as such. No simulated AI pending or scoring: local engine is synchronous; existing explicit ChatGPT handoff/copy failure guidance remains, and save failure remains visible with recovery instructions. Future real Phase 3B loading/fallback must connect to its authorised contract rather than an invented state today.
- Reduced motion disables spatial effects and animation (including inherited Phase 2 result bounce); disabled controls receive no press motion. Keyboard/VoiceOver and mobile performance still need actual device evaluation.
- Selective principles deferred: custom rubber banding/tilt, ornamental stagger, arc, exaggerated shake; no new motion where it would distract from learning.

## Tests — executed locally (synthetic VM/DOM and simulated Web Animations)
| Check | Result |
|---|---|
| `node build-lumen8-ux3.mjs --check` | PASS; deterministic frozen production/UX-1/UX-2 baselines and UX-3 artifact |
| `node tests/lumen8-ux3-smoke.cjs` | PASS; four tabs/icons, full guided/independent flows, direction, synchronous navigation, earlier read-only stages, exact review/resume, actual saved-result one-shot and zero-duplicate rewards, preference-change cancellation, missing animation API, no typing animation, actual meter change, origin-aware reveal, storage-failure warning, UX-1/2/production key sentinels, unchanged question/coach scripts, CSP |
| `node tests/lumen8-ux2-smoke.cjs` | PASS incl. staged Back correction and exact saved answers |
| `node tests/lumen8-ux-smoke.cjs` | PASS exact history, topic, scroll, route, origin, storage |
| `node tests/lumen8-phase2-smoke.cjs` | PASS released artifact, 22 missions/128 questions, learning/reward/legacy compatibility |
| `node tests/lumen8-smoke.cjs` | PASS Phase 1 and legacy preservation |
| `node tests/business-smoke.cjs` | PASS original Business |
| Local browser | Chromium launcher exists but actual browser binary is missing; Playwright browser executables absent. No visual, FPS, real-browser Safari or device claim. |

These tests exercise actual app code in a synthetic runtime, not real-browser animation rendering, actual touch responsiveness, screen readers, keyboard or iPhone layout. Device QA remains part of the UX-4 gate. No production release or migration. Preview publication requires separate owner approval; do not modify earlier published artifacts.

## Owner iPhone test
Use fictional answers only. Switch among four tabs; rapid tap Back/next, review earlier stage and return to current saved stage; type, Save & exit/reopen; finish a mission, see gold XP and one Lumi reaction, then review exact answer and Back without repeated reward. Turn Settings → Accessibility → Motion → Reduce Motion on and repeat. Inspect small viewport, keyboard, visibility of safe-area actions and readable labels. Report any distracting motion or stale focus.
