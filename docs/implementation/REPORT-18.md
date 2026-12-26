# REPORT-18 — 1.5: still holds covered after the re-recorded narration

## Result
`video/l1-5-rest-rpc-grpc-and-graphql`: 16 "nothing moves" holds → 0 (two rebuilds, both exit 0;
`out/inspect/sheet.png` checked). Commit f522a5f.

## What changed
- No fixed-second lookups existed (every shot already used `A(word)`).
- `lib/marks.js` copied from l1-4; 10 shots (s01 s02 s07 s08 s09 s10 s11 s12 s13 s14) load it and carry
  16 `MARK.hl` tints, each on what the narration names, timed on a word inside its hold.
- s08: `WB.fill` draws under the whole scene, so the design note's opaque background hid the tint; the mark
  now sits just above the note's background, under its text.
- `lib/narration-times.js`, `voice/`, `video.json` untouched.

## Left as is
- Inspector notes "first frame is nearly empty" and the generic "something new every 2–4 s" per shot.
- Two fast subtitle lines: s02 at 33.8 s (16.7 letters/s), s12 at 296.7 s (15.7 letters/s).
- Report written by the main session (subagents cannot write report files).
