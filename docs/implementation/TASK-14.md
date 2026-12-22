# TASK-14 — Video batch 1: Modules 0–3 (a quarter of the course's 98 videos)

**Owner decision (2026-12-08):** "propose a plan you can tackle without me. I'll watch all videos when done at
once and validate them." Batch size: "a quarter of the total".

## Scope
- 24 videos: 0.1–0.5, 1.1–1.7, 2.1–2.5, 3.1–3.7. Lesson 0.1 already exists (TASK-10 to TASK-13).
- First, a reusable kit taken from Lesson 0.1, so that a style fix the owner asks for later is made once and
  rebuilt everywhere:
  - `video/kit/`: the shared lib (mg, wb, narration loader), the shared drawings (person, document, box and
    arrow, gauge, scale, cloud, laptop, clock), narrate.py, listen.py, watch.py, place_voice and make_srt;
  - one command that runs narrate, build, listen and watch.
- Every video:
  - narration word for word from the "Video script" at the bottom of its lesson page, in the owner's cloned
    voice ({voice-tool}, read only);
  - whiteboard style, palette and subtitle band as in Lesson 0.1;
  - something new on screen every 1–3 s.

## Gate per video (before it counts as done)
- listen.py: every script word heard (each difference explained), no sentence above 15.5 letters/s, no
  silence over 1.6 s inside a scene.
- watch.py: every sheet looked at, plus full-size frames wherever something looks off. No text under 34 px,
  no stray marks, overlaps or clipping, no drawing on the wrong word.
- At least two fix passes. One REPORT section and one local commit per video.

## Stop and leave a note when
- a line still fails after the retakes (the script is never reworded without the owner);
- a script needs a fact about the real pipeline that the course does not give;
- disk space or memory runs low.

## Done when
- 24 MP4s pass the gate.
- One review page lists each video's length, check results and open doubts.
- Files are sent to the owner. Nothing is uploaded or pushed.
