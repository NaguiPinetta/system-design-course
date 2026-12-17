# REPORT-27 — 3.2: still holds covered, one slip re-recorded

## Result
- `video/l3-2-the-cap-theorem`, 5:52, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 16 → 0 (commit 4873d09), one light tint per hold in 12 shots, timed with `A(word)`. Phrase check:
  26 old first-match warnings → 0 (explicit start index 0, same timing).
- Real slip: take s02-01 dropped the "A" in "Replica A now has the new version." Re-recorded with
  `RETAKE="s02#1"` after the batch. whisper-large-v3-turbo hears "Replica A now has the new version" in the
  finished video (alone, the take blurs "A now"; three of eight seeds had the same trouble).
- Rebuilt after the retake: 0 holds.

## Listen check
- Word match 96.7 % (20 differences): letters ("cp", "ap", "pee"), digits, "pass elk" for PACELC, "labeled",
  checker slips ("catch up", "rather" heard fine in their takes).

## Checks
- `grep -c "nothing moves" inspect.log` = 0; review copy uploaded to the tracker (row L3-2).
