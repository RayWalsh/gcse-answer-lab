# Lumen8 parallel workstream: examiner calibration and Phase 4 design

Isolated branch `lumen8-parallel-learning-intelligence`. Everything is new and lives under
`parallel/`. Nothing here is released, published, validated or connected to Azure.

| Path | What it is |
|---|---|
| `calibration/educator/AUTHOR_REFERENCE.md` | The 40 cases with criteria, expectations and feedback |
| `calibration/calibration-bank.json` | Same, machine readable |
| `calibration/educator/` | Blind review pack, instructions, forms |
| `calibration/EXAMINER_ACCEPTANCE_SPEC.md` | Proposed gates |
| `engine/` | Mastery, recommendation, presentation, storage, adapters |
| `prototype/index.html` | Single-file interactive prototype (fictional data) |
| `docs/` | Architecture, rules, test report, roadmap proposal, handover |

## Reproduce (Node 18+, no installs)
```sh
git fetch origin lumen8-phase3b-hosted-pilot   # tests read the pinned examiner contract
node parallel/calibration/build.mjs --check
node parallel/prototype/build.mjs --check
node --test parallel/test/*.test.mjs
node parallel/test/prototype-browser.cjs [screenshot-dir]   # needs an installed Playwright
```
To view the prototype, open `parallel/prototype/index.html` in a browser.
