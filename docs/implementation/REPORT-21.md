# REPORT-21 — 2.1: still holds covered after the re-recorded narration

## Result
`video/l2-1-performance-vs-scalability`: 11 "nothing moves" holds → 0 in one rebuild;
`out/inspect/sheet.png` checked. Commit 2f0334e.

## What changed
- No fixed-second lookups existed.
- `lib/marks.js` copied from l1-7; 7 shots (s05 s08 s13 s15 s16 s18 s19) carry 11 `MARK.hl` tints, each on
  what the narration names, timed on a word inside its hold (word-index anchors like `A('any', 40)`).
- `lib/narration-times.js`, `voice/`, `video.json` untouched.

## Left as is
- General inspector notes (nearly empty first frame, long shots).
- Report written by the main session (subagents cannot write report files).
