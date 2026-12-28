# Lumen8 UX-4 production promotion — 28 December 2026

## Auditable scope
The owner accepted the UX-4 iPhone candidate and expressly authorised promotion to the existing working app, retaining her progress and keeping Phase 3B independent. Release prepared on `lumen8-ux4-production-release` from main `992f5fa506e8dfe4cada74b427d8bef7fbdbbe50`; source from frozen, accepted preview `a84805dedf69b1cbab60bc77dd48ce19bb3cd7e6`, full source and QA on [the UX-4 release-candidate branch](https://github.com/RayWalsh/gcse-answer-lab/tree/lumen8-ux4-release-candidate).

- Live URL unchanged: https://raywalsh.github.io/gcse-answer-lab/lumen8/
- Existing live progress key `lumen8-business-v1` retained; new navigation preference key `lumen8-business-v1:navigation` is separate. No deletion/reset/import of an actual learner store. No migration write on normal initial load.
- Production-specific builder pins the approved preview blob and removes its preview banner, sample UI, fictional fixture and replacement prompt. Byte-identical learning content and coach scripts, 128 questions, 22 missions, XP rules, four navigation tabs, approved slower motion, model-answer-last and existing local-only CSP. No Phase 3B source, Azure integration or external answer processing.
- Target production artifact Git blob `62a5aed00a16095c487ed3bd372e8af7836be3b5`. Prior actual Phase 2 live artifact Git blob `7d2c4edb2bb62a99af55263bc728382e1741e6b6`, preserved in pre-release main commit above and exactly reconstructible from published Phase 2 preview via key-only substitution. All previous public preview files remain unchanged.
- Canonical production build: `node build-lumen8.mjs --production`; check with `node build-lumen8.mjs --production --check`. The historical Phase 2 builder refuses `--production` to prevent accidental rollback/overwrite; its isolated preview and check still work. Historical Phase 2 tests now pin the prior exact production-equivalent bytes, rather than treating the evolving live file as Phase 2.
- This is not a merge of the Phase 3B branch nor a broad merge of the UX development branch. The production build consumes the reviewed, pinned artifact; all underlying UX source remains tracked on its development branches.

## Verification before deployment
Build/check and eleven local automated suites passed, including Business, Phase 1, Phase 2, UX-1/2/3/3.1, approved UX-4 inherited and storage tests plus exact production flow and production compatibility suites. All were synthetic; no real learner data accessed. The previous nine suites were rerun in a local isolated copy with the new live artifact. The extra production tests work against the actual proposed production bytes (not a simulated key replacement of preview) and use real prior app code to generate synthetic state. 
- Exact content/coach script equality, 128 questions, 22 missions, separate key sentinels, four tabs, saved answer identity and XP, Back/Forward/reload, parallel drafts, guided and independent pathways, previous-stage read-only gating, explicit model reveal, no duplicate rewards, approved motion/cancellation and reduced-motion fallback.
- Actual old Phase 1 and Phase 2 fictional state opened on exact candidate: every original field retained including dates, XP, history, answers, revisions, coaching notes, drafts and completion, no write to existing saved progress bytes on load/review. Direct export/import of synthetic backups; invalid backup, write failure, cancelled and changed-storage guards; exact corrupt byte recovery. Continued a genuinely fresh independent answer with pre-existing history (30 additional XP); old production app recovered the resulting updated payload exactly and could write to it, then the UX-4 app reopened with exact state. Stale-tab write conflict rejected in both directions. Navigation preferences are separate; previous preview key and preference sentinel values untouched.

Reproduce from release checkout:
```sh
node build-lumen8.mjs --production --check
node build-lumen8.mjs --check
node build-lumen8-phase2.mjs --check
node tests/business-smoke.cjs
node tests/lumen8-smoke.cjs
node tests/lumen8-phase2-smoke.cjs
node tests/lumen8-ux4-production-smoke.cjs
node tests/lumen8-ux4-production-flow.cjs
```
Earlier branch-only test suites remain on those branches. The local harness is synthetic, not Safari/VoiceOver certification. Real iPhone preview accepted by owner; exact production state on the learner's device still requires owner's private verification.

## Deployment/rollback precautions
Before promotion, confirm private backup exported from the existing live app and older tabs closed. Never send backup to ChatGPT or import into a preview. After deploy, open the original URL, refresh, check XP/completed topics/saved work, and stop if anything is missing or any save warning appears. Do not overwrite existing progress or start new work if it appears missing. A corrupt payload is left intact; download the untouched raw data from Progress before importing any verified backup. Browser storage does not provide atomic compare-and-swap between tabs; do not reopen old tabs. 
If required, restore prior live artifact from pinned pre-release commit without deleting or resetting local progress. Recheck the build pointer as part of a code rollback; do not automatically restore an old backup over newer work. Closed tabs, retained backup and same-key compatibility reduce risk but are not a guarantee against device/browser-data loss. Phase 3B and its own separate release gates remain unchanged. 
Owner explicitly confirmed her private backup was exported and older tabs were closed. The release was promoted using the latest main as its parent, retaining the concurrently published Phase 3B intelligent preview and related roadmap work. GitHub Pages [run 52286565193](https://github.com/RayWalsh/gcse-answer-lab/actions/runs/52286565193) completed successfully for production commit `c19302a8f74039bfdf9b4c761cc5bfb95a2094dc`. Main tree readback matched the verified production artifact and all intended paths; all preceding previews, including the parallel Phase 3B intelligent preview, and the Phase 3B branch were unchanged. The original live URL opened in desktop Chrome with four navigation tabs, Topic 1.1/1.2 chooser, an existing unfinished mission visible and no preview banner. No lesson was opened, learner answers read or progress altered during that smoke test. Final confirmation of her actual progress on the iPhone is the owner's private check; no claim of inspecting her data.
