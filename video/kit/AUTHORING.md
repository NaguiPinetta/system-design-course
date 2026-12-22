# Authoring a lesson video with the kit (TASK-14)

The reference video is `video/l0-1-what-system-design-is/`. The owner approved its look ("excellent, i love
it"). Read three of its shots before drawing anything: `03-five-questions.html`, `06-small-systems.html` and
`11-coffee-shop.html`.

## What is fixed (do not change)
- `lib/narration.js` texts and scene keys. They are the lesson's video script word for word, one scene per
  paragraph, and the voice is generated from them. Only `lead` and `tail` may change (seconds of quiet
  before and after the scene's speech). `kit/bin/check_text.py` enforces this.
- The kit files in `lib/` (`mg.js`, `wb.js`, `wb.css`, `base.css`, `draw.js`). `sync.sh` overwrites them.
  If a drawing is missing from `draw.js`, draw it inside the shot, or add it to `kit/lib/draw.js` only when
  it is generic.
- Palette, font, subtitle style and the audio bed, set by `wb.css` and `video.json`.

## What you write
- One `shots/NN-sKK.html` per scene, replacing the stub.
- Optionally `video.json` transitions: `wipeleft` 0.6 s by default. Use `"cut"` when two scenes continue
  the same drawing (then the next scene redraws the end state of the previous one quickly, in its first
  0.5 s).

## Scene contract
- `A('phrase')` is the time the phrase starts in this scene. Draw each thing on the word that names it, or
  0.1–0.3 s before. `A('word', n)` searches from word index n, for repeated words.
- `T` is the scene's length. Everything is a function of `t` only.
- **Layout:**
  - content inside x 60–1860 and y 60–880; the subtitle band is below y 900;
  - text at least 34 px (labels 40–48, headings 56–96);
  - stroke widths 4–9.
- **Accent** (`var(--accent)`, orange) on at most 2 elements per scene; tint (`WB.fill`) for focus, kept light.
- **Pace:** something new appears or moves every 1–3 s while the voice talks. Never hold still more than
  2 s inside a scene. A planned hold is fine only on the last frame of the video.
- **When a scene is full:** clear or dim older parts (group them, fade the group's opacity) before adding
  more. Never pile new drawings over old ones.
- **Pictures over words:** draw the idea (person, box, arrow, document, database, cloud, clock, gauge,
  server, laptop from `DRAW`). Text on screen is a short label or heading, never the narration sentence
  (the subtitles already carry it).
- **Examples:** "made-up numbers" in the script stay labelled as examples on screen too ("example: 400 a day").
- **Numbers:** never put a number on screen that the script does not say, not even labelled as an example.
  Show "?" or a blank instead.

## Mistakes found in Lesson 0.1, avoid them
- A ring or underline placed by guess. Measure where the text actually is (render a still, crop it) and
  centre the shape on the words.
- Icons made of loose circles (clouds as ring clusters). Use `DRAW.cloud`.
- Grey filled boxes. Fills are `var(--tint)` at 0.25–0.6 opacity, or none.
- New items placed over a drawing that grows or scales later. Check the item's final position at the end
  of every motion.
- Shapes that only make sense with the label (a "slack" bowl). The drawing must read without its label.

## Commands (from the project folder)
- `../kit/bin/sync.sh .` copies the kit files in.
- `node ~/.claude/skills/motion-graphics/scripts/render.mjs shots/NN-sKK.html --still 1,3.5,6 --still-dir stills/<new-name>`
  renders still frames. Always use a new folder name; never delete stills. Then look at them with Read.
- `../kit/bin/make.sh . [--no-voice]` runs everything: the text check, narration (queued, one at a time),
  build, inspect, listen, watch.

## Gate (a video is done only when all pass)
1. `check_text.py`: word for word.
2. `listen.py`:
   - every script word heard; explain each difference (homophones, numbers written as digits);
   - no sentence above 15.5 letters/s;
   - no silence over 1.6 s inside a scene.
3. `watch.py`:
   - look at every sheet in `out/watch/`;
   - wherever something looks off, extract that frame at full size
     (`ffmpeg -ss T -i out/final.mp4 -frames:v 1 -vf scale=960:-1 out/full/x.png`) and look at it;
   - fix tiny text, stray marks, overlaps, clipping, drawings appearing on the wrong word, and holds.
4. At least two fix passes. Write down what changed in each.
- `check_phrases.py` warns when `A('word')` matches the first of several occurrences; pass a start index.
