# TASK-32 — 3.7: cover the still holds after the re-recorded narration

## Why
Lesson 3.7 (designing with AI: recording a decision) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 8 "nothing moves" holds (before the retake below) in
`video/l3-7-designing-with-ai-recording-a-decision`. The listen check reports 97.5 % word match (13 differences), letters and digits. whisper-large-v3-turbo on every take finds one real slip: s04-03 "or a guest" (script "or a guess"), heard the same by both models. It is re-recorded (RETAKE="s04#3") and the video rebuilt before the hold fix; check whether any others are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-31 / e4f4855)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l3-6-availability-in-numbers/lib/marks.js`). In each affected shot
  (those the inspector lists after the rebuild) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording by the hold fix itself.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
