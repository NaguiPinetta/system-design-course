# REPORT-57: Ellipsis on the back-to-module link

- `Deck.svelte`: label wrapped in `<span class="bt">`; the ellipsis rules moved from `.back` to `.bt`.
- Checks: build ok, `npm test` 241/241. Browser at 320px with a forced long label: text ends in "…", the link ends at
  304px of 320, no horizontal page scroll.
- `university/template-changes/01-back-to-module.patch` regenerated to include this fix (a1fcf8a + this commit).
