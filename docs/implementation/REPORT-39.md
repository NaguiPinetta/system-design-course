# REPORT-39 — Video batch 6: Module 8 (8.1–8.6)

## Result
All 6 videos are on the tracker as "Ready for review" and committed locally (nothing pushed).

| Lesson | Length | Word match | Holds fixed | Voice notes |
|---|---|---|---|---|
| 8.1 | 5:53 | 98.4% | 16 | no real slips |
| 8.2 | 5:23 | 94.4% | 10 | no real slips (low match only from spoken numbers written as digits) |
| 8.3 | 5:36 | 97.2% | 11 | stray "at" before "The service's processors…" (s06) → re-recorded |
| 8.4 | 5:36 | 97.7% | 14 | no real slips |
| 8.5 | 5:31 | 97.1% | 15 | no real slips |
| 8.6 | 4:56 | 96.9% | 7 | no real slips |

Scenes were drawn against estimated word times before narration, so every lesson needed a hold-fix round
once the real voice landed (one agent per lesson, edit only; the shared build queue rebuilt).

## Mistakes and fixes
- The 8.3 folder name is cut short on disk ("…instantiati"); the first retake was started with the full name, failed
  harmlessly and logged a false "RETAKEN" line. Re-run with the real folder name.
- Disk fell to 5 GB free by the end; the cache delete needs the owner (it is blocked for the agent).
