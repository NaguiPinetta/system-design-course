# REPORT-30 — 3.5: still holds covered, one slip re-recorded

## Result
- `video/l3-5-replication`, 6:04, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 20 → 0 (commit 68ae814), one light tint per hold in 13 shots. Phrase check: 24 → 0.
- "That delay" sounded like "Dot delay" to both Whisper models (s14-00). Re-recorded with `RETAKE="s14#0"`;
  the large model now hears "That delay". The new timing left one hold at the start of s14; one more tint on
  the primary lane (`A('primary', 0)`) covers it.
- "writes stop" heard as "write stop" is the two s sounds running together; not re-recorded.

## Listen check
- Word match 98.0 % (13 differences): mostly "rights" for "writes" (sound-alike) and digits.

## Checks
- `grep -c "nothing moves" inspect.log` = 0; frame inside the old hold looked at; review copy uploaded to the
  tracker (row L3-5).
