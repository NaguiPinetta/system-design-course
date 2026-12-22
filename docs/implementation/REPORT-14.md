# REPORT-14 — Videos for modules 0–3 (24 lessons)

## Result
- 24 whiteboard videos, 0.1 to 3.7, made locally (HTML scenes → Chromium → ffmpeg) and narrated with the
  voice heard in 0.1 (Chatterbox clone, `VOICE=ref`, TASK-15).
- Each one is on the owner's tracker Artifact as a review copy (H.264 CRF 27), status "Ready for review",
  with its checks in the row (videos L0-1 … L3-7).
- Per-lesson details: REPORT-15 (voice), REPORT-16 to REPORT-32 (one per lesson batch).

## Checks run on every video
- `inspect`: freezedetect (no "nothing moves" holds of 2 s or more). Every video ends at 0 holds, fixed with
  light tint marks timed on spoken words (`lib/marks.js`, `MARK.hl`).
- `listen.py` (whisper-small): word match against the script, speed and silences.
- From 2.5 on, every flagged take, and for 3.6 and 3.7 every take, was re-transcribed with
  whisper-large-v3-turbo. Real slips found and re-recorded (`RETAKE`): 2.4 "twenty", stray "As";
  3.2 "Replica A"; 3.4 "Wait", "team", "the answer is"; 3.5 "That delay"; 3.7 "a guess".
- Nobody has watched the videos in real time; the owner's review is the check of record.

## Repo
- Branch `task-14-module0-3-videos`, all local, nothing pushed.
- Full scene source for all 24 lessons is committed (lib, shots, `video.json`, `voice.srt`, `SOURCE.md`);
  audio, renders and logs are ignored by each lesson's `.gitignore`.
- Left untracked, for the owner to decide: `video/builds.sum`, `video/stock_voice_sample.m4a`,
  `video/stock_voice_slower.m4a`, and five stray l0-2 shot files with spaces in their names that were
  committed by accident in af94734 (deletion waits for the owner's word).

## Mistakes
- Time-stretching slow takes (TASK-13) made a metallic "tin can" sound; removed in TASK-15 and every lesson was
  re-voiced.
- The first `ref` batch tried 6 seeds for every sentence: 7 videos in about 9 hours. The early stop at
  similarity 0.93 brought it to 20–40 minutes per video. This cost the owner many hours.
- Per-video uploads were missed at first because the batch only reported at the end; fixed with a watcher that
  wakes on each finished build.
- Agent slips: one scratch-file deletion and missing TASK files early on; agents cannot write REPORT files,
  so those were written in the main session.
- Some lessons called `draw.js` helpers that were missing; they were added per lesson.
- The small Whisper model missed some real slips (3.4's "teen", "he answers"); the large model check was added
  from 3.2 on, and earlier lessons were not re-checked with it.
