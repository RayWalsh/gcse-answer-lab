# Phase 4 learning intelligence: architecture (PROPOSAL, implementation gated)

## Shape
```
examiner result ─► adapter ─► evidence records ─► mastery ─► recommend ─► session ─► screens
 (Phase 3B / mock)              (no answer text)      └──► present (what Lumi says)
drills ─► evidence (activity: drill)                  storage (own key, local only)
```
| Module | Responsibility |
|---|---|
| `taxonomy.mjs` | Command words, skills, criterion mapping, stages |
| `evidence.mjs` | Record schema; marks first unaided meetings |
| `mastery.mjs` | Stage rules, milestones |
| `recommend.mjs` | Activity selection, independent transfer, weakness detection |
| `session.mjs` | Up to three steps |
| `present.mjs` | Recognition first, at most one next step |
| `storage.mjs` | Guarded local store; legacy progress as activity only |
| `adapters/` | Mock examiner; Phase 3B result mapper; unconnected live stub |

All rules are deterministic. No module calls a model or a network, and none depends on a
particular AI provider.

## Evidence record
```json
{"id":"…","at":"2026-12-28","source":"phase3b","profile":"…v3.2","validated":false,
 "questionId":"an2","topic":"1.1","command":"analyse","support":"independent",
 "status":"assessed","activity":"written",
 "criteria":{"accuracy":"demonstrated","point":"demonstrated","context":"partial",
             "reason":"demonstrated","depth":"not_demonstrated"}}
```
Drills use `command:null` and a `skill`. Unknown fields are rejected, so answer text cannot
slip into evidence.

## Interface with Phase 3B
Mapped from the current `interpretSemantic32` output, not an assumed future schema:

| Phase 3B field | Used as |
|---|---|
| `valid` | false or absent gives `abstained` |
| `assessment.current.<criterion>.status` | `criteria` |
| `profile` | `profile` |
| `assessment.*.evidenceKey`, `coaching.*` | not read by the engine |

The app supplies `questionId`, `command`, `topic`, `support`, `at`, `id`. The examiner must
not decide `support`: only the app knows whether help was shown.

### Needed from Phase 3B before connection
1. An input design that handles realistic answer length (v3.2 stops at four segments).
2. Recognition wording for sufficient answers.
3. A distinct response when the answer is about the wrong case.
4. A `validated` signal that is set only by a released, educator-approved profile.
5. An approved authenticated backend, privacy review and cost cap.
6. Error results returned as results (not thrown) so they map to `unavailable`.

## Privacy and storage
Local-first. The prototype uses `lumen8-p4lab-v1` only, and the store refuses any other key.
It never reads live progress. A real integration should keep evidence in an additive,
versioned field or separate key, never rewrite existing history, and add it to backup/export.
That migration is not designed in detail or tested here.

## Where it appears (four tabs only)
| Tab | Personalised | Unchanged |
|---|---|---|
| Journey | "Picked for you", up to three steps with reasons | Syllabus path, shown separately |
| Exam Lab | Unseen, unaided challenges | No hints before submission |
| Training | Drill for a recurring weakness | Drills are practice only |
| Progress | Unaided successes, stages, before/after | Effort and XP shown apart |
