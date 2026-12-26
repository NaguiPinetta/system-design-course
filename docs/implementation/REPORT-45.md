# REPORT-45 — Video batch: Module 12 (12.1–12.8) — Reliability patterns

All 8 lessons are built and checked. 1 is on the tracker as "Ready for review"; 7 await upload (see below).

| Lesson | Tracker | Commit | Notes |
|---|---|---|---|
| 12.1 | pending | 54afb55 | s13-03 'from module eight' is said 'for' on all 8 seeds; a rewording awaits the owner |
| 12.2 | pending | 57fd0e2 | 12 holds fixed |
| 12.3 | pending | a472293 | 16 holds fixed |
| 12.4 | on tracker | c678be3 |  |
| 12.5 | pending | bdc4059 |  |
| 12.6 | pending | bedff62 | s19-00 re-recorded ('gods' → 'geodes'); 1 hold fixed |
| 12.7 | pending | 744cda2 | EU/US lines re-recorded (TASK-49) |
| 12.8 | pending | d23cff5 |  |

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
