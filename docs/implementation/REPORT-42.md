# REPORT-42 — Video batch: Module 9 (9.1–9.6) — Monitoring

All 6 lessons are built and checked. 4 are on the tracker as "Ready for review"; 2 await upload (see below).

| Lesson | Tracker | Commit | Notes |
|---|---|---|---|
| 9.1 | on tracker | 0b513eb |  |
| 9.2 | pending | db3f244 | first build had no listening check; rebuilt, 8 holds fixed |
| 9.3 | on tracker | 6a947ed | s16 line reworded with the owner's OK (REPORT-47) |
| 9.4 | on tracker | a49661b |  |
| 9.5 | pending | e50d7bc | s19-05 re-recorded ('queue links' → 'queue length') |
| 9.6 | on tracker | 6a31e23 | s14 re-recorded (lost 'Is') |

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
