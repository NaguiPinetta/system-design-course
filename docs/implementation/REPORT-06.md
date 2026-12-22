# REPORT-06 · Module 9 (Monitoring) and Module 10 (Messaging and data patterns)

Implements TASK-06. Three parallel agents (F, G1, G2), integrated and reviewed in the main session.

## Delivered

- **Module 9 · Monitoring** (`course/modules/m09-monitoring/`): README, lessons 9.1–9.5, capsule 9.6
  (writing a monitoring plan), Lab 14 page. Kit: `course/kit/monitoring-plan.md`.
  Lab: `labs/lab-14-dashboard-and-alerts/index.html` (build a dashboard, set alerts, replay three incidents).
  Diagrams: m09-signals-map, m09-trace, m09-alert-flow.
- **Module 10 · Messaging and data patterns** (`course/modules/m10-messaging-and-data-patterns/`): README,
  lessons 10.1–10.8 (two patterns each, 10.7 three), capsule 10.9 (naming the patterns).
  Kit: `course/kit/pattern-catalog.md` part 1 (17 patterns; parts 2 and 3 are placeholders for Modules 11 and 12).
  Diagrams: m10-load-leveling, m10-pub-sub, m10-pipes-filters, m10-claim-check, m10-materialized-view,
  m10-event-sourcing. 10.4 uses a comparison table instead of a diagram.
- `course/SUMMARY.md`: Module 9 added to Part 4; new "Part 5 · Cloud design patterns" with Module 10;
  two kit entries.
- Preview republished as version 6 (Modules 0–10, labs 1–14): https://claude.ai/artifact/WUiKA3HKmApxt9ykwLhXZk

## Sizes

- Lesson pages 1,758–1,879 words measured with header and sources (Module 8 measures about 1,770–1,810 the
  same way); several are 40–80 words over the 1,800 target.
- Lesson scripts 735–814 words; capsule scripts 608 and 631. No digits or symbols in scripts.

## Verification

- All nine diagrams rendered with `render.py` and inspected as PNG in the main session. Main-session fix:
  load-leveling queue subtitle touched the queue stripes; shortened to "fills, drains" and re-rendered.
- Trace diagram arithmetic checked: 20 + 80 + 60 + 30 + 3,100 + 20 = 3,310 ms; model call about 94%.
  Load leveling: 12,000 jobs at 600 a minute = 20 minutes, as captioned.
- Link check over `course/**/*.md`: 0 broken.
- Lab 14: script parses (`new Function`), no alert/confirm/prompt; agent drove it in headless Chrome (drag,
  tap-then-tap, alerts, three incidents, worked answer, copy as text, 400px with no horizontal scroll,
  no console errors). The worked answer catches all three incidents with no noise in a normal week.

## Notes and open points

- TASK-06 said 16 patterns for the catalog but listed 17; the catalog and README use 17.
- The pub/sub diagram uses a freshness tracker instead of a cache invalidator, because 10.2 argues the cache
  should listen for "document indexed", not "document changed". The catalog matches.
- The 9.5 alert table has eight alerts, five of which page (adds "runaway account" to match Lab 14).
- The 10.9 hand-off to Module 11 is generic until Module 11 is written.
- Not tested on a real touch device. Lab pages still say "a hosted link will be added here".
