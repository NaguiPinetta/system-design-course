# TASK-48 — Voice says "CQRS" as a word ("seekers")

## Problem
The large-model recheck of Modules 10 heard "seekers" / "secores" for every take containing "CQRS"
(10.7 s24-00; 10.8 s03-00, s10-00, s15-00; 10.9 s11-00, s11-04, s15-01). The unprimed small and large
models agree, so it is a real mispronunciation, not a transcription quirk.

## Change
- `video/kit/bin/narrate.py`: add `(r"\bCQRS\b", "See Queue Are Ess")` to `SAY` (voice only; screen and
  subtitles keep "CQRS"), then `kit/bin/sync.sh` into the lessons.
- Re-record the 7 takes above with `RETAKE` (old takes kept in the scratchpad), verify each with whisper
  small + large, rebuild 10.7, 10.8, 10.9.

## Done when
All 7 takes are heard as "CQRS" (or "C Q R S") by the unprimed small model; the three lessons rebuild with 0 holds.
