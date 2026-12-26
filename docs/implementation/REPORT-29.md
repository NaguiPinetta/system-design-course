# REPORT-29 — 3.4: still holds covered, three slips re-recorded

## Result
- `video/l3-4-failover`, 5:42, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 20 → 0 (commit 22f3eb9), one light tint per hold in 14 shots, drawn in a last group so they sit
  above opaque cards.
- Real slips found by whisper-large-v3-turbo on the takes: s07-02 "way too long" (script "Wait too long"),
  s26-00 "your teen" ("your team"), s26-02 "If he answers no" ("If the answer is no"). Re-recorded with
  `RETAKE="s07#2,s26#0,s26#2"`; the large model now hears all three word for word.
- Rebuilt after the retakes: 0 holds.

## Listen check
- Word match 98.7 % (9 differences): digits, spelling ("practiced", "tiebreaker"), "It started" for "It's
  started" (s12-01, same meaning; not re-recorded).

## Checks
- `grep -c "nothing moves" inspect.log` = 0; review copy uploaded to the tracker (row L3-4).
