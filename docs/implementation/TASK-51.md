# TASK-51 · Local course app (SvelteKit), first working version

## Why
The owner approved the card-deck prototype (https://claude.ai/artifact/5MkvGN1YsELEFX5wTrGD4T) on 2026-12-14
("excellent. Let's build it"): a course app anyone can run on their own computer, in the UI Bench style,
light and dark, where each lesson is a deck of cards that carries the full lesson text.

## Scope
- New folder `app/`: SvelteKit 2 + Svelte 5, `@sveltejs/adapter-static`, everything prerendered. No server,
  no account, no tracking, no network calls at run time. Progress and notes in `localStorage`.
- Content is read from `course/` at build time. Nothing in `course/` changes.
  - Contents from `course/SUMMARY.md`.
  - Each lesson becomes cards, done by a pure splitter (`app/src/lib/cards.js`):
    - a video card when `video/<lesson>/out/final.mp4` exists;
    - one card for "Covers / Does not cover";
    - then each `##` section is cut at block boundaries into reading cards of about 150 words;
    - big lists are cut between items.
  - Some sections get their own card type:
    - "Try it": the scenario, a notepad, and a reveal for "What you should see".
    - "Check yourself": each question with a Show answer.
    - "Design note": the instructions and a notepad.
  - "Sources" go on the recap card. The video script is left out (the video card replaces it).
  - Lesson 12.1 gets the four exercises from the prototype (sort, backoff simulator, two checks), placed
    after the text they test. Other lessons get exercises later.
- Pages:
  - home (pixel title, module list with progress, how a lesson works, how to run it);
  - lesson deck;
  - labs, kit pages and case studies as single cards or plain pages;
  - the 16 labs served as they are.
- Diagrams are copied from `course/.gitbook/assets/diagrams/`. Videos are linked, not copied, by a sync
  script (`app/scripts/sync.mjs`), and the links are gitignored. All images open full screen.
- Test (`node --test`): for all 94 lessons, no card is empty and the cards keep every word of the lesson
  text (minus the video script).

## Not in scope
Writing exercises for lessons other than 12.1. Hosting, deploying, pushing. Changing lesson text.

## Dependencies (npm registry, dev only)
`@sveltejs/kit`, `@sveltejs/adapter-static`, `@sveltejs/vite-plugin-svelte`, `svelte`, `vite`, `marked`.
These are the same major versions already used elsewhere in the portfolio (aeo-console, dark-factory).
