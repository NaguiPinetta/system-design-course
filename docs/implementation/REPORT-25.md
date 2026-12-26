# REPORT-25 — 2.5: still holds covered after re-voicing

## Result
- `video/l2-5-designing-with-ai-estimates-you-can-chec`, 4:31, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 14 → 0 (commit d79efe4). Light tint marks (`lib/marks.js`) in s02, s04 (5), s05, s08, s11, s18,
  s19 (2), s20 (2), each timed with `A(word)` on a word spoken inside the hold. The s04 "inputs" anchor uses its
  first occurrence. One s19 mark sits in a group created last so it shows above the opaque kit pages.
- No fixed-second lookups were found.

## Listen check
- Word match 97.2 % (12 differences): 11 are digits or spelling ("2 3", "x 500", "400 000", "labeled", ...).
- The 12th, an extra "example" at 25.7 s, is a checker slip: re-transcribing 21–29 s hears the script exactly.
- 3 speed flags at 15.9–16.8 letters/s (short sentences); not re-recorded.

## Checks
- `grep -c "nothing moves" inspect.log` = 0; contact sheet looked at, text stays readable.
- Review copy uploaded to the tracker (row L2-5).

## Note
- The lesson folders themselves are untracked in git; only the changed shots, `lib/marks.js` and the TASK are
  committed, as for the earlier lessons.
