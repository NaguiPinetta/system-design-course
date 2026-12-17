# REPORT-04 — Modules 5 and 6

**Date:** 2026-12-08. **Mode:** three agents wrote in parallel: B1 (Module 5.1–5.5 and Lab 9),
B2 (Module 5.6–5.10, the README and Lab 8) and C (Module 6). The main session reviewed and integrated their
work. All checks were done by the same model, so none of them is independent.

## Done
1. **Module 5 · Databases** (`course/modules/m05-databases/`)
   - Lessons 5.1–5.9, capsule 5.10 "Placing the data", the README, and the Lab 8 and Lab 9 pages.
   - Lesson 5.2 builds on Lesson 3.5 and links back to it.
   - Kit: `course/kit/data-placement.md`.
   - Labs: `lab-08-pick-a-store` (matching exercise with a worked answer, copy as text) and
     `lab-09-sharding-by-hand` (shard keys, hot keys, mod hashing vs consistent hashing).
   - Diagrams:
     - Part 1: `m05-sql-nosql`, `m05-read-replicas`, `m05-sharding`.
     - Part 2: `m05-vector-search`, `m05-hybrid-search`, `m05-store-map`.
2. **Module 6 · Caching** (`course/modules/m06-caching/`)
   - Lessons 6.1–6.5, capsule 6.6 "Deciding what to cache", the README and the Lab 10 page.
   - Kit: `course/kit/caching-policy.md`. The cache key includes the permission scope.
   - Lab: `lab-10-cache-hit-rate` (popularity skew, TTL, invalidation, a permission-in-key toggle with a leak
     count).
   - Diagrams: `m06-cache-layers`, `m06-cache-aside`, `m06-write-patterns`.
3. **SUMMARY.md:** a new Part 3 · Data with Modules 5 and 6. Two kit pages added.
4. **Preview:** version 4 (Modules 0–6, labs 1–10) at https://claude.ai/artifact/WUiKA3HKmApxt9ykwLhXZk.
   The preview builder now sorts lessons by number, so 5.10 comes after 5.9.

## Evidence
- **Page and script lengths:**
  - Lesson pages are about 1,650–1,860 words. A few run slightly over 1,800 once their sources are counted.
  - Lesson scripts are 741–840 words. The capsule scripts are 553 (5.10) and 617 (6.6).
- **Diagrams:** all nine pass `render.py`. The agents and the main session looked at every PNG. Fixes the
  agents made:
  - Cylinder tags overlapped the text, so the cylinders were made taller.
  - Some zone titles spilled past the left edge.
  - The JSON indentation in `m05-sql-nosql` had collapsed.
  - A stray label in `m05-read-replicas`.
- **Links and preview:**
  - Link check outside Modules 7–8 (still being written): 210 relative links, 0 broken.
  - In the preview, every anchor resolves, the ten lab links work, and 26 images are embedded.
- **Labs**, as reported by the agents:
  - Lab 9: adding a fifth shard moves 79% of records with mod hashing and 19% with consistent hashing. With a
    range by source, the shard holding the big wiki gets 55% of the records.
  - Lab 10, defaults: 39% hit rate and 165 stale answers. Leaving the permission group out of the key leaks
    27 answers, and 19 still leak with invalidation on. An agent fixed a negative-hash bug that had undercounted
    stale and leaked answers.
  - Lab 8: placement, the worked answer, copy and reset all work. Tested in headless Chrome at 1200px and
    400px.
  - The main session parse-checked the scripts of labs 8–10 and found no prompt, confirm or alert dialogs.

## Open points
- **Lab 8:** dragging near the screen edge and dragging with a finger on a touch screen were not tested.
- **Labs 8 and 9:** tested in headless Chrome only, because the built-in browser had run out of tabs; old tabs
  have since been closed.
- **Lab links:** lab pages still say "a hosted link will be added here".

## Next
- TASK-05 (Modules 7 and 8) is in progress.
