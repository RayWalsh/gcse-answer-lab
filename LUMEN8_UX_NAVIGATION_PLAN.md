# Lumen8 — Navigation, UX and motion implementation plan

**Date:** 27 December 2026
**Status:** Owner-approved design direction; implementation and release pending.
**Companion:** [LUMEN8_DESIGN_SYSTEM.md](LUMEN8_DESIGN_SYSTEM.md) · [Central roadmap](LUMEN8_ROADMAP.md)

## 1. Purpose and decision

Lumen8 is an exam-answer training coach, not a general revision app. Navigation must make reviewing one's own work as natural as moving forward. The owner explicitly rejected a fifth navigation destination for answers. Keep exactly four main destinations: **Journey, Exam Lab, Training, Progress**. Answers belong to their original question and topic. Progress may offer a clearly labelled shortcut/filter to the existing history, but not a new top-level home or a duplicate notebook.

Selecting a previously answered question should reopen that question and its existing work, not silently start a fresh question. Reviewing work is read-only by default; resuming an unfinished attempt and intentionally starting another attempt are explicit actions.

## 2. Baseline and evidence

- Working release: [Lumen8](https://raywalsh.github.io/gcse-answer-lab/lumen8/) (Phase 2). UK Pearson Edexcel GCSE Business 1BS0, Topics 1.1 and 1.2; 22 missions, 128 questions, local progress.
- Audited the generated production artifact `docs/lumen8/index.html` (Phase 2 incorporates additional code beyond the Phase 1 split source). Synthetic DOM-stub run completed an Explain question in Topic 1.1, started an activity in Topic 1.2, exited and reselected the completed 1.1 mission. The old answer remained in history, but the mission selected a different question and displayed a blank answer. Also reproduced Exit from Exam Lab going to Journey. No real learner data accessed or changed.
- `pickQuestion` prioritises an untried question; `data-unit` starts it even when the mission is already complete. Answer history is beneath unrelated Progress metrics; no topic filter. `go` and `nextScreen` reset scroll; route state is not reflected in browser navigation. Lesson Exit goes to Journey regardless of origin; internal lesson/result pages lose active top-level context. Featured Journey draft may be from another mode; fresh questions can cross topics without an explicit choice.
- These source findings are not physical-device certification or proof that an individual learner's data is intact. Real iPhone testing remains necessary.

## 3. Scope and delivery sequence

### UX-1 — Navigation and answer recovery (P0)

- [ ] Retain four existing destinations and selected-tab state on detail screens. No fifth home.
- [ ] Add Topic 1.1 / 1.2 selector to Journey, remembering selected topic and scroll position. Prepare for additional topics without rendering one endless pathway.
- [ ] Make mission and question identity explicit (topic number, mission name, command word, marks, attempt state).
- [ ] New mission: open learning objective. Unfinished mission: resume exact saved draft and stage. Completed mission: open the existing question/answer review directly when one relevant attempt exists; if multiple questions/attempts exist, show a concise question/attempt list with the latest relevant item prominent. Selecting a particular question always opens that exact question and its prior work, not a random alternative.
- [ ] Show original answer, saved revisions, available coaching, and example only if previously unlocked in that completed attempt. Provide explicit **Practise again** / **Try another question**; neither overwrites history nor auto-starts on review. For multiple attempts, expose latest plus older attempts by date/order. Do not fabricate feedback absent from legacy records.
- [ ] Keep unfinished question drafts distinct by question and mode, including where a completed attempt and a newer unfinished attempt coexist. Clearly label Resume vs Review previous attempt. History records remain immutable, and a replay cannot duplicate XP.
- [ ] Make existing Answer history easy to reach within Progress via a visible near-top shortcut and filters for topic, question/command word and completed/unfinished; no extra destination or duplicated store.
- [ ] Restore origin tab, topic, scroll and focused control when leaving a mission, review, drill or result. Separate **Back** (previous stage/page) from **Save & exit** (origin). Browser Back/Forward and iPhone back gesture should act predictably using safe route state, no answers in URL. Handle direct/reloaded entry gracefully.
- [ ] Persist view preferences independently of answer history; resume after reload without forced navigation or data loss. If editing an earlier stage might invalidate downstream feedback, preserve prior submissions/revisions and show a clear new-review state instead of silently overwriting them.

### UX-2 — Connected learning flow (P1)

- [ ] Consistent lesson header with named stages: Learn → Practise → Write → Improve → Reflect; independent challenges omit scaffold stages and preserve their integrity. Distinguish current, completed and unavailable stages. Earlier stages can be reviewed; no forward bypass of coaching/example gates.
- [ ] Single visually dominant next action per screen. Secondary Back, Save & exit, Review answers and optional fresh challenge remain accessible. Provide a clear finish-for-today choice.
- [ ] Keep question, case, answer goal and relevant coaching close to writing. Use the existing technique-first learning intent.
- [ ] Scope fresh question to current topic where possible; if moving elsewhere, explain and offer explicit choice rather than silently switching.
- [ ] Prioritise current-topic Journey resume; Exam Lab and Training resume in their own sections. Avoid global activity hijacking the Journey hero.
- [ ] Mobile keyboard and visible safe-area actions; avoid fixed elements overlapping inputs. Keep status/focus within refreshed content, restore scroll, and prevent disruptive re-rendering while typing.

### UX-3 — Motion and premium polish (P1/P2)

- [ ] Implement shared motion tokens, reduced-motion behaviour, press feedback, directional transitions, origin-aware menus, consistent iconography and hierarchy per design specification.
- [ ] Use short non-blocking animations; never delay navigation, writing, saving, error recovery or score/reward eligibility.
- [ ] Polish milestone/result, progress indicators, coaching loading/fallback and meaningful rewards. Do not fake AI progress or claim marks/mastery from XP, self-review or improved wording.
- [ ] Keep approved cream/mint/navy/purple/gold identity and Lumi; avoid distracting or punitive animation and custom native scrolling.

### UX-4 — Preview, QA and release gate

- [ ] Create isolated branch `lumen8-ux-navigation-motion` from current main production baseline. Separate proposed GitHub Pages preview path `docs/lumen8-ux/`, dedicated key `lumen8-business-ux-preview-v1`, use synthetic state. Keep origin and previous previews unchanged.
- [ ] Establish deterministic build/test entry points using actual Phase 2 source/build, not obsolete Phase 1-only source. Review generated artifact and test diffs. Publish preview only after suitable checks; owner to test on iPhone with synthetic examples, not their real answers unless explicitly and safely approved.
- [ ] Tests: complete 1.1 question, move to 1.2, reselect exact 1.1 question and see the same first and revised answer within 2–3 taps; test multiple attempts, all four origins, multiple parallel drafts, Back/Forward, reload, scroll/focus restoration, question identity, history filter, safe model gating, keyboard, safe areas, VoiceOver, large text, reduced motion, no duplicate rewards and no unexpected routing.
- [ ] Production migration gate: actual legacy Phase 1/2 synthetic backups and storage from original app; unchanged storage key `lumen8-business-v1`; retain all original fields, XP, dates, completed missions, rewards, written history, AI notes, revisions and drafts. Prefer additive metadata, validate and do not silently write or discard malformed storage. Backup/export compatibility; no forced reset. Take care with older open tabs, and verify rollback implications.
- [ ] No production promotion until owner approves preview and risk/compatibility evidence. Record actual tests, devices, failures and remaining gaps in roadmap.

## 4. Run alongside Phase 3B, not interwoven with it

| Workstream | Owns | Does not own |
|---|---|---|
| Navigation & motion | Route/view state, question review and resume, lesson shell, presentation, mobile UX, animation | Examiner scoring, assessment prompt/schema, Azure, real learner data processing |
| Phase 3B | UK Pearson Edexcel meaning-based assessment, synthetic benchmark and independent validation, safe coaching response contract, cost/privacy/architecture | Rewriting the navigation or changing production storage, unapproved learner-data processing |

Both can proceed concurrently in independent branches/conversations. Phase 3B's current benchmark is complete but release gate not met; continue validation/calibration without waiting for UX. UX should operate with existing local feedback and a synthetic/mock coach state through a thin interface. Do not alter the coach algorithm, marks, question bank, rewards, privacy boundary or production CSP during UX work. Plan presentation input contract: input is an existing question/attempt and its displayed coaching state (idle, pending, success, safe fallback/error). No invented marks or assessment data; no network in UX preview.

Integration checkpoint: once navigation preview is accepted and Phase 3B has independently satisfied its gates, merge into a separate integration candidate, resolve shared build/source conflicts manually, rerun both regression suites, plus combined lesson/AI loading/resume/history tests. The UX release need not wait for AI if it passes all its own gates using local coaching. The AI release must not bypass educator review, secure backend, privacy, cost and explicit owner approval. Do not merge unapproved Phase 3B changes into the UX lane. Document branch base SHAs, maintain small commits, and avoid concurrent edits to the same app files on main.

## 5. Definition of done

Learner can always answer: where am I, what is next, how do I return to a question, and is my work safe? Previous questions open previous work by default; still four homes; switching topics and using Back never loses or silently changes work. Measurable acceptance: retrieval in 2–3 taps from Journey, clear one-primary-action hierarchy, accessible touch/keyboard/VoiceOver, immediate interaction acknowledgment (aim <100 ms, feedback within 400 ms where feasible), safe reduced motion, all regressions pass, owner iPhone sign-off and separate production approval.

**Next action:** begin UX-1 in isolated preview lane, with the design system as reference. No live app or Azure changes have been made by this planning decision.

## UX-1 development checkpoint — 27 December 2026

Implemented the isolated candidate and scripted regression; see [test report](LUMEN8_UX1_TEST_REPORT.md) and roadmap. Core navigation and exact review/resume behaviour pass synthetic VM checks, but physical Safari, real browser history/scroll/focus/accessibility, filter interaction and production compatibility are not signed off. Earlier steps are intentionally read-only to protect downstream coaching. Preview artifact is ready in the branch; shared Pages publication blocked pending specifically scoped owner approval; separate private hosting source preparation unsuccessful. No release or Phase 3B change.
