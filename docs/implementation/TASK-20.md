# TASK-20 — 1.7: cover the still holds after the re-recorded narration

## Why
Lesson 1.7 (designing with AI: mapping who calls whom) was re-voiced, so the word times moved and the scenes
finish drawing before the voice does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 11
"nothing moves" holds in `video/l1-7-designing-with-ai-mapping-who-calls-whom`.

## Change (same recipe as TASK-19 / 1f978b8)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l1-6-dns/lib/marks.js`). In each affected shot (s02, s03, s04, s05,
  s06, s07, s08) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and add one `MARK.hl` per
  hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
