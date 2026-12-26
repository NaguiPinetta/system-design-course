# TASK-59: Part labels overlap on the home page on phones

Found by the API Design session (2026-12-18): the "Part 1 … Part 6" strip labels shrink as flex items, so at 375px
each sits in a 19–45px box holding 100–240px of nowrap text and they overlap. Measured the same in this app.

## Scope
`.strip span{flex:none}` so the strip scrolls sideways instead; check desktop and 375px. Template change 3.
