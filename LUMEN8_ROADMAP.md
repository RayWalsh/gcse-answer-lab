# Lumen8 — project roadmap and decision log

**Last updated:** 26 December 2026  
**Status:** Existing beta live; V2 visual prototype committed, pending design review and device checks  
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
| Lumen8 V1 | [Live beta](https://raywalsh.github.io/gcse-answer-lab/lumen8/). Separate from original Answer Lab. |
| Business scope | 22 pathway missions across Topics 1.1 and 1.2 observed in the Lumen8 UI. Original Answer Lab README describes a bank of 128 original Business questions. |
| Navigation | Pathway, Exam Lab, Practice and Progress observed live. |
| Gamification | XP, streak, daily XP goal, levels and mission completion indicators present; reward persistence not verified during the UX review. |
| Exam coaching | Explain (3 marks), Outline (2 marks), Analyse (6 marks), Justify (9 marks), independent challenge; guided coaching and answer rewrite observed. Current built-in feedback uses structural/wording cues, not AI marking. Optional external ChatGPT feedback is available; it is formative, not official marking. |
| Privacy and progress | UI states progress is saved locally; export/import backups are offered. Observed Lumen8 HTML declares a restrictive CSP including connect-src 'none'. Full privacy and persistence tests remain to be run. |
| Technical baseline | GitHub Pages is served from main:/docs per repository README. Original Answer Lab build uses `node build.mjs`; existing smoke test is `node tests/business-smoke.cjs`. Lumen8 V1 is present at `docs/lumen8/index.html`; current build script does not generate it. Do not assume original app smoke tests cover Lumen8. |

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

### Milestone 0 — V2 visualisation and design sign-off (in progress)

Before implementation, produce a mobile-first visual concept and a clickable representative journey, separate from existing live betas. Use synthetic learner data; clearly distinguish any prototype-only feedback from working marking.

- [x] Design home / next mission: one prominent action, daily goal and useful progress.
- [x] Design the learning path: topic grouping, skill-led mission names, active/completed/available states and milestone challenges.
- [x] Design a playable sample mission from knowledge to independent writing.
- [x] Design Examiner Coach: clear question, original answer, next reasoning skill, revision, and transparent feedback.
- [x] Design Exam Lab / command-word mastery, Training Room and Progress.
- [x] Establish original visual language (mint, midnight navy, purple, gold; rounded shapes, strong contrast, consistent icons; proposed original coach character "Lumi" subject to design review).
- [ ] Review concepts with project owner and learner; agree design direction and test feedback before implementing V2.

**Delivered visual prototype:** [V2 preview](https://raywalsh.github.io/gcse-answer-lab/lumen8-v2/) · [source](https://github.com/RayWalsh/gcse-answer-lab/blob/main/docs/lumen8-v2/index.html). Separate self-contained responsive HTML, original Lumi illustration, sample journey, Exam Lab, Training, and Progress screens. One playable 7-step Explain mission; other activities are labelled as planned. Coaching is a fixed formative prompt, not AI marking. Illustrative starting XP/streak and skill bars are not assessed performance. Browser-local preview storage uses its own key, `lumen8-v2-visual-demo-1`; no transmission or shared beta storage. Existing apps and build script unchanged.

- [x] Verify source committed and read back unchanged.
- [x] Run scripted JS checks for navigation, incorrect/correct knowledge answers, reasoning chain, first attempt, coaching, rewrite, model answer, reward, progress state, and replay.
- [ ] Verify GitHub Pages deployment and visually inspect live preview.
- [ ] Verify mobile Safari and keyboard behaviour (responsive CSS authored; local Chromium launch unavailable, so viewport and visual testing not completed).
- [ ] Obtain design feedback before Phase 1. No changes to V1 until explicitly agreed.

### Phase 1 — UI and mobile foundations

- [ ] Implement approved design in a separate V2 preview, preserving original Answer Lab and Lumen8 V1 URLs and storage.
- [ ] Mobile-first bottom navigation; large touch targets; focused screen hierarchy; safe-area and keyboard behaviour.
- [ ] Make active and unfinished missions easy to resume; preserve separate drafts.
- [ ] Add accessible contrast, focus states, semantic controls, text scaling and reduced-motion support.
- [ ] Add consistent design tokens and source/build/test structure for V2.
- [ ] Verify on iPhone Safari, narrow desktop and standard desktop.

### Phase 2 — Playable learning and meaningful rewards

- [ ] Add short activities: spot a mistake, construct a reasoning chain, identify case detail, choose a stronger answer, find the missing link.
- [ ] Gradually move from supported practice towards independent written answers.
- [ ] Add XP for meaningful work, constructive celebrations and breakthrough achievements; prevent XP farming from being confused with mastery.
- [ ] Introduce milestone challenges and optional, forgiving habit tracking.
- [ ] Make practice actionable even when there is no prior history.

### Phase 3 — Examiner Coach and marking quality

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

## 7. Working agreement

- Read this document at the beginning of each Lumen8 development task.
- Use a separate V2 branch/preview path as agreed; keep beta versions and learner progress intact unless the owner explicitly approves a migration.
- Prefer small, reviewable changes with meaningful commit messages; record output, testing and unresolved issues.
- Update the roadmap when scope, decisions or status change. Mark tasks complete only after the linked output exists and relevant checks have passed.
- Never include student-identifying information or real learner answers in this public file or commits.
- Keep unapproved concepts clearly labelled as proposals; do not treat visualisation as production implementation.

## 8. Change log

- **26 Dec 2026:** Initial roadmap created from the current app, repository baseline and UX consultant review. Next action: V2 visualisation and design feedback. No production code or beta deployment changed.

- **26 Dec 2026:** V2 visual prototype committed at `docs/lumen8-v2/index.html` (commit `c04c04b35ff8f21297fd203fcac760ae878e7a1c`). Scripted state-flow tests passed; browser/device QA and Pages deployment confirmation outstanding. Preview only, no production implementation or beta migration.
