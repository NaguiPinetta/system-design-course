# REPORT-56: Back to module link in lessons

## Done (2026-12-18)
- `routes/learn/[...slug]/+page.server.js`: lesson data now carries `back` (module number and name).
- `Deck.svelte`: a "← Module N · name" link above every lesson title, visible at every width (44px target,
  ellipsis on narrow screens); pages outside a module show "← Course".
- `routes/+page.svelte`: `#mN` opens that module and scrolls it into view, on load and on hash change; module buttons
  have `id="mN"`.

## Checks
- `npm run build` ok; `npm test` 241/241.
- Browser, local static build: lesson 3.2 shows "← Module 3 · Availability and consistency" at desktop and 375px;
  clicking it lands on `/#m3` with Module 3 open and in view; no console errors.
- No unit test for the server load (it reads the course through `$lib`); covered by the browser check.
