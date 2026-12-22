# REPORT-33 — Re-check of 0.1–2.4 with the large Whisper model

## Result
- 1,081 takes of the 16 lessons transcribed with whisper-large-v3-turbo and compared with their script text.
- 188 differences; after removing digits, spelling (British/American) and homophones, a handful remained.
  Each was checked with `verify.py` (whisper-small, large unprimed, large primed with the script text). A slip
  counts as real only when both unprimed models hear the same wrong words.
- Real slips: 2, both trailing noise on otherwise right sentences.
  - 0.4 s07 line 5: an "Um" after the access-control sentence → re-recorded, now clean.
  - 1.2 s04 line 0: "Entire 2018" after "Every contract has four parts." → re-recorded, now clean.
- Both lessons rebuilt; the retakes shifted timings, so new holds appeared (0.4: 4, 1.2: 1) and were fixed with
  timed tints; both end at 0 holds. Tracker rows L0-4 (v3) and L1-2 (v2) carry the new review copies.

## Mistakes and fixes
- The first 0.4 rebuild failed with "No space left on device" (14:35); the owner cleared render caches and it was
  rebuilt. A later rebuild was cut short while all jobs were paused for CPU load; it was rebuilt again.
- 0.4 had no `.drawn` marker (it predates the marker), so the build queue skipped it until the marker was added.
