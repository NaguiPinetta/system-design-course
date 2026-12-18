# REPORT-58: Long course titles in the header on phones

- `+layout.svelte`: title in `<span class="lt">` (ellipsis), `.logo{min-width:0}`, `.logo svg{flex:none}`, `.seg{flex:none}`.
- Checks: build ok, tests pass. Browser at 320px with the title forced to "Product management for AI products": it ends
  in "…" at 190px, theme buttons start at 206px, no horizontal page scroll.
- Template change 2 in `university/COURSE-BRIEF.md`, patch `university/template-changes/02-header-title-ellipsis.patch`.
