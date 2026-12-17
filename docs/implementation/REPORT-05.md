# REPORT-05 — Modules 7 and 8

**Date:** 2026-12-08. **Mode:** two agents worked in parallel: D wrote Module 7 and E wrote Module 8. The main
session then reviewed and integrated their work. All checks were done by the same model, so none of them is
independent.

## Done
1. **Module 7 · Asynchronism** (`course/modules/m07-asynchronism/`)
   - Lessons 7.1–7.6, capsule 7.7 "Describing a background job", README, and the Lab 11 and Lab 12 pages.
   - Kit: `course/kit/job-template.md`.
   - Labs:
     - `lab-11-queue-and-back-pressure`: a burst of changes; four strategies (none, bounded queue, slow the
       producers, add workers); a sweep of the queue limit.
     - `lab-12-run-it-twice`: crashes and duplicate messages, with idempotency on or off. The lab page also has
       an optional prompt for an AI coding agent; this prompt was not run.
   - Diagrams: `m07-queue-workers`, `m07-back-pressure`, `m07-idempotent-ingestion`.
2. **Module 8 · Performance antipatterns** (`course/modules/m08-performance-antipatterns/`)
   - Lessons 8.1–8.5 (two antipatterns each), capsule 8.6 "Reviewing a design for antipatterns", README, and
     the Lab 13 page.
   - Kit: `course/kit/antipattern-checklist.md`.
   - Lab: `lab-13-find-the-antipattern` has five broken designs. You tap where the problem is, name it, then see
     the answer and its fix. It shows a score and can copy results.
   - Diagrams: `m08-chatty-vs-batched`, `m08-retry-storm`, `m08-noisy-neighbor`.
3. **SUMMARY.md:** new Part 4 · Running at scale, plus two kit pages.
4. **Preview:** version 5, Modules 0–8 and labs 1–13: https://claude.ai/artifact/WUiKA3HKmApxt9ykwLhXZk

## Evidence
- **Page and script lengths:**
  - Lesson pages are about 1,640–1,820 words.
  - Lesson scripts are 762–868 words. The capsule scripts are 648 (7.7) and 645 (8.6).
- **Diagrams:**
  - All six pass `render.py`, and the agents and the main session looked at every PNG.
  - Main-session fix: the retry-storm diagram said "at most 3 calls" but listed three waits (1 s, 2 s, 4 s),
    which would mean four calls. It now reads "1 s, then 2 s + jitter" and has been re-rendered.
- **Links:** the full link check over `course/**/*.md` finds 295 relative links and 0 broken. That includes
  Module 8's links to the Module 7 README, which now exists.
- **Preview:** all anchors resolve, there are 13 lab links, and 32 images are embedded.
- **Labs:**
  - The main session parse-checked labs 11–13 and found no prompt, confirm or alert dialogs.
  - Agents drove the labs in headless Chrome at 400px and at desktop width, with no console errors and no
    sideways scroll.
  - Lab 11: with no strategy, a burst takes about 56 minutes to drain. A bounded queue refuses 9,000 changes.
    Adding workers clears it in about 10 minutes, capped by the shared limit.
  - Lab 12: duplicate counts match the page text, and there are 0 duplicates with idempotency on.
  - Lab 13: all five designs, scoring, copy and restart work.
  - Bugs the agents found and fixed: workers ran below their rated speed (Lab 11); overlay labels were hidden
    (Lab 13).

## Open points
- None of the labs has been tried on a real touch device.
- The lab pages still say "a hosted link will be added here".

## Next
- Module 9 · Monitoring, then Part 5 (Modules 10–12, cloud design patterns) and Module 13, the capstone.
