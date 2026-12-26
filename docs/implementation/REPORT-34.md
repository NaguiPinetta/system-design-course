# REPORT-34 — Video batch 2: Module 4 (4.1–4.7)

## Result
All 7 videos are on the tracker as "Ready for review" and committed locally (nothing pushed).

| Lesson | Length | Word match | Holds fixed | Voice notes |
|---|---|---|---|---|
| 4.1 | 4:57 | 98.2% | 14 | no real slips |
| 4.2 | 5:17 | 98.9% | 14 | no real slips |
| 4.3 | 5:15 | 98.8% | 9 | "End encryption" heard as "and encryption" by both models; a retake gave the same; flagged at 3:29 |
| 4.4 | 5:26 | 96.7% | 2 | "least" heard as "lease" (coarticulation); flagged |
| 4.5 | 5:32 | 97.2% | 11 | no real slips |
| 4.6 | 5:21 | 99.4% | 7 | no real slips |
| 4.7 | 4:25 | 97.1% | 10 | no real slips |

## Mistakes and fixes
- Agents for 4.x had to copy the kit lib files by hand (fixed for later modules by running `sync.sh` first).
- 4.5's narration waited an hour on a lock left by a job that died overnight (see REPORT-38).
- Builds were overloaded once (about 16 heavy jobs, load 140 on 28 cores): every agent started its own build.
  Since then a single queue (`conveyor.py`, owner budget: 3 builds, load cap 65, 3 narrations, 1 check) runs
  all builds; agents only edit scenes.
