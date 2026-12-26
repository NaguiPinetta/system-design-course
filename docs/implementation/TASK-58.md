# TASK-58: Long course titles in the header on phones

Found by the PM for AI products session (2026-12-18): at 375px a longer course title runs under the theme buttons.
The template's `.logo` is `white-space:nowrap` with nothing letting it shrink.

## Scope
Title text in `<span class="lt">` with ellipsis; `.logo{min-width:0}`; `.seg{flex:none}`. Browser check at 320px
with a long forced title. Becomes template change 2 in `university/COURSE-BRIEF.md`.
