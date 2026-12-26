# REPORT-20 — 1.7: still holds covered after the re-recorded narration

## Result
`video/l1-7-designing-with-ai-mapping-who-calls-whom`: 11 "nothing moves" holds → 0 in one rebuild;
`out/inspect/sheet.png` and one frame per mark checked. Commit 755a3af.

## What changed
- No fixed-second lookups existed.
- `lib/marks.js` copied from l1-6; 7 shots (s02–s08) carry 11 `MARK.hl` tints, each on what the narration
  names, timed on a word inside its hold.
- `lib/narration-times.js`, `voice/`, `video.json` untouched.

## Left as is
- s03 tint sits slightly left of the "API style" chip (small marks are enlarged to the 50,000 px minimum).
- The 9 listen differences are digits for spoken numbers only.
- Report written by the main session (subagents cannot write report files).
