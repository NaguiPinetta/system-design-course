# TASK-21 — 2.1: cover the still holds after the re-recorded narration

## Why
Lesson 2.1 (performance vs scalability) was re-voiced, so the word times moved and the scenes finish drawing
before the voice does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 11 "nothing
moves" holds in `video/l2-1-performance-vs-scalability`.

## Change (same recipe as TASK-20 / 755a3af)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l1-7-designing-with-ai-mapping-who-calls-whom/lib/marks.js`). In each
  affected shot (s05, s08, s13, s15, s16, s18, s19) load it, set `MARK.T = T`, call `MARK.marks(t)` after
  `WB.render(t)`, and add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a
  word spoken inside the hold (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
