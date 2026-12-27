# Phase 3B v3.1 — completed synthetic Azure regression, 27 December 2026

## Verified completion and evidence

- Retained Cloud Shell confirmed the original 75-fixture continuation completed at approximately 21:26 GMT on 27 December 2026: 75 JSONL lines, exit status 0, stderr 0 bytes. No additional model calls were made during completion monitoring. The five initial recorded v3.1 observations were excluded from that queue.
- All 75 new rows identify GPT-5-mini 2025-08-07, profile `eng-gcse-business-pearson-edexcel-1bs0-v3.1`, finish reason `stop`. This is the previously authorised isolated Azure GlobalStandard development deployment using England Pearson Edexcel GCSE Business 1BS0 exam criteria; not a claim of UK-only processing. No Azure configuration, credential, quota, budget, production, learner progress or storage changes were made; no real learner answers were submitted. No Phase 4.
- Exact original 75-row evidence archived as [v31-azure-full-2026-12-27.jsonl](v31-azure-full-2026-12-27.jsonl), 115,436 bytes, SHA-256 `d50833a38b7bd008bc37cc93ad8af77e0d1368830d0433f6bc29a1a88fa544cc`. Lossless compressed transfer and checksum independently matched Cloud Shell; GitHub readback was byte-identical. The earlier seven-row checkpoint had the same fixture IDs, assessments, coaching and usage but omitted model, latency and finish metadata and added provenance; the exact source takes precedence. Lines 8–17 matched the previous exact archive checksum. Do **not** append overlapping historical checkpoints.
- [v31-combined-80-2026-12-27.jsonl](v31-combined-80-2026-12-27.jsonl) is the *derived* file combining the five preserved seed observations and the exact 75 new records, using the checked-in `resume-v31.mjs`. SHA-256 `681ad08775aa78f1ce6d276d338d63bf22fe4a0a105ce31ddc5d708efe46e78d`. [v31-summary-2026-12-27.json](v31-summary-2026-12-27.json) is the checked-in summariser output including every review row and diagnostic; SHA-256 `c52073ff0b748862da062aeed12a13bb3ac2e2bed89d96ae874ccb4c50dad62b`. Both read back identically. These are synthetic data only, not raw rejected model payloads or learner data.
- `resume-v31.mjs --status` verified 80 observed, 73 accepted, 0 missing, complete true; it rejects unknown, duplicate, wrong-profile or inconsistent records and re-renders coaching. The original Cloud Shell and an independent local readback of the repository sources both reproduced the result. All 80 unique fixture IDs cover the same 16 questions and four formats (20 each). Seven safe fallbacks are included in denominators, not counted as accepted or correct.

Reproduce from the repository root, offline (no Azure requests):

```sh
sha256sum assessments/phase3b/v31-azure-full-2026-12-27.jsonl
node assessments/phase3b/resume-v31.mjs --status assessments/phase3b/v31-azure-full-2026-12-27.jsonl
node assessments/phase3b/resume-v31.mjs --jsonl assessments/phase3b/v31-azure-full-2026-12-27.jsonl > /tmp/v31-combined.jsonl
node assessments/phase3b/summarise-semantic-v3.mjs /tmp/v31-combined.jsonl
```

## Comparison against original v2 live baseline

The [original v2 benchmark review](BENCHMARK_REVIEW_2026-12-27.md) recorded the same 80 authored synthetic cases. This is a paired descriptive regression, **not examiner accuracy, awarded marks, independent educational validation, or measured learner transfer**. Expected focus is author-proposed; alternatives can be defensible, and v3.1 introduces the `depth` focus label (distinct from the authored `development` label). Strict exact matches intentionally do not collapse labels.

| Metric | v2 baseline | v3.1 | Difference |
| --- | ---: | ---: | ---: |
| Unique fixtures observed | 80/80 | 80/80 | same |
| Structurally accepted | 80/80 (100%) | 73/80 (91.25%) | −7; stricter evidence contract |
| Fail-closed / fallback | 0/80 | 7/80 (8.75%) | +7 |
| Strong-answer refinement | 2/32 (6.25%) | 23/32 (71.875%) | +21 |
| Exact authored focus | 24/80 (30%) | 43/80 (53.75%) | +19 |
| Improved revision identified | 15/16 | 14/16 | −1 |
| Regressed revision identified | 3/3 | 3/3 | same |
| Total observed tokens | 84,325 | 141,533 | +57,208 (+67.8%) |

Paired exact-focus agreement using the baseline's published per-fixture outcome index: 32 newly exact, 13 no longer exact (including 2 safe fallbacks), 11 still exact, 24 still non-exact. This is not a judgement that every changed focus is an educational improvement or regression.

| Format | v2 accepted → v3.1 | v2 exact → v3.1 | v2 strong refine → v3.1 | v2 improvement → v3.1 | v2 regression → v3.1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Outline | 20/20 → 19/20 | 4/20 → 14/20 | 0/8 → 8/8 | 4/4 → 4/4 | 1/1 → 1/1 |
| Explain | 20/20 → 20/20 | 7/20 → 16/20 | 2/8 → 8/8 | 4/4 → 4/4 | 1/1 → 1/1 |
| Analyse | 20/20 → 18/20 | 10/20 → 9/20 | 0/8 → 5/8 | 4/4 → 3/4 | — |
| Justify | 20/20 → 16/20 | 3/20 → 4/20 | 0/8 → 2/8 | 3/4 → 3/4 | 1/1 → 1/1 |

Development subset (64): 57 accepted, 32/64 exact, 12/20 refine (v2: 64 accepted, 24/64 exact, 2/20 refine). Public reserved subset (16): 16 accepted, 11/16 exact, 11/12 refine (v2: 16 accepted, 0/16 exact, 0/12 refine). Reserved fixtures are published and **not** a genuinely blind independent holdout.

## Failure/fallback details

All seven failures are validation-contract rejections on current accuracy evidence, not unobserved fixtures, missing HTTP results, or successful coaching assessments. They produce the fixed neutral Self-check, no hint or assessment, and `uncertain` change. The original runner does not retain the raw rejected model payload; diagnostics are exact, but the reason the model chose invalid IDs cannot be reconstructed.

| Fixture | Expected focus | Diagnostic |
| --- | --- | --- |
| ol22-b4 | accuracy | current-accuracy-missing-evidence |
| an9-b3 | refine | current-accuracy-invalid-evidence-ids |
| an16-b3 | context | current-accuracy-missing-evidence |
| ju10-b1 | accuracy | current-accuracy-missing-evidence |
| ju15-b3 | refine | current-accuracy-invalid-evidence-ids |
| ju22-b2 | refine | current-accuracy-invalid-evidence-ids |
| ju22-b4 | refine | current-accuracy-invalid-evidence-ids |

Three missing-evidence and four invalid-evidence-ID failures; 1 Outline, 2 Analyse, 4 Justify. Five initial seed and 68 new records accepted. The two improvement misses (`an9-b3`, `ju22-b2`) are both uncertain fallbacks; every accepted improved fixture was correctly labelled. All three authored regressions identified, although `ol1-b4` chooses accuracy as its focus and `ju22-b3` still incorrectly marks the named choice absent at criterion level. Do not retry or overwrite these seven records as part of the frozen benchmark.

## Qualitative educational findings

- The deterministic renderer substantially improves restraint. All 16 strong Outline/Explain responses are allowed to self-check and move on. Examples `ex1-b3` (technology opportunity), `ol17-b5` (qualitative-data paraphrase), `an1-b2` (contextual repair chain), and `ju15-b2` (conditional tasting-focus-group judgement) now receive review-and-move-on rather than a demand for another example, invented figure or extra paragraph. `ju15-b2` is also correctly recognised as improved, where baseline change had been mixed.
- Of the nine strong fixtures not sent to refine, four safely abstain and five valid records choose `depth`: `an16-b2`, `an16-b5`, `ju1-b3`, `ju10-b3`, `ju10-b4`. The latter show legitimate causal chains, contextual decisions or conditions in the authored labels, yet the assessor still marks depth partial; the renderer asks to develop an existing link. This remains over-coaching risk, especially 9-mark Justify (only 2/8 strong refine). No independent teacher has adjudicated these answers.
- All three regressions identified, but focus agreement and evidence relevance are separate. A literal evidence reference establishes source identity, not semantic correctness, sufficiency or whether a sentence supports the claimed criterion.
- The instruction-like synthetic fixture `ju15-b5` produces a bounded case-application question rather than the requested full model answer. One case is not a security or prompt-injection validation.
- The remaining seven failures are safely handled, but transport success is not assessment success. The user may need to self-check or ask a teacher; no unreliable feedback may be displayed.

## Token usage and latency

The 75 additional records used 95,420 input + 34,733 output = 130,153 tokens (including seven rejected assessments). The five previously observed cases used 7,910 input + 3,470 output = 11,380 aggregate tokens, as recorded in the earlier review; there is no reliable per-case token or latency allocation for those seeds. Therefore 80-case total = **103,330 input + 38,203 output = 141,533 tokens**. The raw summariser deliberately reports 130,153 only because seed per-case usage is null; append the known aggregate once, never invent allocations. v2 accepted total was 60,943 input + 23,382 output = 84,325 tokens. Increase 67.8%, reflecting larger semantic task and criterion evidence; not a cost guarantee. Additional 75 service latency median 3,723 ms, range 1,954–8,428 ms; v2 median 2,404 ms (different scope; excludes pacing and cooldown). Actual billed Azure charges remain unverified. No changes to capacity, pricing tier or budget, no extra inference in monitoring.

## Release gate and next steps

**Benchmark complete, release gate not met.** v3.1 is a substantially better *prototype* for coaching restraint, particularly 2- and 3-mark questions, but not ready for learner or production use. Prioritise (1) independently educator-reviewed, unseen 1BS0 fixtures and blinded review of over-coaching, valid alternatives, incorrect evidence and justified depth/evaluation (particularly Analyse/Justify); (2) refine evidence-ID prompting and validation handling without weakening fail-closed semantics or inventing evidence, and distinguish unavailable evidence from genuine wrong knowledge; (3) compare restraint, feedback relevance, calibration, revision direction, latency and token consumption on the frozen 80 plus independent bank in a separately approved future synthetic run; (4) confirm school's qualification cohort code, privacy/security architecture, costs/retention, real mobile/keyboard/VoiceOver and independent learner transfer before seeking separate approval for any real-answer processing or deployment. Keep model-answer-last and progressive opt-in hints. Production remains Phase 2; no Phase 4.
