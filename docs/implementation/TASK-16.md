# TASK-16 — 0.2: cover the still holds after the re-recorded narration

## Why
After TASK-15 re-voiced lesson 0.2, the word times moved and the inspector (`inspect.log`, ffmpeg
freezedetect n=0.002 d=2) reports 8 "nothing moves" holds: 2.5s@24.6, 2.4s@65.7, 2.1s@92.0, 2.4s@133.6,
2.4s@182.5, 2.0s@215.1, 2.0s@280.3, 2.0s@377.2 (final-video seconds).

## Change
- Add `video/l0-2-how-to-approach-a-design/lib/marks.js` (the `MARK.hl` tint mark used in l0-3/l0-5; lesson 0.2
  had none): a light tint wipes over the thing the voice names, holds ~1 s, fades; area × opacity ≥ 50 000 px.
- In the 8 affected shots (s03, s04, s05, s07, s09, s11, s15, s20) add one mark each, anchored with `A(word)` to a
  word spoken inside the hold, on the thing being talked about at that moment. No fixed seconds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`.

## Check
- `../kit/bin/make.sh . --no-voice`, then `grep "nothing moves" inspect.log` shows none (or only a planned final title).
- Look at `out/inspect/sheet*.png`.
