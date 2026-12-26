# Lumen8 — project roadmap and decision log

**Last updated:** 26 December 2026  
**Status:** Phase 1 and Phase 2 owner-approved and released to working Lumen8; Phase 2 GitHub Pages deployment succeeded, synthetic legacy-progress preservation verified. Phase 3 is next; outstanding physical iPhone, zoom/VoiceOver, narrow desktop, learner QA and direct post-release browser confirmation remain ongoing.  
**Repository:** [RayWalsh/gcse-answer-lab](https://github.com/RayWalsh/gcse-answer-lab)

This document is the living source of truth for Lumen8: why it exists, what has been delivered, what has been learned, what is next, and why decisions are made. Update it as work is completed or priorities change. Distinguish implemented features from verified behaviour and proposed ideas.

## 1. Product mission

**Every mark makes a difference.**

Lumen8 is a GCSE exam-answer training coach, not primarily a revision tool. Its purpose is to help learners turn knowledge into accurate, relevant, well-developed exam answers, earn as many available marks as their understanding supports, and build confidence independently.

The initial subject is Pearson Edexcel GCSE Business (1BS0), Topics 1.1 and 1.2. Expansion should follow successful validation of the learning experience, not precede it. The primary goal is real support for learners; monetisation is a possible future consideration, not a current requirement.

### Design and learning principles

- Coach first; model answer last.
- Written answers and independent transfer to unfamiliar questions are essential. Short games support, not replace, these.
- Reward meaningful effort, improvement and accurate reasoning; distinguish XP, self-review, formative feedback and verified exam marks.
- Teach the requirements of individual command words and question types using appropriate exam-board criteria. Never imply that keywords or linking phrases alone earn marks.
- Encourage mistakes, retries and confidence; avoid punitive lives, streak penalties and public academic rankings.
- Mobile-first, accessible, age-appropriate and playful without feeling childish.
- Develop Lumen8's original design identity. Use engagement principles from gamified learning products, not copies of their interfaces, characters or assets.
- Keep learner answers and progress private. Do not commit any learner data, real answers, identifying information, credentials or backups to this public repository. Any future external AI feedback must be explicit and privacy-conscious.

## 2. Current state (baseline)

| Area | Status / evidence |
| --- | --- |
| Original GCSE Answer Lab | Existing separate beta. [Live landing page](https://raywalsh.github.io/gcse-answer-lab/). README describes Business guided practice, mock assessment, targeted practice and a Biology starter. |
| Lumen8 working app | [Existing beta URL](https://raywalsh.github.io/gcse-answer-lab/lumen8/). Phase 2 release retains approved V2 identity, original learning content and production storage key; builds on Phase 1 independent saved activities/accessibility/mobile foundations with technique-first missions, drills, practice evidence and meaningful rewards. Separate from original Answer Lab and V2 design prototype. |
| Business scope | 22 pathway missions across Topics 1.1 and 1.2 observed in the Lumen8 UI. Original Answer Lab README describes a bank of 128 original Business questions. |
| Navigation | Now labelled Journey, Exam Lab, Training and Progress; existing underlying navigation/actions retained. |
| Gamification | XP, non-consecutive practice days, daily XP goal, levels, mission completion, seven drill formats, 16 scenarios and six achievements; distinct reward ledger, milestones and practice evidence. Reward persistence verified in Phase 2 automated tests and live preview journey. |
| Exam coaching | Explain (3 marks), Outline (2 marks), Analyse (6 marks), Justify (9 marks), independent challenge; guided coaching and answer rewrite observed. Current built-in feedback uses structural/wording cues, not AI marking. Optional external ChatGPT feedback is available; it is formative, not official marking. |
| Privacy and progress | UI states progress is saved locally; export/import backups are offered. Observed Lumen8 HTML declares a restrictive CSP including connect-src 'none'. Phase 1 tests cover legacy storage, independent drafts, backups and storage isolation; no learner data is transmitted automatically. |
| Technical baseline | GitHub Pages is served from main:/docs per repository README. Original Answer Lab build uses `node build.mjs`; existing smoke test is `node tests/business-smoke.cjs`. Lumen8 source is `src/lumen8/`; `node build-lumen8.mjs --production` builds the working app; default `node build-lumen8.mjs` builds only the isolated Phase 1 preview. Add `--check` to either mode to verify deterministic output. `node build-lumen8-phase2.mjs` builds the isolated Phase 2 preview; `node build-lumen8-phase2.mjs --production` builds the working Phase 2 app, also invoked by `node build-lumen8.mjs --production`. Run `node tests/lumen8-smoke.cjs` (frozen Phase 1), `node tests/lumen8-phase2-smoke.cjs` (preview and production release gate), and the original Business smoke test. |

### Live UX review — 26 December 2026

Observed in a desktop browser: pathway, Examiner Coach, revision step, Exam Lab, Practice empty state and Progress.

Strengths: clear exam-first messaging; coach before model answer; student-led rewrite; command-word training; answer history and skill-oriented progress; no penalty for mistakes.

Issues:
- Overall design feels like an educational dashboard rather than an engaging learning game. Navy sidebar, large headers, repetitive white cards and emoji icons limit personality.
- Pathway resembles a long syllabus list. Current mission and meaningful exam skill should dominate the experience.
- Coaching feedback has a lot of text; make the next missing reasoning skill obvious, retain appropriate caveats and keep the prompt and student's own answer visible.
- Practice empty state has limited immediate value.
- Progress metrics should explain what the learner can do independently and show before/after improvement, not just XP or counts.
- Attempting a different challenge when there is an unfinished lesson produces a replace warning. Support independent saved drafts and switching without data loss.

Testing limits: an existing unfinished draft was preserved rather than overwritten. Full mission completion, XP awarding, streaks, persistence after reload, export/import and real iPhone behaviour were not verified in this review. No application files were changed by the review.

## 3. Roadmap

### Milestone 0 — V2 visualisation and design sign-off (owner approved; device verification outstanding)

Before implementation, produce a mobile-first visual concept and a clickable representative journey, separate from existing live betas. Use synthetic learner data; clearly distinguish any prototype-only feedback from working marking.

- [x] Design home / next mission: one prominent action, daily goal and useful progress.
- [x] Design the learning path: topic grouping, skill-led mission names, active/completed/available states and milestone challenges.
- [x] Design a playable sample mission from knowledge to independent writing.
- [x] Design Examiner Coach: clear question, original answer, next reasoning skill, revision, and transparent feedback.
- [x] Design Exam Lab / command-word mastery, Training Room and Progress.
- [x] Establish original visual language (mint, midnight navy, purple, gold; rounded shapes, strong contrast, consistent icons; proposed original coach character "Lumi" subject to design review).
- [x] Project owner reviewed and approved the prototype's visual direction. Learner feedback is still to be collected.

**Delivered visual prototype:** [V2 preview](https://raywalsh.github.io/gcse-answer-lab/lumen8-v2/) · [source](https://github.com/RayWalsh/gcse-answer-lab/blob/main/docs/lumen8-v2/index.html). Separate self-contained responsive HTML, original Lumi illustration, sample journey, Exam Lab, Training, and Progress screens. One playable 7-step Explain mission; other activities are labelled as planned. Coaching is a fixed formative prompt, not AI marking. Illustrative starting XP/streak and skill bars are not assessed performance. Browser-local preview storage uses its own key, `lumen8-v2-visual-demo-1`; no transmission or shared beta storage. Existing apps and build script unchanged at the time this preview was created. See the subsequent approved styling sync below.

- [x] Verify source committed and read back unchanged.
- [x] Run scripted JS checks for navigation, incorrect/correct knowledge answers, reasoning chain, first attempt, coaching, rewrite, model answer, reward, progress state, and replay.
- [ ] Verify GitHub Pages deployment and visually inspect live preview.
- [ ] Verify mobile Safari and keyboard behaviour (responsive CSS authored; local Chromium launch unavailable, so viewport and visual testing not completed).
- [x] Obtain owner design approval before Phase 1; owner explicitly requested styling the existing Lumen8 app.

### Approved styling sync (completed in source, before Phase 1)

- [x] Applied approved preview identity to `docs/lumen8/index.html` (commit `efcd24fe51a65f62a36a6fdfdb7ea47be5802aec`): cream/mint palette, light navigation, rounded mission tiles and larger whole-tile touch area, Lumi visual/coach, redesigned buttons, responsive header, bottom nav, exam lab, training, coach, result and progress surfaces. Hero displays the actual next or unfinished mission and command word.
- [x] Retained all 22 existing missions, full questions, command-word criteria, coaching workflow, local storage key `lumen8-business-v1`, XP/history, backups and privacy CSP. No prototype/example progress copied into the working app; no data migration. Original GCSE Answer Lab and separate preview untouched.
- [x] Scripted before/after regression checks: identical unit/question/type banks, storage key and fresh state schema, identical synthetic full mission result; existing coaching draft loaded and resumed; all navigation screens rendered; 22 mission tiles present. GitHub source read back matches submitted file.
- [ ] Confirm Pages deployment and test actual iPhone Safari/desktop layout, touch targets, keyboard, safe-area and persistence. Local browser binary unavailable; no visual claim made.

This styling sync is not completion of Phase 1. Behavioural and architectural work below remains open. The owner may continue using the existing Lumen8 URL; use an isolated development branch or preview for risky changes and preserve approved styling.

### Phase 1 — UI and mobile foundations (owner approved for production; remaining device QA tracked)

- [x] Apply approved V2 visual styling to working Lumen8 as explicitly requested, preserving original Answer Lab, V2 prototype, Lumen8 URL and storage.
- [x] Phase 1 implemented and regression-tested in an isolated branch and preview before owner approved release. Original Answer Lab, V2 and Phase 1 preview remain unchanged.
- [x] Prepare production artifact from the approved Phase 1 source, retaining the original browser storage key and exercising the legacy upgrade against the actual old application with synthetic data.
- [x] Verify the Pages production deployment and live release; successful deploy and desktop browser confirmed 22 missions, new resume feature and production identity.
- [x] Refresh mobile-first bottom navigation and whole-mission touch targets; add safe-area styling and responsive hierarchy.
- [ ] Verify mobile touch, keyboard, layout and safe-area behaviour on actual browser/device.
- [x] Implement separate saved drafts keyed by question and mode, with resume cards across Journey, Exam Lab, Training and Progress; scripted switching and reload checks passed.
- [x] Add focus styling, semantic mission buttons, responsive CSS and reduced-motion support.
- [ ] Accessibility audit: implemented stronger focus/contrast, rem text sizes, landmarks, current navigation, progress labels, pressed states, larger controls and skip link; real-browser zoom and screen reader QA outstanding.
- [x] Add Phase 1 source split, shared accessibility/mobile tokens, deterministic preview build and dedicated regression harness.
- [x] Standard desktop live preview verified (1363 × 936).
- [ ] Verify on physical iPhone Safari and narrow desktop; learner feedback and VoiceOver/zoom QA remain open (owner approved release despite unverified items).

### Phase 2 — Playable learning and meaningful rewards (owner-approved, released)

- [x] Add seven short activity types and 16 authored scenarios: spot a mistake, construct a reasoning chain, identify case detail, choose a stronger answer, find the missing link, recognise next development, decode command words.
- [x] Guided mission: technique → three drills → write → coach → revise → reflect/model gate → optional fresh independent question. Full live desktop Explain mission verified.
- [x] Add idempotent distinct-activity rewards and evidence, Lumi celebration and six achievements; retain XP/history and label revised effort and self-assessment honestly.
- [x] Milestone challenges at 3/6/12/22 completed missions, non-consecutive total practice days and no penalising missed days.
- [x] Training Room immediately actionable: seven skill cards, family of alternate scenarios, weak-skill suggestion, pending practice, previous answers and fresh challenge.
- [x] Isolated preview published and desktop tested. Original app, production Lumen8, V2, Phase 1 and concept unaffected.
- [x] Owner reviewed the revised technique-first preview and explicitly approved Phase 2 production release. Release branch, synthetic compatibility tests, PR merge, exact artifact readback and successful Pages deployment verified.
- [ ] Learner feedback, physical iPhone Safari, narrow desktop, keyboard, zoom and VoiceOver checks; direct post-release browser confirmation outstanding. Do not confuse owner approval or successful deployment with device/accessibility certification.

### Phase 3 — Examiner Coach and marking quality (next; not started)

- [ ] Implement question-specific, exam-board-aligned rubric and examples; check command-word and mark allocation accuracy against current official sources.
- [ ] Evaluate relevance, knowledge, application, connected reasoning and judgement where appropriate to the question; handle alternative valid answers.
- [ ] Provide one actionable coaching step, allow meaningful rewrite and offer progressively helpful hints.
- [ ] Show examples only after the learner has attempted and had a chance to improve.
- [ ] Clearly distinguish heuristic guidance, AI formative assessment, self-review and official grades; validate any estimated marks with qualified review and representative responses before presenting as reliable.
- [ ] Compare original and improved answers; test repetition, vague answers, superficial linking words, incorrect content and valid alternative reasoning.
- [ ] Preserve explicit consent and privacy for any external AI integration; never expose API keys in static frontend code.

### Phase 4 — Personalised exam training

- [ ] Build command-word skill mastery with recognise → build → improve → independent demonstration.
- [ ] Target recurring weaknesses and use fresh questions for transfer, not memorisation.
- [ ] Provide independent exam challenges and helpful personal bests.
- [ ] Make before/after examples and meaningful mastery progress visible.
- [ ] Expand syllabus and other subjects only when the core approach is working and validated.

## 4. Reference learning loop

1. **Understand** what the examiner is looking for.
2. **Attempt** an original exam-style written answer.
3. **Discover** a missing or weak element through coaching.
4. **Improve** the answer independently with appropriate support.
5. **Master** the technique on a fresh question without the same scaffolding.

Suggested gamification: XP, skill stars, forgiving streaks, comeback rewards, milestone challenges, breakthrough badges and personal bests. Skill mastery should be based on demonstrated ability, not simply completion.

## 5. Acceptance and testing

Before claiming a phase is complete, record relevant evidence in this file (test date, device, test result, remaining issues). Minimum checks:

- Existing original app and Lumen8 beta still work at their published URLs, with no data loss.
- V2 preview uses separate storage and does not overwrite existing progress.
- A complete mission can be started, saved, resumed, revised, completed and followed by another mission.
- Rewards, history and skill indicators update as designed and survive reload; export/import if supported.
- Starting another challenge does not discard an unfinished answer without clear intent.
- Coaching identifies meaningful reasoning improvement without giving the model answer prematurely or overstating marking accuracy.
- Mobile layout has no horizontal overflow, handles the on-screen keyboard and keeps actions reachable; keyboard and assistive use supported.
- Learners can apply the skill to a fresh question independently.
- Privacy review: no learner content leaves the browser unless explicitly understood and authorised; never log or publish personal data.

### Learner feedback questions

1. Would you open this without being asked?
2. Is it obvious what to do next?
3. Does the coaching help you work out how to improve?
4. Can you use the technique on a different exam question?
5. Do you feel more confident about written answers?

Primary success measure: evidence of improved independent exam-answer technique and confidence, not session time, streaks or XP alone.

## 6. Decision log

| Date | Decision | Rationale |
| --- | --- | --- |
| Earlier project work | Keep Lumen8 alongside original GCSE Answer Lab beta. | Protect existing beta testing and saved progress. |
| 26 Dec 2026 | Prioritise exam-answer training over conventional revision. | Distinctive product value and learner needs. |
| 26 Dec 2026 | Coach first, example last; reward improvement rather than punish errors. | Encourage independent reasoning and confidence. |
| 26 Dec 2026 | Visualise the proposed V2 experience before building the development phases. | Align on look, feel and learning flow before risking rework. |
| 26 Dec 2026 | Maintain a living Markdown roadmap in the project's GitHub repository. | Centralise project status, decisions and next steps. |
| 26 Dec 2026 | Owner approved V2 look and feel and requested application to existing Lumen8. | Retain functional app, avoid replacing it with one-mission demonstration, then proceed with Phase 1 foundations. |

## 7. Working agreement

- Read this document at the beginning of each Lumen8 development task.
- Use a separate development branch/preview for risky or behavioural changes; preserve the original Answer Lab, approved visual prototype, working Lumen8 URL and existing learner progress unless the owner explicitly approves a migration. The owner approved the visual-only sync to working Lumen8 on 26 December 2026.
- Prefer small, reviewable changes with meaningful commit messages; record output, testing and unresolved issues.
- Update the roadmap when scope, decisions or status change. Mark tasks complete only after the linked output exists and relevant checks have passed.
- Never include student-identifying information or real learner answers in this public file or commits.
- Keep unapproved concepts clearly labelled as proposals; do not treat visualisation as production implementation.

## 8. Change log

- **26 Dec 2026:** Initial roadmap created from the current app, repository baseline and UX consultant review. Next action: V2 visualisation and design feedback. No production code or beta deployment changed.

- **26 Dec 2026:** V2 visual prototype committed at `docs/lumen8-v2/index.html` (commit `c04c04b35ff8f21297fd203fcac760ae878e7a1c`). Scripted state-flow tests passed; browser/device QA and Pages deployment confirmation outstanding. Preview only, no production implementation or beta migration.

- **26 Dec 2026:** Owner approved prototype. Existing Lumen8 restyled in commit `efcd24fe51a65f62a36a6fdfdb7ea47be5802aec`. Source and synthetic regression tests passed; actual device and Pages checks outstanding. Phase 1 remains next, with draft-switching, accessibility, source/build/test structure and browser/device verification priorities.

- **26 Dec 2026 — Phase 1 isolated candidate:** `lumen8-phase1-foundations` branch; preview target [Phase 1 test app](https://raywalsh.github.io/gcse-answer-lab/lumen8-phase1/). This adds a new path only; the production `docs/lumen8/index.html`, original Answer Lab and approved `docs/lumen8-v2/index.html` are not replaced. Preview storage is `lumen8-business-phase1-preview-v1`, deliberately isolated from `lumen8-business-v1`; legacy JSON can be imported explicitly as a copy. The active `draft` field is retained, with parked `drafts` keyed by question and activity mode. Completing a mission removes only that active draft. Import still requires explicit replace confirmation. Failed/corrupt/conflicting local writes show an immediate warning, and export remains available. No learner data in commits. Future production release must retain original key, test legacy state using copies, and require owner acceptance; older production versions do not understand the parked-drafts map, so rollback requires care.
- **Source/build:** `src/lumen8/{index.html,style.css,data.js,coach.js,app.js}`; `node build-lumen8.mjs` generates only the new preview; `node build-lumen8.mjs --check` verifies output; `node tests/lumen8-smoke.cjs` uses synthetic state and a VM/DOM stub. Existing build script is untouched. Data and coach source blocks compared byte-for-byte with baseline (22 missions, 128 questions unchanged). Tests passed: all navigation renders; command selection; first answer, coaching, rewrite, model gate, completion, XP 70, replay no duplicate XP, streak and daily XP, three separate drafts including same question / different mode, reload, backup export and legacy/new import, invalid backup rejection, corrupt/stale storage protection, and original storage sentinel unchanged. CSP retains connect-src none. No external AI functionality added.
- **Remaining acceptance:** actual Safari keyboard/safe-area, touch and zoom on iPhone; standard/narrow desktop visual and assistive verification; learner feedback; Scripted VM checks are not browser QA. Local browser binaries unavailable; live desktop browser QA performed separately. At this point production release was deferred pending owner review; see owner approval and release record below.

- **26 Dec 2026 — live preview verification:** Pages [deployment run](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52007994535) completed successfully; new URL opened in desktop Chrome at 1363 × 936. Journey displayed all 22 missions, no horizontal overflow (scroll width 1348, viewport 1363). Actual UI: began Explain mission and wrote synthetic answer; switched to independent activity on same question, wrote different synthetic draft, reloaded, both appeared in unfinished list; resumed original answer unchanged, received coaching before model, revised, explicitly revealed example, checked first/final self-review, finished with 70 XP and 1-day streak. Other draft remained. Progress, Training, Exam Lab, coaching and result screens visually inspected; Progress showed one attempt and one unfinished activity. Browser zoom shortcut did not change viewport; narrow desktop, VoiceOver and actual iPhone remain unverified. Original Answer Lab smoke test also passed (128 questions, all 22 topics, guided/mock/progress/targeting). Key contrast checks (muted on cream 6.15:1; white on primary green 6.41:1; white on purple 5.06:1; input border on field 3.46:1). These are selected pairs, not a full accessibility certification. Hardened backup validation against invalid goal values and escaped imported history metadata, reran smoke and build checks successfully. At this test date the implementation was still preview-only; see the subsequent release record.

- **26 Dec 2026 — Phase 1 production release approved:** Owner reviewed the Phase 1 preview, said it looked good, and explicitly authorized promotion to the working Lumen8 URL, preserving existing progress, with Phase 2 handover afterwards. Physical iPhone/VoiceOver/zoom and learner-specific QA were not independently confirmed; track them as ongoing acceptance checks rather than claim they passed. No Phase 2 code in this release.
- **Release construction and compatibility:** `lumen8-phase1-release` branch from `bcf12805d374285f3bd6c09849fbe40ffa8a56c9`; production build at `docs/lumen8/index.html` uses the same source as the verified Phase 1 preview, with only the storage key changed to the original `lumen8-business-v1`. The preview path and storage key remain untouched. No forced migration: load and resume of valid legacy data do not write or change the old serialized data; the next normal save persists the optional new `drafts` map alongside existing fields. Never clear browser data or import preview progress over existing production progress. Close older open Lumen8 tabs before refreshing into the release, since pre-Phase 1 code does not understand independent parked drafts. Export a private backup via Progress when practical; do not share or commit it.
- **Release tests (synthetic data only):** ran the actual previous production HTML to complete a mission, earn 70 XP, save answer history, begin and save a different unfinished activity at coaching with feedback, then loaded the production candidate with the same simulated localStorage key. Asserted all existing fields, XP, dates/streak source, completed missions, written answers, history and unfinished draft/step/feedback preserved; initial load and resume retained raw bytes; switching activities parked the original draft and reloading resumed it exactly; preview storage unchanged; malformed data not overwritten. Both normal and actual-legacy regression runs passed, original Business smoke test passed, question data/coach blocks unchanged. Production and preview builds differ only by storage-key literal; deterministic builds passed. No real learner data accessed. Production deployment subsequently verified (see below).

- **26 Dec 2026 — Production deployment verified:** [Release commit 1321714](https://github.com/RayWalsh/gcse-answer-lab/commit/1321714d1be1ffa194bae34bbd53800088abc36a) on main; [Pages run 52009473087](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52009473087) completed successfully. Opened [working Lumen8](https://raywalsh.github.io/gcse-answer-lab/lumen8/) in desktop Chrome: Phase 1 skip link and unfinished-activities panel present, 22 mission buttons, no horizontal overflow, no preview label. Existing unfinished activity surfaced in the new UI without editing or advancing it; no real answers inspected or written. Repository comparison shows only production artifact, Lumen8 build/test commands and roadmap changed; original Answer Lab, V2 visual prototype and Phase 1 preview unchanged. Owner approved release and Phase 1 is signed off for deployment; physical-device/learner checks remain tracked, not certified. Next: Phase 2 in a separate conversation, branch and preview, with explicit owner review before any production promotion.


- **26 Dec 2026 — Phase 2 discovery and design proposal (awaiting owner approval):** Reviewed current main source `src/lumen8/{app.js,coach.js,data.js,index.html,style.css}`, build script and smoke test. Existing flow has one command-word choice before writing; Training currently requires history and retries the same question; XP is first-question-only (40 completion + 10 command correctness + 20 changed rewrite), and changed text does not establish improved quality. Current coach is heuristic, not exam marking. Existing independent drafts, 22 missions, 128 questions, backup and CSP are the baseline to preserve.
  - **Proposed learning loop:** understand the technique → recognise/assemble reasoning in short drills → independent writing on a different question → coaching question → revise → reflect and optionally reveal a model → fresh unscaffolded transfer. Use seven original drill formats: spot mistake, order causal chain, identify relevant case detail, choose stronger answer, fill missing link, identify next development, compare command words. Multiple choice and ordering use authored rationale, never automated marking of original written answers. Training Room immediately available, recommends skill drills from errors and self-review, and later uses unused question/variant IDs. No drag-only interactions.
  - **Proposed reward design:** XP for participation and distinct authored practice (not correctness of a written answer); first completion per activity/question, no extra reward from repeatedly replaying the same item; acknowledge first-try recognition versus corrected practice, revised effort versus verified quality, and independent written attempt versus mastery. Prototype uses 5 XP per distinct drill, 20 per first submitted written question, 10 for a changed revision attempt, explicitly not marks or proof of improved quality. Production rules, milestone thresholds and levels to be agreed; retain existing XP/history/dates, no deductions. Prefer personal achievements tied to observable actions, forgiving habit tracking, reduced-motion celebrations, no competitive ranking, punitive lives or pressure. Phase 3 marking is out of scope.
  - **Concept prototype only:** branch [lumen8-phase2-playable-learning](https://github.com/RayWalsh/gcse-answer-lab/tree/lumen8-phase2-playable-learning), commit `e118e256f271ee60ade19971584e073a6552246f`, [concept source](https://github.com/RayWalsh/gcse-answer-lab/blob/lumen8-phase2-playable-learning/docs/lumen8-phase2-concept/index.html). Reuses existing approved style/Lumi; seven playable exemplar drills, a full sample Explain loop, fixed question-specific coaching prompts labelled as illustrative (not assessment), explicit model reveal, a distinct fresh written question and practice-evidence view. Dedicated concept storage `lumen8-business-phase2-concept-v1`; no production data read or written. No existing source or production artifact changed. Pages publication initially required explicit owner authorisation; this has now been granted and the concept-only preview deployed. See verification below.
  - **Concept testing:** JS parsed; scripted DOM-stub flow passed incorrect/correct retry, chain ordering, case detail, write/coach/revise/model gate, completion (45 XP), fresh question without revision (20 XP), duplicate reward prevention, reload and distinct production/Phase 1 synthetic sentinels unchanged. Source readback byte-identical. No browser visual, Safari, assistive, full production migration or regression claim yet; physical iPhone, VoiceOver/zoom and narrow desktop Phase 1 checks remain open. This prototype is intentionally not the production learning engine and uses sample material only.
  - **Next approval gate:** agree learning sequence, XP and evidence vocabulary, Training Room and achievement direction; then integrate in the isolated Phase 2 branch using current source/build structure, explicit versioned optional state, stable legacy steps and question IDs, isolated preview key and deterministic build; test actual legacy state with synthetic copies, draft switching, backup/import, no duplicate awards, unseen transfer, privacy, keyboard/zoom/mobile. Publish final test preview only with appropriate authorisation; do not replace the working app or proceed to Phase 3.

- **26 Dec 2026 — owner-approved concept publication:** Owner explicitly approved publication of the design concept to a separate GitHub Pages URL for iPhone review, not implementation/release to the working Lumen8. [Live Phase 2 concept](https://raywalsh.github.io/gcse-answer-lab/lumen8-phase2-concept/) · [preview-only commit f5bd9aa](https://github.com/RayWalsh/gcse-answer-lab/commit/f5bd9aa6a4a90944be204384e8407387d86c7b68) · [Pages deployment 52010114457](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52010114457) succeeded. Verified branch and published HTML blob SHA identical; pre-publication main comparison showed only `docs/lumen8-phase2-concept/index.html` added, no changes to existing apps, source or question bank. Live desktop Chrome opened with 0 demo XP, separate-storage warning, Journey and all seven Training Room activities; navigated back to clean Journey without entering answers. Storage key `lumen8-business-phase2-concept-v1` only; no real learner data read or written. Physical iPhone testing and owner learning-design approval remain outstanding. Phase 2 integration and production promotion not authorised or begun.

- **26 Dec 2026 — Phase 2 implementation authorised:** Owner tested the isolated concept and confirmed it looked good. Integrated approved design on the `lumen8-phase2-playable-learning` branch. Production release not authorised; no work on Phase 3.
  - **Source and build:** [Phase 2 development branch](https://github.com/RayWalsh/gcse-answer-lab/tree/lumen8-phase2-playable-learning), preview artifact commit `5d401272b65d2e4b8b4104c6fdb4a650073ee613`. Added `src/lumen8/phase2-data.js`, `phase2.js`, `phase2.css`, `build-lumen8-phase2.mjs`, `tests/lumen8-phase2-smoke.cjs`. Additive builder injects a versioned Phase 2 layer at explicit, fail-fast source integration anchors; uses the original Phase 1 question/coach data and CSS, while existing Phase 1 and production builds are byte-identical and still pass their original deterministic checks. `node build-lumen8-phase2.mjs` writes only `docs/lumen8-phase2/index.html`; `--check` verifies artifact and refuses any other argument. No production build switch in this Phase 2 builder. Before possible production promotion review integration anchors, release build mode and rollback strategy.
  - **Learning:** 16 authored drills across seven skill types, command-specific first drill plus two techniques in each new guided mission, feedback with retries and optional explanation/skip without reward, independent written question with no initial hint, unchanged coach/model gate; newly attempted written questions selected from unseen bank questions of the same command word where available. Existing exam question bank (128 total, including all 22 missions) and coaching source blocks byte-identical. Training Room offers variants, saved separate drill sessions, suggestion from missed drill or prior coach focus, previous written practice and fresh question. Existing legacy draft steps preserved.
  - **Rewards decisions:** 5 XP first successful completion per authored drill; 20 XP first completed written learning cycle per question, 10 XP additionally for changed revision effort, 15 XP once per eligible milestone (3/6/12/22 completed units). Written reward is deliberately settled at mission completion/reflection rather than initial submit, preventing partial submissions from earning a full written-cycle award. No XP for identical activity replays or uncorrected explanations; new scenario can earn credit. Original saved XP preserved without recalculation or deductions; unfinished legacy drafts retain legacy reward semantics on completion. XP is effort, not mastery or marks. Evidence records distinct completed drills, first-try vs corrected responses, written independent cycles and milestone completion; six achievements including Chain Reaction, Case Detective, Second Draft, Flying Solo, Keep Going and Milestone Explorer. Brief Lumi celebration respects reduced motion. Prominent consecutive-day streak replaced with total practice days; legacy dates remain for compatibility. No live scoring/AI marking added.
  - **Privacy / persistence:** preview key `lumen8-business-phase2-preview-v1`, distinct from concept, Phase 1 and original production keys. Optional validated `p2.version=1` metadata, ledger, drill sessions, evidence, seen IDs, milestone IDs and per-draft plan/record fields, while all prior top-level and per-draft fields retained. Production data is never automatically read; backup import is explicit and confirms replacing preview progress only. CSP `connect-src 'none'` retained; no automatic data transmission. Optional pre-existing parent-controlled ChatGPT handoff retained, no personal data committed.
  - **Automated evidence:** `node tests/lumen8-phase2-smoke.cjs` passed: 22 missions, 128 unchanged questions and coach blocks, 16 scenarios / seven types, incorrect/correct retry, chain drill, mission flow, explicit model reveal, first question and revision reward, unseen transfer, independent training draft, duplicate XP prevention, separate guided/independent drafts, reload, backup roundtrip and invalid ledger rejection, actual Phase 1 artifact producing synthetic legacy XP/history/active & parked drafts/feedback then Phase 2 load with initial/resume bytes untouched, production and Phase 1 sentinels untouched, milestone award, corrupt/conflicting storage preservation, CSP. Original `node tests/lumen8-smoke.cjs` and `node tests/business-smoke.cjs` passed, both Phase 1/production builds and new preview deterministic checks passed. All six newly committed files read back identically. No real learner data used in testing.
  - **Preview publication and live verification:** [Phase 2 isolated test app](https://raywalsh.github.io/gcse-answer-lab/lumen8-phase2/) published via [preview-only main commit 8da2f5d](https://github.com/RayWalsh/gcse-answer-lab/commit/8da2f5dcbad03ae43ec30aed20813bfc92015c95); [Pages run 52011398444](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52011398444) succeeded. Repository comparison showed only new preview file added, source readback matched development artifact; no prior app or preview edited. Chrome 1363×936 displayed all 22 missions, scroll width 1348 (no desktop horizontal overflow). Full live first Explain mission completed with synthetic QA answer: initial incorrect command response no XP, corrected then ordered chain and missing link 15 XP, written/coaching/revision/model gate/reflection +30 XP = 45 XP total. Fresh same-command question was different and hint-free; synthetic unfinished answer saved, reload restored it exactly and retained 45 XP. Training showed all seven activities plus fresh question and draft; Progress showed three distinct drills, two first-try responses, Second Draft and Keep Going achievements; desktop Journey screenshot checked. Only browser extension log errors observed (not application errors). Cloud-browser preview has synthetic QA state; user's iPhone has its own local state. Actual physical iPhone, zoom/VoiceOver, narrow desktop, learner feedback and transfer quality validation still outstanding. Minor preview polish noted: singular practice day label currently reads “1 practice days”; independent challenge retains legacy step numbering (starts at 3/6), to tidy before production. Only 16 initial drill scenarios; more variants and educational review needed over time, especially for later practice. No claim of independently verified answer quality or official assessment. Owner acceptance before production release; do not automatically proceed to Phase 3.

- **26 Dec 2026 — Phase 2 learner-goal refinement (owner feedback):** Owner requested that “Point → because → business consequence” be the first learning content in the initial 1.1 mission and that the objective explicitly be producing a structured exam answer, rather than seeing a terse formula after topic content. Phase 2 now opens each guided lesson with a prominent command-word-specific answer goal, mark count, numbered and explained reasoning steps, and the topic/context below. Explain uses Point (one relevant point), Because (why/how), Business consequence (what happens and why it matters); Outline, Analyse and Justify have their own appropriate structures. Guided writing repeats a compact technique reminder; independent questions retain no initial scaffold. Explicitly frames structure as a reasoning guide, not guaranteed marks. No changes to question bank, coaching, reward rules, draft schema, storage keys or production/earlier previews. Branch preview artifact commit `28a88452d70823449b2b4d6055d448149011abd0`, preview-only [main commit 32ef9cd](https://github.com/RayWalsh/gcse-answer-lab/commit/32ef9cd2fc4f718c5d05edb755b23e98a9b45142), [Pages run 52012941903](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52012941903) succeeded. Phase 2 regression tests extended to assert objective appears before topic for all four command words, Explain sequence in correct order, no prematurely revealed model, compact guided-writing reminder and no independent goal scaffold; all Phase 2, Phase 1 and original Business regression and deterministic build checks passed. Published HTML blob matches branch; main comparison before roadmap update shows only the Phase 2 preview HTML changed. Pending owner iPhone review of refreshed layout; release to working app remains unauthorised.

- **26 Dec 2026 — Phase 2 owner-approved production release:** Owner accepted the technique-first changes (“That’s much better”) and explicitly authorised release to working Lumen8, preserving existing learner progress; requested Phase 3 handover. Created [release branch](https://github.com/RayWalsh/gcse-answer-lab/tree/lumen8-phase2-release) from main at `4d606cf1defbe2e44ac5f4536b1b0d0d9b3dacac`, promoted exact approved Phase 2 source, and fixed two previously recorded presentation details in both artifacts (clear “Practice days: N” text and independent 1/4–4/4 progress label; underlying draft steps unchanged). Added explicit `--production` mode to Phase 2 builder and routed existing `node build-lumen8.mjs --production` to it; default Phase 1 preview remains frozen. Frozen Phase 1 smoke test now derives old production-equivalent from Phase 1 preview, validated against actual previous production HTML. Phase 2 test checks production and Phase 2 preview differ only by storage key and can use actual pre-release HTML through `LUMEN8_PRE_RELEASE_HTML`.
  - **Compatibility and privacy release gate:** Actual prior production file `6c0ce56dbd7bd0052fff9744734e98f4d08b47c8` (Git blob) matched frozen Phase 1 preview apart from key; generated synthetic 70-XP history, multiple drafts, saved coaching feedback and dates. Actual candidate uses original `lumen8-business-v1`; loading and resuming old state leaves raw bytes untouched; first normal save/reload preserves history, XP, dates, completion, active/parked drafts, answers, feedback and optional additive Phase 2 state; export round-trip passed; invalid production storage protected; Phase 1 and Phase 2 preview sentinels preserved. Same production URL and origin; no forced import, reset, recalc or migration of XP. No real learner data accessed or committed. Close older tabs before reopening; export a private backup when practical. Rollback to Phase 1 requires care as its UI/logic does not understand Phase 2 drill metadata/ledger; do not clear data or silently revert to stale logic.
  - **Validation:** `LUMEN8_PRE_RELEASE_HTML=phase1-production-before-release.html node tests/lumen8-phase2-smoke.cjs` passed locally using synthetic data and actual prior artifact; `node tests/lumen8-smoke.cjs`, `node tests/business-smoke.cjs`, all Phase 1/Phase 2 production/preview deterministic checks passed. Release branch nine changed files (source/additive build, smoke tests, working HTML and minor Phase 2 preview polish), all exact readback; original GCSE Answer Lab, V2, Phase 1 and design concept untouched. Production and preview differ solely by key; bank and coach script blocks unchanged. [Release PR #1](https://github.com/RayWalsh/gcse-answer-lab/pull/1) merged at [d250964](https://github.com/RayWalsh/gcse-answer-lab/commit/d25096416d70366821724e0b7953e0c2db8fa200); [Pages deployment run 52014402655](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52014402655) completed successfully; production and preview files on main match tested candidate exactly. [Working Lumen8](https://raywalsh.github.io/gcse-answer-lab/lumen8/) · [Phase 2 preview](https://raywalsh.github.io/gcse-answer-lab/lumen8-phase2/). Deployment verified by workflow and exact artifact readback; direct post-release interactive browser/physical iPhone check not completed here (public lookup unavailable). Previous live desktop preview journey passed, owner approved revised preview; remaining QA stays open.
  - **Next: Phase 3 — Examiner Coach and marking quality.** Start fresh conversation from this central roadmap and current released source. Preserve all Phase 1/2 behaviour and progress; develop on a separate Phase 3 branch and preview with distinct storage, synthetic examples only. Prioritise question-specific Edexcel 1BS0 criteria, one actionable coaching step, supported improvement, fair treatment of alternative valid responses, and honest distinction between cue-based guidance, AI formative feedback, self-review and official marking. Research current official specification/mark schemes and examiner guidance; avoid formula/keyword marks, validate any score estimates against educator-reviewed evidence, require explicit privacy design and approval before any external AI integration, no secrets in frontend. Do not proceed to Phase 4 or release Phase 3 without owner approval.
