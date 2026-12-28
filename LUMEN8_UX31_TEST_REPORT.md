# Lumen8 UX-3.1 — Gentler motion refinement
**28 December 2026 · owner-authorised isolated iPhone comparison preview · not production**

## Decision and scope
Owner testing of UX-3 described the animations as rushed. Owner approved the more measured motion profile and a second independent iPhone preview. Baseline: UX-3 development commit `bda9e29d3bac1a310e17d984cbed270b93e0bda9`, same published UX-3 HTML Git blob `7788a94926c847b656671dae2a7669f602f19539`. Preserve that artifact and all earlier apps/previews, branches, learner progress and Phase 3B. Build `docs/lumen8-ux31/index.html`, dedicated storage key `lumen8-business-ux31-preview-v1` and independently scoped navigation preferences. No migration, actual learner data, AI/Azure changes, new network access, assessment or educational logic changes.

## Motion comparison
| Token | UX-3 | UX-3.1 |
| --- | ---: | ---: |
| Press | 90 ms | 100 ms |
| Select | 130 ms | 130 ms (unchanged) |
| Tab/topic navigation | 150 ms | 220 ms |
| Lesson stage | 210 ms | 320 ms |
| Hint/feedback reveal | 200 ms | 280 ms |
| Disclosure/menu | 250 ms | 350 ms |
| Actual progress | 300 ms | 500 ms |
| Saved completion / XP flourish | 440 ms | 650 ms |

The approved UX-3 design was front-loaded: its single ease-out curve moved much of the distance in the early part of the animation. UX-3.1 separates fast press/selection easing from gentler route/disclosure easing, uses ease-in-out for genuine meter changes, and apportions actual completion animation into eased small anticipation, lift and settle segments. No new decorative travel or larger effects. Lumi and gold reward finish at their resting transforms, with celebrations still one-shot only on earned/saved events. No timers/waits, animation-driven state changes, blocked interaction, new sounds, or repeated flourishes; prefer reduced motion still immediately cancels active animation and prevents new motion. User test profile deliberately exceeds several previous suggested token ranges; the original approved design-system document remains frozen until owner comparison/sign-off. These timings are animation durations, not measured input latency.

## Tests executed locally
- `node build-lumen8-ux31.mjs --check` PASS. Verifies deterministic exact published UX-3 blob first, recursively checks earlier builds, and verifies output. Review of generated-file diff: only storage key, preview banner, timing/easing definitions and the two celebration keyframe sequences changed. No changes to question data, learning, navigation, save, reward/eligibility, CSP or prior artifacts.
- `node tests/lumen8-ux31-smoke.cjs` PASS: exact chosen durations and curve options, matching CSS/JS timings, horizontal topic and lesson direction, synchronous Back/Next before animation end, mid-flight cancellation, no typing motion, real value progress changes, sheet origin, reward only on actual new saved completion, no repeat on review/Back, reduced-motion preference and missing animation API fallback, failed-save warning; full UX-2 learning flow, exact saved answer, earlier read-only stage/resume, origin-specific parallel drafts and cross-topic permission. Sentinels for production and all known earlier storage/navigation keys preserved; no real learner data.
- `node tests/lumen8-ux3-smoke.cjs`, `node tests/lumen8-ux2-smoke.cjs`, `node tests/lumen8-ux-smoke.cjs`, `node tests/lumen8-phase2-smoke.cjs`, `node tests/lumen8-smoke.cjs`, `node tests/business-smoke.cjs`: all PASS. Seven synthetic test suites total. 22 missions, 128 questions, educational/coach scripts and production key preserved.

Simulated Web Animations tests verify configured duration/easing and state behavior, not actual on-device frame pacing, human perception, measured tap latency or iPhone accessibility. No production release. Owner requested publication as a separate preview. Record deployment and live-browser results centrally; physical iPhone feedback needed before UX-4.

## iPhone comparison
Open UX-3 and UX-3.1 in separate tabs, use fictional answers. Compare switching topics/tabs, Learn → Practise and Back, hint open, progress change and one saved completion. Try rapid navigation while animating (should not wait), typing and Save & exit. Turn on Reduce Motion and repeat. No real learner answers should be pasted/imported.
