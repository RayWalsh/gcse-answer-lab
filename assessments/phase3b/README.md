# Phase 3B · semantic coaching pilot
Owner approved exploration, not release or automatic processing of real learner data.
The static review prototype compares the real Phase 3 local coach with 80 prewritten
ChatGPT-authored semantic examples across 16 original questions, four formats.
No model API executed by the static preview; the separate synthetic Azure runner is documented below. No marks, learner input or storage. The opening pair is a
synthetic paraphrase of the owner-reported test scenario.

## Reproduce
- `node assessments/phase3b/build.mjs` writes ONLY docs/lumen8-phase3b/index.html.
- `node assessments/phase3b/build.mjs --check` verifies deterministic output.
- `node assessments/phase3b/test.mjs` checks the bank, real local replay, JSON
  output contract, no network/storage and scripted UI rendering across all fixtures.

## Model benchmark protocol
64 development cases and 16 public reserved cases; these are author-proposed
references, not independently reviewed and not genuinely held out from model
training or prompt design. Obtain a separate unseen educator-labelled bank.
Feed only modelTask(c), never answer keys or example feedback, into the versioned
coachInstruction in core.mjs. Rate feedback blinded to provider with an educator:
accurate recognition, question relevance, case application, causal reasoning,
judgement/trade-offs, highest priority action, alternatives, revision direction,
and no answer leakage. Compare local vs model; record disagreements, repeatability,
schema failure, abstention, latency and input/output tokens and measured cost.
Release gates proposed for synthetic testing: zero critical privacy/instruction
following/model-answer leaks, zero fabricated quotes, at least 90% independently
reviewed accurate and useful feedback, no systematic format bias, regression
identification, accessible learner journey. Thresholds are provisional; small
sets and author labels cannot establish examiner-equivalent accuracy.
Schema validation is mechanical only, not a guarantee of factual validity.

## Azure architecture proposal (application gateway not provisioned)
Keep GitHub Pages static. A separate authenticated Azure Function/App Service
in Deep Blue calls an eligible Azure AI Foundry model deployment using managed
identity and least-privilege RBAC; secrets never go to the browser/repository.
Prefer supported inexpensive model; GPT-3.5 Turbo availability/lifecycle is
problematic, so benchmark candidates actually enabled in the subscription.
Synthetic-only endpoint first (fixture IDs, no free text), budget/rate limits,
timeouts, model deployment/version pinned, strict server-side output validation,
safe fallback and metrics without answer text. Data minimisation, region and
deployment data processing geography, abuse-monitoring/retention, consent,
parent-facing controls, authentication and deletion policy require review before
real learner data is ever transmitted. The static preview itself incurs no model requests; a separate authorised Azure synthetic pilot is documented in the roadmap. Real learner data is not authorised.

## Live synthetic benchmark runner
Added `azure-benchmark.mjs` and `azure-benchmark-test.mjs`. Run `node assessments/phase3b/azure-benchmark-test.mjs` offline; default CLI invocation is a dry run of three fixtures. In an authenticated Azure Cloud Shell, explicitly configure `LUMEN8_AZURE_RESOURCE_GROUP`, `LUMEN8_AZURE_ACCOUNT`, `LUMEN8_AZURE_DEPLOYMENT`, `LUMEN8_AZURE_MODEL` and `LUMEN8_AZURE_MODEL_VERSION` for the approved deployment. The runner reads actual ARM account/deployment metadata and requires a succeeded UK South/UK West Azure resource with Entra-only authentication and matching model version. Regional Standard is the default; the owner clarified UK-only applies to examination criteria, not processing geography. `--allow-global-synthetic` explicitly allows GlobalStandard for the public built-in synthetic bank only (processing may occur outside the UK). No arbitrary answer intake, no real learner processing or application integration. A dry run with `--all` sends nothing; only after the deployment metadata gate and a three-case smoke check should the bounded live test proceed, using the first three results as part of the 80 and running the remaining IDs once. The optional faster `LUMEN8_AZURE_PACE_MS` requires verified 100k TPM / 100 RPM quota. Default pace is 18 seconds after each response. On HTTP faults stop and preserve results by default; after a rate-limit cooldown, resume only missing fixture IDs. The explicit `--allow-429-cooldown` option allows one retry per rejected fixture after a minimum 65-second cooldown (or service-specified wait, capped at 180 seconds), at most four such events per run; stop upon a repeated rejection or other HTTP fault. No arbitrary answer intake or API keys; strictly validated structured output. Synthetic data only.

## UK exam profile v2
One approved curriculum profile: England Pearson Edexcel GCSE (9–1) Business 1BS0. [Specification](https://qualifications.pearson.com/content/dam/pdf/GCSE/Business/2017/specification-and-sample-assessments/gcse-business-spec-2017.pdf) and [current assessment support](https://qualifications.pearson.com/en/news-policy/subject-updates/business/gcse-business-assessment-support.html). The developer prompt limits assessment conventions to this specification, uses British English, recognises meaningful rather than superficial evidence, avoids over-coaching and accepts sufficient answers. Global business scenarios remain appropriate if relevant to the question. Future school/subject/cohort mapping must be independently verified and select a versioned profile, never guessed by the model. School identity is not included in model requests. Unknown profile IDs fail closed. This is prompt grounding, not model retraining; see the roadmap for live benchmark and educational validation status.

## Benchmark analysis
`node assessments/phase3b/summarise-benchmark.mjs <one or more result JSONL files>` verifies accepted responses against the public synthetic fixture bank, refuses duplicate or unknown IDs, reports coverage, structural validation, exact author-proposed focus agreement, revision direction and token/latency metrics. Focus agreement is not examiner accuracy; inspect feedback content and obtain independent educator validation. Never supply learner answers to this script or the live runner.

## v3.2 — Step 1 reliability (offline verified)

See [the reliability investigation and tests](SEMANTIC_V32_STEP1_RELIABILITY.md). The v3.2 opt-in runner uses a status-dependent, enumerated evidence reference key and preserves the v3.1 validator and deterministic coaching. Run `node assessments/phase3b/semantic-v32-test.mjs` offline. Use `node assessments/phase3b/azure-benchmark.mjs --semantic-v32 --cases=ol22-b4,an9-b3,an16-b3,ju10-b1,ju15-b3,ju22-b2,ju22-b4 --allow-global-synthetic` for the targeted dry run. A live seven-case test requires separate approval; only known synthetic fixtures, same verified Azure deployment, no configuration changes. `summarise-semantic-v3.mjs` supports version-specific v3.2 JSONL; do not mix it with earlier profiles. No new inference, no learner use or production change.
