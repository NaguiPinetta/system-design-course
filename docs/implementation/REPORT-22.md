# REPORT-22 — 2.2: still holds covered after the re-recorded narration

## Result
`video/l2-2-latency-vs-throughput`: 18 "nothing moves" holds → 0 in one rebuild; `out/inspect/sheet.png`
checked. Commit 63ef183.

## What changed
- No fixed-second lookups existed.
- `lib/marks.js` copied from l2-1; 11 shots (s02 s05 s06 s08 s09 s13 s14 s15 s16 s17 s18) carry 18 `MARK.hl`
  tints, each on what the narration names, timed on a word inside its hold (all 18 anchors checked).
- `lib/narration-times.js`, `voice/`, `video.json` untouched.

## Listen check (96.1 %, 27 differences)
- 19 digits for spoken numbers, 2 spelling ("centre"/"center").
- 6 doubtful ones re-transcribed from 7 s clips: 5 heard correctly.
- 161.5 s "at peak" heard as "a peak" in the final mix. The take in the video (`voice/takes-ref/s10-02`)
  transcribes as "at peak" on its own (match 1.0): a soft "t", not a wrong word. (The subagent first checked
  the old cloned-voice take in `voice/takes/`; the main session re-checked the right one.)
- Verdict: no real mis-spoken words.

## Left as is
- General inspector notes (first frame, long shots, no sound at cuts), as in l2-1.
- Report written by the main session (subagents cannot write report files).
