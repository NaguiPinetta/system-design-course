# TASK-43 — Video batch: Module 10 (10.1–10.9) — Messaging and data patterns

**Owner decision (2026-12-12):** "yes, start modules 9 to 13".

## Scope
- 9 videos: 10.1–10.9, same kit, voice (`VOICE=ref`), style, gate and upload as TASK-34/TASK-39.
- Scaffold with `video/kit/bin/new.py` from the lesson page's "Video script", then `video/kit/bin/sync.sh`.
- One agent per lesson draws the scenes (`video/kit/AGENT-BRIEF.md`), edit only; the shared build queue
  (`conveyor.py`, owner budget: at most 3 builds, no new build above load 65, 3 recordings at once) builds.
- Every take re-checked with whisper-large-v3-turbo; real slips re-recorded; 0 holds; tracker rows
  L10-1 … L10-9, status "Ready for review"; one local commit per lesson, nothing pushed.

## Stop and leave a note when
- a line still fails after the retakes (the script is never reworded without the owner);
- a script needs a pipeline fact the course does not give;
- disk space runs low (each built lesson keeps a render cache; clearing caches waits for the owner).
