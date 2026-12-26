# REPORT-62: Lesson videos served by the Pages site

26 Dec 2026, as planned in TASK-62.

## First step: Lesson 0.1
22.9 MB to 9.7 MB, still 1080p. The live file is served as `video/mp4` with byte ranges. It played in Chrome on the owner's phone, so the
way GitHub serves release files was the cause.

## Second step: the other 93
- All 94 together: 1.89 GB to 796 MB.
- Each copy was checked against its original: same length (within 0.15 s), picture similarity (SSIM, 15 s from the middle) at least 0.997,
  loudness 0.3 to 0.4 LU lower.
- The original files in the release are unchanged. No video is in git.
- Tests: 241 pass. Publish guard and gitleaks: nothing found.

## Limits to know
GitHub Pages: 1 GB per site, and a soft limit of 100 GB of traffic a month, about 11,000 full plays.
