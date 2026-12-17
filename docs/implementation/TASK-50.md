# TASK-50 · Second tracker page for the last 17 videos

## Why
The first tracker (https://claude.ai/artifact/XNm9ipHBNJxPgmAf8YVuBA) hit its 1 GB asset limit. 17 Module 9–13
videos are built and committed but not uploaded. The owner chose a second tracker page (2026-12-14) over
deleting old assets.

## Scope
- `docs/tracker/part2.html`: copy of `docs/tracker/index.html`, LESSONS limited to the 17 pending lessons,
  Videos tab only, a note linking back to the first tracker.
- Publish it as a new private Artifact with capabilities assets, db, user.
- Upload the 17 review copies, set `videos/L?-?` rows (status "Ready for review", checks text), commit.
- Nothing is deleted from the first tracker.

## Pending lessons
9.2, 9.5, 10.3, 10.5, 11.3, 11.4, 11.6, 12.1, 12.2, 12.3, 12.5, 12.6, 12.7, 12.8, 13.1, 13.2, 13.3

## Addendum (same day): course content in the tracker
The owner could not open lesson content from the tracker. Add a course reader Artifact (`docs/tracker/reader.html`)
that shows every page in `course/SUMMARY.md` with its diagrams and opens the 16 interactive labs, and link each
lesson title (and a Read button on the Content tab) in both trackers to its page in the reader.
