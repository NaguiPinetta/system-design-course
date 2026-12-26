# REPORT-19 — 1.6: still holds covered after the re-recorded narration

## Result
`video/l1-6-dns`: 16 "nothing moves" holds → 0 in one rebuild; no "phrase not found"; `out/inspect/sheet.png`
checked. Commit 1f978b8.

## What changed
- No fixed-second lookups existed.
- `lib/marks.js` copied from l1-5; 10 shots (s01 s03 s05 s06 s09 s11 s13 s14 s15 s16) carry 16 `MARK.hl`
  tints, each on what the narration names, timed on a word inside its hold.
- `lib/narration-times.js`, `voice/`, `video.json` untouched.

## Left as is
- s14 "their DNS" tint may lose a sliver under the opaque docs.example.org chip; it still shows clearly.
- Report written by the main session (subagents cannot write report files).
