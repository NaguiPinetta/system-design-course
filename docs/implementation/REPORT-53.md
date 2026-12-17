# REPORT-53 · Lesson videos on the live site

## Done
- Release `videos-v1` on NaguiPinetta/system-design-course holds the 94 final videos, unchanged
  (1.89 GB, `l<module>-<lesson>.mp4`). Nothing was added to git history.
- The Pages build sets `MEDIA_URL`, so the online video cards play from the release. Local runs still use
  the files on disk.
- Fixed a regression from TASK-52: removing the key cards' source field also removed the video card's
  address, so since TASK-52 lessons had no video card at all, locally as well. The field is now `srcMd`.
- Lock-matrix row 26 is widened to allow this one release (owner, 2026-12-14).

## Checks
- `npm test`: 241 of 241 pass.
- A clean-clone build with `MEDIA_URL` puts the release address on the 12.1 video card. The local build
  has `@/media/l12-1.mp4`.
- Release file: a 302 redirect to a 200 with `accept-ranges: bytes`, served as
  `application/octet-stream`. In the built-in browser (Chromium) on the live site:
  - lesson 0.1 loaded at 1920 px, 368.9 s;
  - jumping to 300 s took 0.4 s;
  - it played.
- Live site after deploy: see below.

## Not checked
- Safari and iOS playback of `application/octet-stream`. If it fails there, fall back to plan B (smaller
  encodes on Pages itself, served as `video/mp4`).
