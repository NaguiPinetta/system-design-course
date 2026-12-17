# TASK-49 — Voice says "EU" as "you", "US" as "us" and "HR" as "or"

## Problem
The recheck of lesson 12.7 heard "you won and us won" for "EU one and US one", and "the U" for "the EU"
(s15-00, s15-02, s15-05, s16-00). The unprimed small and large models agree, so it is a real
mispronunciation: the voice reads the abbreviations as words.

## Change
- `video/kit/bin/narrate.py`: add `(r"\bEU\b", "E U")` and `(r"\bUS\b", "U S")` to `SAY` (voice only;
  screen and subtitles keep "EU" and "US"). Case-sensitive, so the word "us" is untouched.
- Same for `(r"\bHR\b", "Aitch Are")`: lesson 13.3 s09-02 "an HR system" is heard as "an OR system" by both models.
- Re-record the 12.7 takes that contain EU or US (s15-00, s15-02, s15-04, s15-05, s16-00) with `RETAKE`
  (old takes kept in the scratchpad), verify each with whisper small + large, rebuild 12.7. Re-record 13.3 s09-02 (HR) and s08-02 (a real "through" → "to" slip found in the same check), rebuild 13.3.

## Done when
Each take is heard with "EU"/"E U" and "US"/"U S" by the unprimed small model; 12.7 rebuilds with 0 holds.
