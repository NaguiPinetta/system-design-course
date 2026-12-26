# TASK-35 — Video batch 3: Module 5 (5.1–5.10)

**Owner decision (2026-12-11):** "Keep building the rest".

## Scope
- 10 videos: 5.1–5.10, same kit, voice (`VOICE=ref`), style, gate and upload as TASK-34.
- Scaffold with `video/kit/bin/new.py`, then `video/kit/bin/sync.sh` so `lib/` has the kit files before the
  drawing agents start (in TASK-34 every agent had to copy them by hand).
- One agent per lesson draws the scenes while Module 4 is narrated; narration starts after Module 4's.
- Every take re-checked with whisper-large-v3-turbo; real slips re-recorded; 0 holds; tracker rows L5-1 … L5-10.

## Stop and leave a note when
- a line still fails after the retakes; a script needs a pipeline fact the course does not give;
- disk space runs low (each built lesson keeps a ~3 GB render cache; clearing caches waits for the owner).
