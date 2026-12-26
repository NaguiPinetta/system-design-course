# TASK-18 — 1.5: cover the still holds after the re-recorded narration

## Why
Lesson 1.5 (REST, RPC, gRPC and GraphQL) was re-voiced, so the word times moved and the scenes finish drawing
before the voice does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 16 "nothing moves"
holds in `video/l1-5-rest-rpc-grpc-and-graphql`.

## Change (same recipe as TASK-17 / a5b448f)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l1-4-tcp-and-udp/lib/marks.js`). In each affected shot (s01, s02, s07–s14)
  load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and add one `MARK.hl` per hold on the thing
  the narration names, timed with `A(word)` on a word spoken inside the hold (area × opacity ≥ 50 000 px).
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
