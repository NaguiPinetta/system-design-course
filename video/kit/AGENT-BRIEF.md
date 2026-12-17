# Brief for an agent drawing one lesson video (TASK-14)

You draw the whiteboard scenes for one lesson video of the system-design course. Scenes are HTML pages
rendered by headless Chromium and ffmpeg. The project folder is named in your task.

## Read first
1. `video/kit/AUTHORING.md`: the rules. Follow them exactly.
2. `video/kit/lib/draw.js` and `video/kit/lib/wb.js`: the helpers.
3. Three shots from the owner-approved video: `video/l0-1-what-system-design-is/shots/03-five-questions.html`,
   `06-small-systems.html` and `11-coffee-shop.html`.
4. Helpers other lessons already wrote, to copy into your own project-only `lib/scene.js` when useful:
   - `video/l0-3-reading-architecture-diagrams/lib/l03.js`: dashed line, arrow and rect; queue; browser
     window; padlock; magnifier; speech bubble; `fader` for SVG groups with their HTML labels.
   - `video/l0-4-meet-the-case-our-knowledge-pipeline/lib/strip.js`: the course's pipeline strip (sources →
     collect → clean → chunk → embed → index → retrieve → answer), icons, `phase` and `fade` helpers.
5. The project's `lib/narration.js` (scene texts: never edit texts or keys) and `video.json`.

## The job
- Replace every stub in `shots/` with a real scene that illustrates its narration, timed with `A('...')`.
- The voice is generated in the background by another process. Until `lib/narration-times.js` has real
  times, NARR uses estimated times. Phrase timing re-syncs on its own when the real times arrive.
- Do NOT run narrate.py, make.sh or sync.sh. Do not touch `video/kit/` or other projects. The kit files in
  `lib/` are already synced.

## Check it
- For every scene, render 3–4 stills spread across its length, each time into a NEW folder (never delete
  files), and look at them with Read:
  `node ~/.claude/skills/motion-graphics/scripts/render.mjs shots/NN-sKK.html --still 1,4,8 --still-dir stills/<new-name>`
  (pageErrors must be 0).
- Fix overlaps, text under 34 px, content below y 880, stray or half-drawn shapes at rest, rings and
  underlines not centred on their words, and any stretch of 2 s or more where nothing new appears.
- At least two fix passes per scene.
- Before finishing, run `python3 ../kit/bin/check_phrases.py` from the project folder. It lists `A('word')` calls
  that match the first of several occurrences; where that is not the moment meant, pass a start index,
  `A('word', n)` (n is the 0-based word index in the scene text to search from).
- Use a scratch folder inside the project (`stills/_work/`), not the shared scratchpad.
- Keep visual threads across scenes, so the lesson feels like one board and not a set of unrelated slides.
  Set a transition in `video.json` to `"cut"` where a scene continues the previous drawing (keep the 2-space
  indent).

## Rules
- English only.
- No deleting files. No network. No git commits.
- Never put a number on screen that the script does not say, not even labelled as an example. Use "?" or
  "#" instead. Write what is said: "a day", not "1 day"; no extra axis ticks like "10k" between the
  values spoken; no "+1".
- Scene starts are where holds hide: the first words of a scene ("Step three: a high-level design.") must
  already draw something within about 1 s. Same for the last 2 s before a scene ends.
- When a board fades, every HTML label fades with its strokes (no lone label left on screen).
- Invented product or service names must read as obviously generic.

## Reply
Keep it brief:
- one line per scene;
- the scenes you are unsure about;
- anything generic that `draw.js` is missing (do not edit kit files).
