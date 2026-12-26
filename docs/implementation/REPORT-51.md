# REPORT-51 · Local course app (SvelteKit), first working version

## Done
- `app/`: SvelteKit 2.50 with Svelte 5 and adapter-static. 162 prerendered pages:
  - home;
  - 146 course pages (94 lessons, 16 lab pages, module intros, kit, case studies, capstone example);
  - the 16 lab pages served as they are.
- Look: the UI Bench-style prototype. Monochrome, IBM Plex Sans and JetBrains Mono, with the fonts bundled
  through @fontsource so the app makes no network calls. Light, system and dark switch; pixel-letter title.
- Lesson deck:
  - The video card plays the lesson's `final.mp4`.
  - Reading cards carry the full text, about 150 words each. A card is named after its bold or italic lead
    when it has one, or "Section · n of m" when it doesn't.
  - "Try it" has a notepad and a "What you should see" reveal. "Check yourself" shows each answer on demand.
    "Design note" has a notepad. The recap shows cards seen, exercise score, note words, sources and the next
    lesson.
  - The card list is grouped by section. Navigate with Previous/Next, the arrow keys or a swipe.
  - Every image has a Full screen button. Tables scroll sideways on phones.
  - Progress, last position and notes are saved in localStorage. The home page shows per-module progress and
    "Continue".
- Lesson 12.1 has the four prototype exercises: retry or not, the backoff and jitter simulator, and two
  multiple-choice checks.
- Lab pages get an "Open the lab" card that opens the lab page.

## Checks
- `npm test`: 147 of 147 pass. For every page in SUMMARY.md, the cards hold the same words as the Markdown
  (minus the video script). No reading card is over 260 words. Long tables are cut by rows with the header
  repeated, and the test counts the header once.
- `npm run build`: no warnings, 162 pages.
- In the browser:
  - dev server: home, lesson 12.1 (sort Check reports right/wrong, multiple choice shows the reason, the
    diagram loads at 1920 px) and the Lab 11 page (lab link answers 200). No console errors.
  - phone width (375 px), light theme: no sideways scroll, Previous/Next pinned at the bottom.
  - the built `build/` folder on a plain static server: the video answers 200, the diagram loads, fonts are
    bundled, no console errors.

## Known limits
- Exercises exist only for 12.1. The other 93 lessons have text, video, Try it, Check yourself and Design
  note cards.
- Links between lessons inside the text work. Links to `labs/...` paths written as plain text in lab pages
  stay text; the lab card is the way in.
- `build/` is about 1.8 GB because it includes the videos.
- The dev server reads the course once at start. Restart it after editing a lesson.

## Follow-up
- Added `static/favicon.svg` (the diamond from the nav bar) so the dev server no longer logs `404 /favicon.ico`.
