# Phase 3B v3.2 — Step 1: evidence-contract reliability

## Scope and evidence

This is a transport/validation refinement of the frozen v3.1 synthetic benchmark,
not higher-mark calibration (Step 2), new marking criteria, or a production release.
The original 80-case evidence, seed observations, v3.1 assessment implementation
and accepted coaching are unchanged. No real learner answers, Azure requests,
configuration changes, credentials, production files, or storage/progress access.

The preserved v3.1 records establish seven rejections (not seven missing calls):

| Fixture | Retained diagnostic |
| --- | --- |
| ol22-b4 | current-accuracy-missing-evidence |
| an9-b3 | current-accuracy-invalid-evidence-ids |
| an16-b3 | current-accuracy-missing-evidence |
| ju10-b1 | current-accuracy-missing-evidence |
| ju15-b3 | current-accuracy-invalid-evidence-ids |
| ju22-b2 | current-accuracy-invalid-evidence-ids |
| ju22-b4 | current-accuracy-invalid-evidence-ids |

The rejected raw model payloads were deliberately not retained, so the exact
invalid reference (unknown ID, cross-answer ID, duplicate, or over-length list)
or the model's rationale cannot be recovered. Do not infer which subtype
occurred. The three missing references are known to have violated a required
evidence condition, but the rejected statuses cannot be recovered.

## Contract weakness and fix

v3.1 used array items constrained to answer-specific IDs; its independent
validator required 1–3 distinct refs for demonstrated/partial and for an
explicit accuracy error, and refused wrong-side or unknown IDs. The provider
schema, however, did not enforce array length, uniqueness, or the conditional
relationship between a status and non-empty evidence. Azure's supported
structured-output subset excludes minItems/maxItems/uniqueItems (see
[Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/structured-outputs)).
The ambiguous distinction between a missing point and actual inaccurate
knowledge also deserved an explicit instruction. The old validator was right
to reject, and remains unchanged.

v3.2 uses an atomic, enumerated evidenceKey instead of an unconstrained list:
C1, C2+C1, C1+C2+C3, etc., or none. The first reference remains the primary
evidence for rendering; up to two distinct supporting references are retained.
Nested disjoint anyOf alternatives couple status with permissible evidence.
Positive/partial claims and explicit accuracy errors cannot select none.
Only uncertain accuracy may lack evidence; absence of knowledge or development
is not by itself an accuracy error. Other criteria may be not_demonstrated
without evidence when genuinely absent. Separate current and previous
definitions prohibit cross-answer reference values. Unknown, duplicate or
over-length IDs cannot be selected from the schema. An independent decoder
still rejects every invalid shape, reference, or status/evidence mismatch,
then calls the unchanged v3.1 validator and coaching renderer. No auto-repair,
silent downgrade, guessed references, or weakening of validation is permitted.
Explicit model refusal, incomplete response and malformed JSON fail closed.

The enumerated representation is bounded to the public frozen synthetic bank
(maximum four segments per answer); larger answers are rejected rather than
silently truncated. It is not a general real-learner intake design. The
implementation preserves the primary reference and all v3.1 accepted ordered
reference selections. No criterion/mark-demand or coaching-priority changes.

## Offline verification

- All 80 frozen fixture request schemas inspected; 37,096 status/reference
  schema and independent-validator cases checked, including missing,
  duplicate, over-length, malformed, unknown and cross-answer values.
- All seven retained failure classes exercised using 19 constructed invalid
  response proxies; every proxy safely rejected with neutral self-check and
  no criterion results or hints. These are contract tests, not recovered
  Azure responses or proof the model will choose correct citations.
- All 73 accepted historic assessments converted losslessly to v3.2 transport
  shape, validated and rendered with exactly identical feedback, evidence and
  revision outcomes. No model inference or new marks.
- Independent Draft 2020-12 JSON Schema library checked 80 schemas, 80 valid
  reference-free uncertainty examples and 320 invalid accuracy examples.
- Existing v3, v3.1 and Azure endpoint/pacing/authentication/offline tests pass.
  Original v3.1 combined and summary SHA-256 values reproduce unchanged:
  681ad08775aa78f1ce6d276d338d63bf22fe4a0a105ce31ddc5d708efe46e78d and
  c52073ff0b748862da062aeed12a13bb3ac2e2bed89d96ae874ccb4c50dad62b.
- The v3.2 runner is opt-in; mixed semantic versions rejected, default dry-run
  preserved. The summariser recognises v3.2 separately and refuses mixed
  profiles, duplicate or unknown IDs.

Reproduce (no live calls):

```sh
node assessments/phase3b/semantic-v32-test.mjs
node assessments/phase3b/semantic-v31-test.mjs
node assessments/phase3b/semantic-v3-test.mjs
node assessments/phase3b/azure-benchmark-test.mjs
node assessments/phase3b/azure-benchmark.mjs --semantic-v32 --cases=ol22-b4,an9-b3,an16-b3,ju10-b1,ju15-b3,ju22-b2,ju22-b4 --allow-global-synthetic
```

## Remaining release gate

Step 1 engineering fix and offline regression complete. The exact seven
cases still need a separately authorised targeted live v3.2 synthetic check
against the already-approved deployment; provider schema acceptance and real
model citation choices are unverified. A structurally valid uncertainty
assessment is not automatically correct coaching; review evidence relevance
and expectation, and record any abstentions. Preserve the new results under
their own profile; do not combine them with the frozen v3.1 benchmark or
count a mocked response as a pass. Do not rerun the other 73 yet. Step 2
higher-mark restraint/calibration and Step 4 full 80-case v3.2 benchmark remain
separate work. No Phase 4, live app, or real learner processing approved.
