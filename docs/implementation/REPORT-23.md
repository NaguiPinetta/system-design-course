# REPORT-23 — 2.3: still holds covered, listen check

## Result
`video/l2-3-back-of-the-envelope-estimates`: 9 "nothing moves" holds → 0 in one rebuild;
`out/inspect/sheet.png` checked. Commit 4323dd0.

## What changed
- No fixed-second lookups existed.
- `lib/marks.js` copied from l2-2; 7 shots (s03 s05 s13 s14 s15 s16 s17) carry 9 `MARK.hl` tints, each on
  what the narration names, timed on a word inside its hold.
- `lib/narration-times.js`, `voice/`, `video.json` untouched.

## Listen check (89.1 %, 52 differences)
- 49 are numbers written as digits ("a hundred thousand" → "100 000", etc.).
- 3 are words Whisper inserted in the full-video pass (52.6 s, 76.7 s, 204.5 s); 7 s clips and the takes
  used (`voice/takes-ref/`) are clean.
- Take s05-01's stored transcript says "8,400"; with 1 s of lead silence it transcribes "86,400", as does
  the video clip: Whisper clipped the start of the take.
- Verdict: no real mis-spoken words.

## Left as is
- Report written by the main session (subagents cannot write report files).
