# REPORT-31 — 3.6: still holds covered after re-voicing

## Result
- `video/l3-6-availability-in-numbers`, 5:46, re-voiced in the 0.1 voice (`VOICE=ref`).
- Still holds: 11 → 0 (commit e4f4855). One light tint per hold in 9 shots (s02, s10, s12, s14, s16, s17, s21,
  s23, s26), timed with `A(word)`. Phrase check: 19 old first-match warnings → 0 (explicit start index 0).
- No fixed-second lookups were found.

## Listen check
- Word match 88.4 % (45 differences), almost all digits for spoken numbers.
- Because the lesson is about numbers, every take was re-transcribed with whisper-large-v3-turbo: every number
  is heard correctly. "reached" for "reach" (s14-04) keeps the meaning. No real mis-speaks; nothing re-recorded.
- 17 speed flags, most of them on short number lines that the checker scores high.

## Checks
- `grep -c "nothing moves" inspect.log` = 0; hold frames looked at.
- Review copy uploaded to the tracker (row L3-6).
