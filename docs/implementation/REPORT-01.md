# REPORT-01 — Repo scaffold and the Module 0 pilot slice

**Date:** 2026-12-08. **Mode:** Claude implements directly. Validation below is by the same agent, so it is
not independent.

## Done
1. **Repository** `~/Desktop/git/system-design-course` (new, local git, no remote): `README.md`, `AGENTS.md`,
   `docs/curriculum.md` (module list, kit piece per module, working defaults), `docs/style-guide.md` (voice,
   lesson and capsule templates), `docs/implementation/`.
2. **GitBook-ready folder** `course/`: `README.md`, `SUMMARY.md`, `.gitbook.yaml`, `modules/m00-orientation/`.
3. **Module 0 pages** (about 6,800 words with the kit): overview; lessons 0.1 What system design is,
   0.2 How to approach a design, 0.3 Reading architecture diagrams, 0.4 Meet the case: our knowledge pipeline;
   capsule 0.5 Designing with AI; Lab 1 page. Each lesson has covers / does not cover, the idea, why it
   matters, in our pipeline, try it, check yourself, design note, sources.
4. **Design kit (M0 pieces):** `course/kit/design-doc-template.md`, `course/kit/diagram-standard.md`.
   Deviation from TASK-01: the kit lives in `course/kit/`, not a top-level `kit/`, so GitBook can serve it
   and lesson links resolve inside the published space. TASK-01, README and curriculum updated to match.
5. **Diagrams (3):** `m00-design-method`, `m00-diagram-notation`, `m00-pipeline-overview`, diagram-design
   default style, sources in `tools/gitbook/diagrams/`, PNGs in `course/.gitbook/assets/diagrams/`.
6. **Lab 1** `labs/lab-01-draw-our-pipeline/index.html`: offline single page; add parts from a palette, drag,
   connect, label arrows, solid/dashed toggle, flag risks, worked answer with six automatic gap checks,
   copy as text for the design document. Editing uses an inline panel (no `prompt()`/`confirm()`, which
   sandboxed hosts block) and pointer events.
7. **Review preview:** a reading copy of Module 0 with the lab beside it, published as a private artifact:
   https://claude.ai/artifact/WUiKA3HKmApxt9ykwLhXZk (built from the course markdown by a scratch script;
   the repository pages remain the source).

## Evidence
- `python3 tools/gitbook/diagrams/render.py` → `ok` for all three (skill `self_check.py` and
  `verify-geometry.py` pass, PNG export). An export failure (duplicate `stroke-opacity` with an rgba stroke)
  was fixed in the generator. All three PNGs were looked at; two layout fixes made (queue lines over text,
  label touching the legend rule) and re-checked.
- Link check over `course/**/*.md`: 0 broken local links.
- Lab 1 in the built-in browser (file URL): added four parts, made two connections, toggled an arrow to
  dashed, flagged a risk, opened the worked answer; the checks list reported 3 of 6 as expected for that
  drawing. After the editor change: added a custom part, labelled and dashed an arrow and renamed a part
  through the panel; "Copy as text" output matched. No errors from the page (the only console error was the
  preview tool's own reload).

## Not done
- Videos, narration, and the separate quiz bank (in-page checks only).
- Modules 1 and 2 (rest of wave 1).
- Publishing: `course/` is not connected to the courses GitBook site. Lock-matrix row 15 covers GitBook only
  for the TuneKit site's Git Sync, so connecting this course needs the owner (or a new row).
- Lab hosting: labs are local files; the lab page says a hosted link will be added.
- No push (no remote exists).

## Not verified
- How the pages render in GitBook itself (only the markdown and links were checked).
- Lab 1 on a real touch device (pointer events are in place but untested on a phone or tablet).
- Facts about the team's real pipeline: none are used; lessons describe a generic pipeline and mark where
  real details are needed.

## Carry forward to the next TASK
- Owner feedback on format, depth and voice of Module 0 before producing Modules 1 and 2.
- Answers to the seven open questions (defaults in `docs/curriculum.md`).
- Test the lab engine on a touch device before more labs reuse it.
