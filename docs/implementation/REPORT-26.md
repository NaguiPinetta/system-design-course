# REPORT-26 — 3.1: still holds covered after re-voicing

## Result
- `video/l3-1-availability-vs-consistency`, 5:40, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 23 → 0 (commit 5c9cfc4). Light tint marks (`lib/marks.js`) in 13 shots (s02, s03, s07, s08, s09,
  s10, s13, s14, s15, s17, s18, s20, s21), each timed with `A(word)` on a word spoken inside the hold. Phrase
  check: 0 warnings. No fixed-second lookups were found.
- The s13 "copy is behind" tint is the strongest in the lesson; it sits on the copy the narration names.

## Listen check
- Word match 99.0 % (7 differences): "behavior", "2", "5", "they're" and three checker slips ("data",
  "doc delay", "it all"). The takes for those lines (s07-01, s15-02, s21-03) are heard word for word on their own.
- 10 speed flags at 15.8–18.9 letters/s, all short sentences; not re-recorded.

## Checks
- `grep -c "nothing moves" inspect.log` = 0; contact sheet looked at.
- Review copy uploaded to the tracker (row L3-1).
