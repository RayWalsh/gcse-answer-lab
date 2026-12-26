# GCSE Answer Lab
A mobile-first, multi-subject GCSE revision tool that helps learners turn knowledge into complete exam-style written answers.

## Subjects
- Business: Pearson Edexcel GCSE Business (1BS0), Topics 1.1–1.2; 22 units and 128 original questions. Guided practice, untimed mock assessment, local progress and targeted practice.
- Biology: Year 9 starter practice, not a full GCSE specification.

## Development
No dependencies; Node 18+.

```sh
node build.mjs
node tests/business-smoke.cjs
```

Serve `docs/` with a static host or open `docs/index.html`. GitHub Pages: deploy from the default branch, `/docs` folder. `docs/` is generated; edit `src/`, then rebuild and commit both.

Each subject has its own local browser storage key. No accounts, analytics, personal information or server-side answers. Model responses and self-review guidance are examples, not official marks. Questions are independently authored.

## Structure
- `src/index.html`: subject landing page
- `src/business/`: Business question bank, UI, styles and HTML shell
- `src/biology/`: original Biology starter HTML
- `docs/`: static website build
- `tests/`: automated checks

## Sources
- [Pearson Edexcel GCSE Business specification](https://qualifications.pearson.com/content/dam/pdf/GCSE/Business/2017/specification-and-sample-assessments/gcse-business-spec-2017.pdf)
- [June 2024 Paper 1 examiner report](https://qualifications.pearson.com/content/dam/pdf/GCSE/Business/2017/Exam-materials/1bs0-01-pef-20240822.pdf)
