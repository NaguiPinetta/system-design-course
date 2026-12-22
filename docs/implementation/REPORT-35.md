# REPORT-35 — Video batch 3: Module 5 (5.1–5.10)

## Result
All 10 videos are on the tracker as "Ready for review" and committed locally (nothing pushed).

| Lesson | Length | Word match | Holds fixed | Voice notes |
|---|---|---|---|---|
| 5.1 | — | — | yes | no real slips |
| 5.2 | — | — | yes | "Now" came out as "At" (s07) → re-recorded |
| 5.3 | 5:13 | 97.8% | 11 | "A to M" came out as "A, A, M" (s03) → re-recorded |
| 5.4 | — | — | yes | no real slips |
| 5.5 | — | — | yes | "Ticket… coat" → "ticket" fixed by a retake; "coat" still heard as "code" (0:21), flagged |
| 5.6 | — | — | yes | no real slips |
| 5.7 | 5:10 | 95.8% | 14 | "the rule from module zero" came out as "for module zero" (s12) → re-recorded |
| 5.8 | 5:08 | 95.5% | 16 | "signing, signed and sign" repeated "signed" in 16 seeds; reworded with the owner's OK (TASK-40) |
| 5.9 | 5:31 | 98.0% | 10 | "Cleaned text" (s14) → re-recorded; s22 "cleaned text" still sounds like "clean", flagged |
| 5.10 | 4:02 | 98.6% | 5 | "hot keys" came out as "heart keys" (s15) → re-recorded |

(— : see the tracker row; those lessons were finished before this report and their numbers live there.)

## Mistakes and fixes
- 5.3 was first built with its old voice: the build assembled voice.wav before the retake finished. The build
  queue now skips a lesson while a retake for it is running.
- 5.5 and 5.6 builds hit Chrome start timeouts when every job was paused for CPU load; retried by the queue.
- 5.10's large-model check was skipped by the build queue: its check log was named by the first four characters
  ("l5-1"), the same as 5.1's. Run by hand under `recheck-l5-10.log`.
- A 5.10 build failed once because the browser took over 20 s to start under load; the queue retried it.
