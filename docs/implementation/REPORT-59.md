# REPORT-59: Part labels overlap on the home page on phones

- `+page.svelte`: `.strip span{flex:none}`; at 900px and up the strip wraps (`row-gap:8px;column-gap:24px`) instead of
  scrolling, since the six labels need about 1200px on one line.
- Checks: build ok, tests pass. 375px: every label is at full width, the strip scrolls sideways, no page scroll.
  1423px: no strip overflow, labels on two rows, all at full width.
- Template change 3 in `university/COURSE-BRIEF.md`, patch `university/template-changes/03-part-strip.patch`.
