# TASK-26 — 3.1: cover the still holds after the re-recorded narration

## Why
Lesson 3.1 (availability vs consistency) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 23 "nothing moves" holds in
`video/l3-1-availability-vs-consistency`. The listen check reports 99.0 % word match (7 differences); the flagged lines ("data", "that delay", "at all") were re-transcribed and their takes are heard word for word, so all are checker slips or digits; check whether any are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-25 / d79efe4)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l2-5-designing-with-ai-estimates-you-can-chec/lib/marks.js`). In each affected shot
  (s02, s03, s07, s08, s09, s10, s13, s14, s15, s17, s18, s20, s21) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording, no `narrate.py`.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
