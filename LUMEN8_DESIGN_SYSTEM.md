# Lumen8 — UI, navigation and motion design system

**Date:** 27 December 2026
**Status:** Owner-approved direction; detailed implementation targets, not measured live behaviour.
**Companion:** [LUMEN8_UX_NAVIGATION_PLAN.md](LUMEN8_UX_NAVIGATION_PLAN.md) · [LUMEN8_ROADMAP.md](LUMEN8_ROADMAP.md)

## 1. Identity and principles

Every mark makes a difference. Help the learner learn how to construct successful GCSE answers; coach first, model answer last. Make navigation predictable, effort visible, mistakes safe and motion responsive. Preserve the approved original Lumen8 identity (cream/mint, midnight/navy ink, purple accent, gold rewards, rounded cards, original Lumi). Do not copy another product's visual assets or interface. Mobile-first and age-appropriate, playful without being childish.

## 2. Information architecture and navigation

Four main tabs only, on mobile bottom navigation and desktop side navigation:

| Tab | Purpose | Typical detail |
|---|---|---|
| Journey | Topic-led exam-answer learning | Topic → mission → original question / review or resume |
| Exam Lab | Command-word practice and independent questions | Skill → activity → answer/feedback |
| Training | Short drills and targeted practice | Skill → drill or deliberate retry |
| Progress | Evidence, personal achievements, existing answer history and local backup | History filter → exact question/attempt |

No fifth tab, standalone My Answers destination or duplicate store. Clicking the topic/question itself is the natural retrieval method. Progress secondary history access remains helpful; place a visible shortcut near the top, not solely beneath achievements. Keep nav tab highlighted in detail. Use semantic links/buttons, accessible current state, consistent Back and Save & exit.

### Journey and topic selector

- First show the actual current Journey mission/unfinished activity, not unrelated mode. Use a short subject header and clear next action.
- Topic selector near top: 1.1 Enterprise and entrepreneurship / 1.2 Spotting a business opportunity; expand to more topics with a scalable selector. Maintain per-topic scroll. Topic title, number and completed count are visible, not buried.
- Mission tile: consistent title and status, whole row tappable; icon + text so status is never colour-only. New → Start; unfinished → Resume; completed → Review answer. A completed mission never silently replays. If multiple attempts, expose list and clear latest; tap exact question to open its answer. A new draft on a completed question is distinguished from completed records.
- Return restores originating tab, topic and scroll/focus. Browser Back/Forward works within app while protecting drafts. Route contains only safe IDs/mode, never answer text. Refresh respects valid view, gracefully recovers if record is missing.

### Question review and lesson

- Review header: topic number/name → mission → command word + available marks. Read-only original and revised answers, saved coaching/revision rounds, model only where already unlocked. Explicit Replay and Try another question; retain existing attempts. Do not imply feedback was saved when absent.
- Lesson header: Back (previous stage), topic/mission, Save & exit (origin), named progress stages Learn → Practise → Write → Improve → Reflect. Independent challenges use appropriate shorter stages. Allow review of earlier stages; no forward gate bypass or duplicate reward.
- Keep answer goal, question/context, learner answer and next reasoning prompt prominent. Retain technique-first introduction. Aim: Point → Because → Business consequence for Explain, with other command-word goals unchanged.
- One primary full-width action where useful. Secondary actions progressively disclosed without hiding review or exit. Sticky action area only if it does not obstruct viewport or keyboard; respect safe-area insets. On narrow layouts, one column.
- Save indicator: truthful Saved on this device / Saving / Not saved, with concrete recovery guidance if storage fails. No unnecessary toasts on every keystroke. Keep answer typography and focus stable during updates.
- Result: celebrate completed effort and meaningful learning actions. Primary Continue my journey (or origin-appropriate action), secondary Review answer, tertiary Try a fresh question/finish today. Warn if fresh challenge changes topic. XP is not marks or certified mastery.

## 3. Visual system

Keep the approved palette and existing source tokens as starting point; standardise rather than invent a new visual identity. Proposed semantic tokens below guide implementation; resolve exact values against current approved stylesheet and test contrast before ship.

| Token | Role |
|---|---|
| surface / background | Cream, light neutral main canvas; white or subtly tinted cards |
| ink / muted | Midnight/navy text, subdued legible secondary text |
| primary / primary-pressed | Mint/green for main action, current focus, success; darker accessible pressed state |
| accent | Purple for optional skill/challenge accents; not a competing primary |
| reward | Gold for XP and achievement; never grade |
| error / warning | Calm, readable feedback; no punitive red flashes for a learner's answer |
| border / shadow | Subtle definition, focus outline and consistent depth |
| focus | Visible keyboard/assistive focus distinct from hover, selection and status |

- Use a coherent line icon family (Journey, Exam Lab, Training, Progress, Back, Review, Resume, Check), with text labels. Reserve Lumi and selected illustrations for supportive/meaningful moments. Keep original assets.
- Proposed 4/8 px spacing grid, card padding 16–20 px, radii 12–20 px; preserve approved overall styling. Comfortable readable body text (target at least 16 CSS px for inputs to avoid mobile zoom), responsive headings, sufficient line height, no tiny essential labels.
- Touch targets aim ≥44 × 44 CSS px; separate competing controls. Use thumb-reachable primary actions, consistent placement. Good text/control contrast, visible focus, semantic headings, landmark navigation and appropriately polite status updates.
- No ornamental badges or repeated headings that compete with question/answer. Distinguish progress, XP, self-review and validated assessment. Make original/revised answers clearly labelled, preserve whitespace.

## 4. Motion philosophy and token targets

Motion should clarify cause/effect, hierarchy or direction. Fast action acknowledgment, no mandatory waits; animation runs after state is safe. Forward/back transitions mirror logical direction, panels grow from their origin, progress reflects actual state. Frequent controls animate minimally. Prefer transform/opacity; avoid layout thrashing, whole-page reinitialisation, flashing and continuous distractions. Do not rely on sound, hover or vibration. Native Safari scrolling, standard keyboard behaviour and reduced-motion preferences take precedence.

| Motion token | Target | Use |
|---|---:|---|
| press / immediate | 80–100 ms | Press scale 0.95–0.97, no waiting to act |
| select | 100–150 ms | Highlight/checkmark, concise response |
| nav | 120–180 ms | Tab indicator and content change; frequent tab use near-instant |
| step | 180–240 ms | Directional enter/return, approximately 8–18 px travel with opacity |
| reveal | 180–220 ms | Hint or feedback expansion from triggering control |
| sheet | 220–280 ms | Menu/panel, origin awareness, short easing |
| progress | 250–350 ms | Actual XP/progress change, interruption-safe |
| celebration | 350–500 ms | Meaningful success, optional one-shot flourish |

Use ease-out for entering, ease-in-out for repositioning, short ease-in on exit when needed. Proposed spring-like pop returns precisely to resting value. If reduced motion enabled, remove spatial/scale/celebration movement, use instantaneous state or gentle opacity only if appropriate. Every motion can be interrupted by navigation, Back or a subsequent interaction; start from current visual state, not a jarring reset. Focus, hit targets, scroll, save and announcements must stay correct. No motion delays on repeated typing, save, selection or shortcuts.

## 5. All 19 principles and implementation decisions

The names and broad descriptions below are based on the owner's supplied list; historical dates/attributions are not independently verified here. Adopt ten core principles, use seven selectively and defer two custom effects. Timing values are proposed guidance, not hard claims about causality.

| # | Principle / supplied origin | Meaning | Decision | Lumen8 application / guardrail |
|---|---|---|---|---|
| 01 | Exaggeration — Disney | Feedback registers beyond real-life movement | Selective | Gentle invalid game-selection shake, if genuinely useful (~400 ms max, optional 6–7 Hz decay from supplied guidance); never punish incorrect written learning, no shake under reduced motion. |
| 02 | Origin awareness — design engineering | Open from trigger | Adopt | Hints, topic popovers and bottom sheets originate at control; modest scale .9→1 where suitable, correct transform-origin, focus and dismissal. |
| 03 | Staggering — design engineering | Reveal related items sequentially | Selective | First-time achievement/new topic reveal 30–70 ms item offset, capped total; no repeated list entrance on navigation. |
| 04 | Squash & stretch — Disney | Natural touch impact | Adopt | Button compression ~.95–.97; subtle spring pop on completed chain; no layout movement or hit-target shrink. |
| 05 | Rubber banding — Apple iPhone | Edge drag resists and returns | Defer | Preserve native Safari scroll physics; no custom rubber-band system or hijacked gestures. |
| 06 | Doherty threshold — IBM research | Responsive interaction supports flow | Adopt | Acknowledge tap immediately (target <100 ms); usable feedback within 400 ms where feasible. Real AI results may take seconds; show truthful pending/saved state, safe fallback and retry. |
| 07 | Anticipation — Disney | Small wind-up signals motion | Selective | Lumi/milestone wind-up 5–10% where tasteful; no delay before functional action. |
| 08 | Fitts's law | Large nearby targets are easy to hit | Adopt | ≥44 px touch targets, reachable primary controls/safe areas; no drag-only actions. |
| 09 | Slow in, slow out — Disney | Natural acceleration/deceleration | Adopt | Brief ease-out entry, ease-in-out movement; responsive interruption. |
| 10 | Hick's law | Too many choices slow decisions | Adopt | Four top-level destinations, one clear main action, progressive disclosure. |
| 11 | Follow-through — Disney | Secondary detail settles after main action | Selective | Reward/XP star settles 30–80 ms after main celebration, short and optional. |
| 12 | Arcs — Disney | Natural curved travel | Selective | Occasional small milestone XP flourish along gentle arc, never on every action. |
| 13 | Von Restorff effect | Distinct item attracts attention | Adopt | One highlighted current mission or primary CTA, distinct status with more than colour. |
| 14 | Timing — NN/g guidance | Motion duration matches complexity | Adopt | Shared 80–500 ms tokens above; frequent interactions shortest; no blocking. |
| 15 | Interruptible motion — Apple design guidance | Change one's mind mid-motion | Adopt | Navigate/back/close immediately; cancel/retarget from current value, clean up on unmount. |
| 16 | Secondary action — Disney | Flourish supports primary event | Selective | Small checkmark/Lumi reaction subordinate to actual progress; avoid distraction. |
| 17 | Solid drawing — Disney | Depth from light/shadow/shape | Defer custom tilt | Refined consistent shadows and depth yes; defer pointer-based 3D tilt for touch-first app and performance. |
| 18 | Frequency of use — Emil Kowalski | Frequent actions need less motion | Adopt | Typing, common tabs, saves, retries and shortcuts instant or minimal; no repetitive entrance. |
| 19 | Peak–end rule | Meaningful peak and ending are memorable | Selective | One polished completion/milestone with honest accomplishment, clear continue/review/finish, no excessive confetti. |

## 6. Examiner Coach presentation contract (parallel work)

The UX lane can simulate or use existing local feedback without changing assessment logic. Display question/context and first/revised answer with one actionable coaching step, no automatic model reveal. Show immediate acknowledgment after safe save; waiting uses neutral progress indication, not fake percentages or pretend analysis stages. Allow safe exit/resume; display actual response/fallback/error state. Avoid claiming submission/saving if either failed. Never claim an AI grade without validation. When future Phase 3B integration is separately approved, use its validated contract rather than changing content in the UI layer. Keep previews synthetic-only and no new network transmission.

## 7. QA and decisions

Design checks: real iPhone Safari, browser back gesture/forward, safe areas, editing with keyboard, large text/zoom, VoiceOver, reduced motion, focus restoration, desktop responsive layout and performance. Observe user can return to exact prior question from 1.2 to 1.1 in 2–3 taps without help. Confirm UI selection, animation and saved state never disagree. Verify accessible status colours, unchanged educational gates/rewards and actual historical data compatibility. Do not count prototype behaviour as production verification.

Owner decision: four main destinations only; previous question opens existing work. Other refinements accepted in principle; implementation details/timing are proposed and subject to preview feedback. No production change or approval implied by this document.
