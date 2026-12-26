# REPORT-44 — Video batch: Module 11 (11.1–11.8) — Design and implementation patterns

All 8 lessons are built and checked. 5 are on the tracker as "Ready for review"; 3 await upload (see below).

| Lesson | Tracker | Commit | Notes |
|---|---|---|---|
| 11.1 | on tracker | b7c3332 |  |
| 11.2 | on tracker | edb4f01 | small model hears a soft 'At' breath before 3 lines; large does not (flagged in the row) |
| 11.3 | pending | 93d3566 | 16 holds fixed |
| 11.4 | pending | 8ace15c | s01-04 re-recorded ('Seal bags' → 'Sealed bags') |
| 11.5 | on tracker | 3d2d716 |  |
| 11.6 | pending | 30ed386 | s01-03 re-recorded (stray repeated 'Group.'), see REPORT-49 on short lines |
| 11.7 | on tracker | b1cda09 | s23 best take drops 'Next' (flagged in the row) |
| 11.8 | on tracker | 094b9e0 |  |

## Common to every lesson
- Voice: the 0.1 voice (`VOICE=ref`), no time-stretching. Every take re-checked with whisper-large-v3-turbo;
  a slip counts as real only when the unprimed small and large models agree on a wrong word
  (number formatting and spelling variants filtered out). Real slips were re-recorded (8 fresh seeds each).
- Holds: 0 "nothing moves" stretches in every final build; fixed with short timed tints (`lib/marks.js`,
  area × opacity ≈ 65,000) by the lesson's drawing agent, then rebuilt by the shared build queue.
- On-screen numbers: each one is spoken in the narration (checked per lesson against `lib/narration.js`).
- Review copy: `out/review.mp4` (x264 CRF 27, AAC 128k). One local commit per lesson; nothing pushed.

## Tracker upload
The tracker's asset store reached its 1 GB limit on 2026-12-13 at 23:43. Lessons marked "pending" below are
built, checked and committed, with their review copy in `out/review.mp4`; they upload once the owner decides
how to free space (12 unreferenced old uploads, 163 MB, are the candidates; deleting them needs the owner's OK).
