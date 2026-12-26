# TASK-39 — Video batch 6: Module 8 (8.1–8.6)

**Owner decision (2026-12-11):** "Keep building the rest"; "ok, get it going please" (2026-12-12).

## Scope
- 6 videos: 8.1–8.6, same kit, voice (`VOICE=ref`), style, gate and upload as TASK-34.
- Scaffold with `video/kit/bin/new.py`, then `video/kit/bin/sync.sh` so `lib/` has the kit files before the
  drawing agents start (in TASK-34 every agent had to copy them by hand).
- One agent per lesson draws the scenes while Modules 4–7 are narrated; narration starts after Module 7's.
- Every take re-checked with whisper-large-v3-turbo; real slips re-recorded; 0 holds; tracker rows L8-1 … L8-6.

## Stop and leave a note when
- a line still fails after the retakes; a script needs a pipeline fact the course does not give;
- disk space runs low (each built lesson keeps a ~3 GB render cache; clearing caches waits for the owner).
