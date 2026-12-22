# TASK-33 — Re-check the narration of 0.1–2.4 with the large Whisper model

**Owner decision (2026-12-11):** "yes, re-check 0.1–2.4."

## Why
Lessons 0.1–2.4 were checked only with whisper-small (`listen.py`), which missed real slips in later lessons
("teen" for "team", "a guest" for "a guess"). From 2.5 on, takes were re-checked with whisper-large-v3-turbo.

## Change
- Transcribe every narration take used (`voice/takes-ref/sNN-ii.wav`) of the 16 lessons 0.1–2.4 with
  whisper-large-v3-turbo ({voice-tool} venv, read only) and compare with the take's script text.
- Listen-check by hand each difference; re-record only real mis-speaks (`RETAKE="sNN#i"`), never digits,
  spelling or homophones the large model writes differently.
- Rebuild each lesson with a retake (`make.sh . --no-voice`), fix any new "nothing moves" hold with timed
  tints (`lib/marks.js`), and upload the new review copy to the tracker row.
- The script text is never reworded.

## Check
- Each rebuilt lesson: 0 holds, the retaken sentence heard right by the large model in the finished video.
- One line per lesson in REPORT-33: takes checked, differences, real slips, what was re-recorded.
