# TASK-34 — Video batch 2: Module 4 (4.1–4.7)

**Owner decision (2026-12-11):** "Keep building the rest" (after the 24 videos of TASK-14).

## Scope
- 7 videos: 4.1–4.7, same kit, voice (`VOICE=ref`), style and gate as TASK-14.
- Scaffold each with `video/kit/bin/new.py` from the lesson page's "Video script"; one agent per lesson draws
  the scenes (`video/kit/AGENT-BRIEF.md`); narration runs in the background; each lesson is built as soon as
  its narration ends.
- Every take re-checked with whisper-large-v3-turbo; real slips re-recorded.
- Holds fixed with timed tints; 0 holds per video.
- Each review copy uploaded to the tracker (new rows L4-1 … L4-7), status "Ready for review".
- One local commit per lesson; nothing pushed. Later modules follow in the same way, one TASK per module.

## Stop and leave a note when
- a line still fails after the retakes (the script is never reworded without the owner);
- a script needs a fact about the real pipeline that the course does not give;
- disk space or memory runs low.
