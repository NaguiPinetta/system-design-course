# REPORT-46 — Video batch: Module 13 (13.1–13.3) — Capstone

All 3 lessons are built and checked. 0 are on the tracker as "Ready for review"; 3 await upload (see below).

| Lesson | Tracker | Commit | Notes |
|---|---|---|---|
| 13.1 | pending | ee9f491 | 1 hold fixed |
| 13.2 | pending | b19ce97 |  |
| 13.3 | pending | 4736353 | HR line re-recorded (TASK-49); s08-02 keeps 'to' for 'through' — every retake garbled the opening 'Or', a rewording awaits the owner; 1 hold fixed |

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
