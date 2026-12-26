# TASK-62: Lesson 0.1 video served by the Pages site (phone test)

**Owner request (2026-12-26):** "yes, shrink one and put it on GitHub Pages"

## Why
The videos did not play in Chrome on a phone. GitHub serves release files as `application/octet-stream` with
`content-disposition: attachment`; the Pages site serves `.mp4` as `video/mp4`. A Pages site may hold 1 GB, so the videos have to
be smaller (1.89 GB today).

## Scope
1. A smaller copy of the Lesson 0.1 video: 1080p, H.264 CRF 29, mono AAC 64 kbps. Attached to the `videos-v1` release as
   `pages-l0-1.mp4`. The 94 original files are not touched, and no video goes into git.
2. `app/media-pages.json` lists the lessons whose video the site serves itself, with the SHA-256 of each file.
3. The Pages workflow downloads those files, checks the SHA-256 and puts them in the site's `media/` folder.
4. `sync.mjs` points those lessons to the site; all other lessons keep playing from the release.

## Out of scope
The other 93 videos: only after the owner has seen this one play on a phone.
