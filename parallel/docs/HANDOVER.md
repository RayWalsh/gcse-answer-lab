# Handover for ChatGPT

## Branch and baseline
`lumen8-parallel-learning-intelligence`, from `main` at `98d970c` (UX-4 live). Examiner
contract read at `d30c8830ca39def90db67afbc15e033513064082`
(`lumen8-phase3b-hosted-pilot`). Commits: `f8f32c0` calibration and examiner tests, `dc12246` engine and prototype, then documentation (`git log 98d970c..HEAD`).
Tests run and results: `TEST_REPORT.md`.

## What changed and why
Only new files under `parallel/`; see `parallel/README.md`. Analyse/Justify calibration was
the open examiner gap; Phase 4 design is prepared so validated evidence can plug in later.

## Choices and assumptions
- The 40 cases use ten existing Lumen8 questions not in the frozen 80, so the current rubrics
  and v3.2 contract run them unchanged. They are unseen by that benchmark, not by the
  rubrics, and are public here, so not a blind holdout.
- Answers are kept within four segments so they can run; real answers are often longer.
- Spec profile assumed to be Pearson Edexcel 1BS0; cohort code still unconfirmed.
- Phase 3B code is read from git, not copied or merged.

## Please look at first
The findings in `TEST_REPORT.md`, especially recognition wording (1), sufficiency
brittleness (2) and length (4). `engine/present.mjs` shows one possible recognition-first
rendering you can take or leave. Nothing on your branches was edited.

A possible fix for (1) in the renderer: when focus is `refine` and every criterion is
demonstrated, congratulate and name the demonstrated skills. Re-run your frozen 80 after.

## Integration requirements
See `PHASE4_ARCHITECTURE.md`, "Needed from Phase 3B before connection".

## Potential conflicts
No shared files are modified. Risks: criterion ids or result shape changing in Phase 3B
(update `PIN` and run the tests); changes to `src/lumen8/data.js` or the released CSS (the
prototype `--check` will report stale).

## Decisions needing the owner's approval
1. Send the blind pack to a qualified teacher (who, and any cost).
2. A live synthetic run of the 40 cases (Azure spend; no configuration change).
3. Publishing the prototype as a new preview path for iPhone testing.
4. Mastery thresholds and the open questions in the rules document.
5. Renderer changes in Phase 3B.

## Recommended next steps
1. Teacher confirms the four assessment assumptions, then does the blind pass.
2. ChatGPT fixes recognition wording and the length design when Azure work resumes.
3. Live run of the adjudicated 40 against the gates.
4. Publish the prototype preview and test on a real iPhone.
5. Author more unseen written questions.

## Update 2026-12-28: prototype preview published
With the owner's approval, commit 27a5a30 on `main` added one file,
`docs/lumen8-phase4-preview/index.html` (a copy of `parallel/prototype/index.html`). Nothing else on
`main` changed. The GitHub Pages build and deploy checks succeeded. Statements above that nothing was
published or that `main` is unchanged predate this. The examiner in the preview is simulated, and no
educator review has taken place.
