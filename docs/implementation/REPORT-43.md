# REPORT-43 — Video batch: Module 10 (10.1–10.9) — Messaging and data patterns

All 9 lessons are built and checked. 7 are on the tracker as "Ready for review"; 2 await upload (see below).

| Lesson | Tracker | Commit | Notes |
|---|---|---|---|
| 10.1 | on tracker | ae99c3c |  |
| 10.2 | on tracker | 8a2dc6b |  |
| 10.3 | pending | e5ea480 | rebuilt after a build without listening; 12 holds fixed |
| 10.4 | on tracker | 3890ef3 |  |
| 10.5 | pending | d8ad444 | rebuilt after a build without listening; 11 holds fixed |
| 10.6 | on tracker | bc77b76 |  |
| 10.7 | on tracker | 129b02c | voice now spells out CQRS (TASK-48) |
| 10.8 | on tracker | 9bed28c | 3 CQRS lines re-recorded |
| 10.9 | on tracker | 4e38eec | 3 CQRS lines re-recorded |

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
