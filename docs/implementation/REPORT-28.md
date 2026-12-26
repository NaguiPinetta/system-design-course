# REPORT-28 — 3.3: still holds covered after re-voicing

## Result
- `video/l3-3-weak-eventual-and-strong-consistency`, 5:42, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 18 → 0 (commit a5ff20b). One light tint mark per hold in 14 shots, timed with `A(word)` on a word
  spoken inside the hold. Phrase check: 40 old first-match warnings → 0 (explicit index 0, same timing).
- No fixed-second lookups were found.

## Listen check
- Word match 97.6 % (16 differences): digits, spelling ("rumor"), homophones ("rights", "cues", "true") and
  checker slips. "change" for "changed" (take s17-01) is heard correctly by whisper-large-v3-turbo.
  No real mis-speaks; nothing re-recorded.
- 2 speed flags at 15.5–15.8 letters/s.

## Checks
- `grep -c "nothing moves" inspect.log` = 0; contact sheet looked at.
- Review copy uploaded to the tracker (row L3-3).
