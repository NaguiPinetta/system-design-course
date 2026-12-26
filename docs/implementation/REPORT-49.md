# REPORT-49 — Voice says "EU", "US" and "HR" as letters

## Done
- `video/kit/bin/narrate.py`: `SAY` gains `(r"\bEU\b", "E U")`, `(r"\bUS\b", "U S")` and
  `(r"\bHR\b", "Aitch Are")`. Voice only; screen and subtitles keep the abbreviations. Case-sensitive, so
  the word "us" is unchanged. Only re-recorded takes use the new reading (a take is regenerated only when its
  text changes or it is listed in `RETAKE`), so earlier lessons are untouched.
- Lesson 12.7: re-recorded s15-00, s15-02, s15-04, s15-05 and s16-00. Rebuilt: 0 holds, word match 99.2%.
- Lesson 13.3: re-recorded s09-02 ("an HR system"). Rebuilt: 0 holds.

## Verified
Whisper small (unprimed) and large (primed), new takes:
- 12.7 s15-02: small "EU-1 and US-1. Each a full copy." (was "you won and us won").
- 12.7 s15-00, s15-04, s15-05, s16-00: "EU" / "US" heard word for word.
- 13.3 s09-02: small and large both hear "an HR system" (was "an OR system").

## Not done / found on the way
- 13.3 s08-02 "through" → "to" (a real slip): all 8 retake seeds garbled the opening "Or" ("Albert's eyes",
  "Hour", "Outer"), so the old take was restored. Fixing it needs a small rewording (owner decision).
- Short lines: on four-word takes the speed band can reject every clean take and keep one with an echo
  (11.6 s01-03 kept "…book group. Group."). Fixed for that take with a one-off wider band from a scratch copy
  of narrate.py; a lasting fix (skip the speed band for takes under ~2 s) is worth its own task.
- The conveyor rechecks each lesson only once, so after a retake its recheck log is stale; retakes were
  verified directly with both models instead.
