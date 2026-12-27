# Phase 3B · semantic coaching pilot
Owner approved exploration, not release or automatic processing of real learner data.
The static review prototype compares the real Phase 3 local coach with 80 prewritten
ChatGPT-authored semantic examples across 16 original questions, four formats.
No model API executed; no marks, learner input or storage. The opening pair is a
synthetic paraphrase of the owner-reported test scenario.

## Reproduce
- `node assessments/phase3b/build.mjs` writes ONLY docs/lumen8-phase3b/index.html.
- `node assessments/phase3b/build.mjs --check` verifies deterministic output.
- `node assessments/phase3b/test.mjs` checks the bank, real local replay, JSON
  output contract, no network/storage and scripted UI rendering across all fixtures.

## Future model benchmark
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

## Azure proposal (not provisioned)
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
real learner data is ever transmitted. No resources, costs, credentials or
external processing authorised or incurred by this prototype.

## Live synthetic benchmark runner
Added `azure-benchmark.mjs` and `azure-benchmark-test.mjs`. Run `node assessments/phase3b/azure-benchmark-test.mjs` offline; default CLI invocation is a dry run of three fixtures. In an authenticated Azure Cloud Shell, use `LUMEN8_AZURE_ENDPOINT` (Azure OpenAI resource HTTPS origin) and `LUMEN8_AZURE_DEPLOYMENT` (deployment name). Run `node assessments/phase3b/azure-benchmark.mjs --live --cases=ex1-b1,ex1-b2,ex1-b3` for the three synthetic cases; `--all` represents 80 requests and requires deliberate live invocation. No arbitrary answer intake, no API keys or token output, no automatic retries. Responses are checked against a strict structured JSON schema, exact evidence quote, text length and revision-state contract, with rejected responses suppressed. Token totals and latency are reported; a mechanically valid response can still be educationally weak. Keep benchmark outputs synthetic and never store personal/learner data in this repository. The GlobalStandard deployment's processing is not UK-only and is authorised for synthetic testing only. Reassess region, data handling, costs, and permissions before any learner integration.
