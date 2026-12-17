# TASK-53 · Lesson videos on the live site

## Why
Owner, 2026-12-14: "try as they are, if size is issue, we downsize". The 94 final videos (1.89 GB) go
online unchanged, so the GitHub Pages copy of the app has its video cards.

## Scope
- Upload the 94 `video/*/out/final.mp4` files, unchanged, to the public GitHub Release `videos-v1` as
  `l<module>-<lesson>.mp4`. They are not committed to git, because Pages refuses sites over 1 GB and git
  history keeps every file forever. Lock-matrix row 26 is widened to allow this.
- `app/media-online.json`: the list of lesson ids in that release.
- `scripts/sync.mjs`: when no local videos are found and `MEDIA_URL` is set, video cards point to
  `MEDIA_URL + l<id>.mp4`. Local runs keep using the local files.
- `content.js`: leave absolute video URLs as they are.
- Workflow: set `MEDIA_URL` to the release download address.
- Check playback on the live site. If release files do not play well in browsers, or size is a problem,
  fall back to the smaller encodes the owner approved as plan B (1080p, mono voice, about 0.8 GB).

## Not in scope
- Re-encoding (only if this fails), changing the originals.
