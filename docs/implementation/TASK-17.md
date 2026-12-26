# TASK-17 — 1.3 and 1.4: cover the still holds after the re-recorded narration

## Why
The narration of lessons 1.3 (HTTP) and 1.4 (TCP and UDP) was re-recorded in the new voice, so the word times
moved and the scenes now finish their drawing before the voice does. The inspector (`inspect.log`, ffmpeg
freezedetect n=0.002 d=2) reports 18 "nothing moves" holds in `video/l1-3-http` and 28 in
`video/l1-4-tcp-and-udp`. The 1.3 listen check also shows 94.6% word match (35 differences); the owner wants to
know whether any are real mis-spoken words.

## Change
- Check the shots for fixed-second lookups (`w.start >= sec`-style helpers) and replace them with phrase anchors
  (as in l0-1 shot 11's `idx()`). (None expected; scenes already use `A(word)`.)
- Add `lib/marks.js` to both projects (copied from `video/l0-2-how-to-approach-a-design/lib/marks.js`) and, in each
  affected shot, load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and add one `MARK.hl` per
  hold on the thing the narration names at that moment, timed with `A(word)` on a word spoken inside the hold.
  area × opacity ≥ 50 000 px. No fixed seconds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1` in each project, then `grep -c "nothing moves" inspect.log`
  is 0 (one for a planned final title is fine).
- Look at `out/inspect/sheet.png`.
- Report the 1.3 word-match verdict: real mis-speaks (with take id) versus digits/homophones/ASR noise.
