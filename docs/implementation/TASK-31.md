# TASK-31 — 3.6: cover the still holds after the re-recorded narration

## Why
Lesson 3.6 (availability in numbers) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 11 "nothing moves" holds in
`video/l3-6-availability-in-numbers`. The listen check reports 88.4 % word match (45 differences), almost all digits for spoken numbers. whisper-large-v3-turbo on every take hears every number correctly ("reached" for "reach" in s14-04 keeps the meaning). No real mis-speaks; check whether any are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-30 / 68ae814)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l3-5-replication/lib/marks.js`). In each affected shot
  (s02, s10, s12, s14, s16, s17, s21, s23, s26) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording, no `narrate.py`.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
