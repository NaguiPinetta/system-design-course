# TASK-22 — 2.2: cover the still holds after the re-recorded narration

## Why
Lesson 2.2 (latency vs throughput) was re-voiced, so the word times moved and the scenes finish drawing before
the voice does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 18 "nothing moves" holds
in `video/l2-2-latency-vs-throughput`. The listen check reports 96.1 % word match (27 differences); check whether
any are real mis-speaks (report only, no re-recording).

## Change (same recipe as TASK-21 / 2f0334e)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l2-1-performance-vs-scalability/lib/marks.js`). In each affected shot
  (s02, s05, s06, s08, s09, s13, s14, s15, s16, s17, s18) load it, set `MARK.T = T`, call `MARK.marks(t)` after
  `WB.render(t)`, and add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word
  spoken inside the hold (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording, no `narrate.py`.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model.
