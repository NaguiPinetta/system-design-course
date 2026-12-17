# TASK-25 — 2.5: cover the still holds after the re-recorded narration

## Why
Lesson 2.5 (designing with AI: estimates you can check) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 14 "nothing moves" holds in
`video/l2-5-designing-with-ai-estimates-you-can-chec`. The listen check reports 97.2 % word match (12 differences); all are digits or spelling except an extra "example" at 25.7 s, which a re-transcription shows is a checker slip; check whether any are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-24 / da1e522)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l2-3-back-of-the-envelope-estimates/lib/marks.js`). In each affected shot
  (s02, s04, s05, s08, s11, s18, s19, s20) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording, no `narrate.py`.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
