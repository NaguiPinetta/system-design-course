# REPORT-50 · Second tracker page for the last 17 videos

## Done
- `docs/tracker/part2.html`: copy of the tracker with only the 17 pending lessons, Videos tab only, and a link
  back to the first tracker.
- Published as a private Artifact: https://claude.ai/artifact/77hBEo9CyxzWUbgpbwp8Xv (capabilities assets, db, user).
- Uploaded all 17 review copies (8.7–13.8 MB each, about 207 MB in total).
- Set 17 rows in `videos` (status "Ready for review", assetId, checks text). Two rows record a known slip:
  - 12.1: 'for' instead of 'from' in 'the warning sign from module eight'.
  - 13.3: 'to' for 'through' in 'Or the question path'.
  Both rewordings still need the owner's OK.
- Nothing was deleted from the first tracker; its 12 unused assets remain.

## Not done
- The first tracker does not link to part 2 (left unchanged on purpose).
- REPORT-42 to REPORT-46 still say "pending"; this report supersedes them for the upload status.

## Addendum: course reader
- `docs/tracker/reader.html` published as https://claude.ai/artifact/MncvTSNHxQ7pL9x5kF5HTP with 221 files:
  every course Markdown page, 59 diagrams (served under `c/gitbook/`, since dot-folders are not published) and
  the 16 lab pages. The contents column comes from `course/SUMMARY.md`. Lesson links stay inside the reader.
  Lab pages get an "Open the interactive lab" button, and every page has Previous and Next.
- Both trackers: lesson titles link to the reader, and the first tracker's Content tab has a Read button.
  The first tracker's intro links to the reader and to part 2. Part 2 stays videos-only.
- Checked locally: lesson 12.1 renders with its diagram (1920 px wide), cross-lesson links resolve, and Lab 15
  shows its lab button and the right Previous and Next. The published trackers were not opened in a browser,
  because the in-app browser is not signed in.
- Republishing the reader is manual: copy the course files into a staging folder at `c/...` and `labs/...`
  and publish with that folder as root.
