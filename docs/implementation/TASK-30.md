# TASK-30 — 3.5: cover the still holds after the re-recorded narration

## Why
Lesson 3.5 (replication) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 20 "nothing moves" holds in
`video/l3-5-replication`. The listen check reports 98.1 % word match (13 differences), mostly "rights" for "writes" and digits. whisper-large-v3-turbo also hears "Dot delay" for "That delay" in s14-00, so that take is re-recorded (RETAKE="s14#0") after the batch frees the GPU, then the s14 holds are re-checked; check whether any others are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-29 / 22f3eb9)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l3-4-failover/lib/marks.js`). In each affected shot
  (s02, s03, s04, s05, s06, s07, s08, s09, s11, s12, s14, s16, s22) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording by the hold fix itself.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
