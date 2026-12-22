# REPORT-10 — First video: pilot of Lesson 0.1

## What was made
- Project `video/l0-1-what-system-design-is/` (motion-graphics skill, local Chromium + ffmpeg, no network).
- Three shots, whiteboard style in the course palette, hand-drawn wobble from a seeded generator:
  1. `01-library.html` — shelves, catalogue, librarians, returns desk and rules appear; the parts dim
     ("none of these parts is very clever on its own"), a frame closes around them, "= a system".
  2. `02-search-box.html` — a question is typed; documents → index → search → answer; tags for "what the
     parts are", "who does what", "how they talk", "when it breaks or gets busy"; a crack and a queue;
     "design" happens before "build".
  3. `03-five-questions.html` — the five questions tick in one by one; the last, "What do we give up?",
     in accent.
- Shared helpers: `lib/wb.js` (strokes, fills, text reveals), `lib/wb.css`, `lib/narration.js`
  (narration text and estimated word times that drive every reveal).
- `make_srt.mjs` writes `voice-draft.srt` (30 cues, one per sentence, long ones split) from the narration and
  `out/timeline.json`; `video.json` burns it in as draft subtitles.
- `SPEC.md`, `.gitignore` (`out/`).

## Output (not in git)
- `out/final.mp4`: 1920x1080, 30 fps, about 78.9 s, 2.2 MB, no audio track.
- `out/draft.mp4`: half size, same timing.

## Review
Two-plus passes with `inspect.mjs`, every sheet, cut strip and first frame looked at. Fixed: a label touching
the library border, a long arrow, stick figures too large; the crack drawn over the word "index"; queue dots
outside the gap; tags misaligned; chip spacing; an ellipse over a checkbox; the "= a system" hold cut short by
the wipe (tail 1.6 → 2.6 s); an empty first frame (heading now starts before t = 0).

## Flags still open
- First frame nearly empty (0.5% differs): the heading is only partly drawn at frame 0. Matters only as a
  thumbnail; a poster frame can be chosen when uploading.
- No audio: expected. The narration is the owner's voice, to be recorded.
- Shots of 23–30 s: inside each, something new appears every 1–3 s, paced by the narration.

## Not checked
- Nobody has watched it in real time or with a voice. Word times are estimates
  (0.26 s + 0.034 s per letter, plus pauses at punctuation); once a real recording exists, the times in
  `lib/narration.js` should be replaced with the recording's.
- Only this machine's handwriting font stack ("Noteworthy", "Chalkboard SE", "Marker Felt") was used; another
  machine may render a different font.

## Deviation from the proposal
The proposal mentioned a local text-to-speech draft voice. The motion-graphics skill allows no voice models,
so there is no draft voice; draft subtitles from the script were used instead.
