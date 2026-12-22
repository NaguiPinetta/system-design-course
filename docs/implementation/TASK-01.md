# TASK-01 — Repo scaffold and the Module 0 pilot slice

**Date:** 2026-12-08. **Mode:** Claude implements directly.
**Source:** the approved proposal "System Design for Knowledge Builders: curriculum proposal"
(https://claude.ai/artifact/2XqZvm9vLTtNjYJ9dkBdyU), owner "ok go" on 2026-12-08.

## Goal
Create the course repository and build Module 0 (Orientation) end to end as written pages, so the owner can
judge the lesson format, voice and depth before the remaining 89 lessons are produced. Wave 1 (Part 1: M0 to M2)
finishes in later TASKs once this format is accepted.

## Defaults for the proposal's open questions
The owner said "go" without answering the seven open questions. These defaults are reversible and are
recorded in `docs/curriculum.md`; the owner can change any of them.

| # | Question | Default used |
|---|---|---|
| 1 | Real pipeline details | A generic knowledge pipeline (sources → ingestion → chunking → embeddings → index → retrieval → answers). Any number is labelled as an example, never presented as ours. |
| 2 | Language | English |
| 3 | Video style | Whiteboard (no videos in this TASK) |
| 4 | Hosting | GitBook-ready folder `course/` in this repo; connecting it to the courses site is a later owner-approved step |
| 5 | Names | Generic: "our team", "our knowledge pipeline"; no company or person names |
| 6 | Scope | As in the proposal |
| 7 | AI tools and the kit | Claude for the worked examples; the design kit lives in `course/kit/` in this repo |

## Scope
1. Scaffold: `README.md`, `AGENTS.md`, `docs/curriculum.md` (module list, decisions, defaults),
   `docs/style-guide.md` (lesson template and voice), `course/` with `README.md`, `SUMMARY.md`, `.gitbook.yaml`,
   `tools/gitbook/diagrams/render.py` (copied from the AI Engineering course).
2. Module 0 pages in `course/modules/m00-orientation/`: overview, lessons 0.1 to 0.4, capsule 0.5
   (Designing with AI), lab 1 page. Each lesson: covers / does not cover, the idea, why it matters,
   in our pipeline, try it, check yourself, design note.
3. Diagrams for Module 0 with the course-diagrams skill (diagram-design default style), exported to PNG.
4. Kit pieces from M0: `kit/design-doc-template.md`, `kit/diagram-standard.md`.
5. Lab 1 ("Draw our pipeline today") as one interactive offline HTML page in `labs/lab-01-draw-our-pipeline/`.

## Out of scope
Videos and narration, quizzes beyond the in-page checks, M1 and M2, GitBook publishing, any connection
without a lock-matrix row, commits to other repos.

## Acceptance
- Every Module 0 page exists, is linked from `SUMMARY.md`, and follows the style guide.
- Diagrams pass the skill's self-check and geometry check and were looked at as PNGs.
- Lab 1 opens offline in a browser with no console errors (checked in the built-in browser via an artifact or
  local file read).
- No invented facts about the real pipeline.
- REPORT-01 lists what was done, evidence, and what was not done or verified.
