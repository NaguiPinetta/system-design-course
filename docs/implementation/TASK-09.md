# TASK-09 — The four case studies

**Owner decision (2026-12-08):** "write the 4 case studies" (`docs/curriculum.md`: "16 labs, 4 case studies, a
capstone design review"). Four agents work in parallel, one per case study; the main session integrates.

## Placement
- Folder `course/case-studies/`, a README listing all four, and a "Case studies" section in `SUMMARY.md` between
  Part 5 and Part 6. Each case study says which module it is best read after.
- Each one applies the course to a system next to our pipeline, so learners practise the method on something
  that is not the main case, before the capstone.

| # | File | Title | Best after | Main modules used |
|---|---|---|---|---|
| 1 | `cs1-short-links-for-citations.md` | Short links for citations | Module 6 | 2 estimation, 5 data, 6 caching, 4 traffic |
| 2 | `cs2-a-crawler-for-public-documentation.md` | A crawler for public documentation | Module 8 | 1, 4, 7 queues and idempotency, 8 antipatterns |
| 3 | `cs3-a-what-changed-digest.md` | A "what changed" digest for every team | Module 10 | 10 pub/sub, fan-out, materialized view, 6, 9 |
| 4 | `cs4-from-one-team-to-the-whole-company.md` | From one team to the whole company | Module 12 | 3, 4, 5 sharding, 11 gateway, 12 bulkhead, stamps |

## Case study template
- `# Case study N · Title`, then **Best after:** and **Uses:** (lesson links) lines.
- 1 · The situation (a short story; every number labelled as an example).
- 2 · Try it first (the questions to answer before reading on: requirements, estimates, a first diagram,
  the two hardest problems). Time box suggested.
- 3 · Requirements (functional, non-functional with numbers, out of scope).
- 4 · Estimates (shown working, using the estimation sheet).
- 5 · A first design (diagram; why it is a reasonable start).
- 6 · Where it breaks (bottlenecks and failure modes, found with the course's checklists).
- 7 · A better design (diagram; what changed and why).
- 8 · Trade-offs and decisions (three to five decision-log entries).
- 9 · What this case teaches (a bullet per course idea, each linked to its lesson).
- 10 · Check yourself (bold answers).
- Sources and further reading (details block); Video script (details block).
- Page about 2,000–2,600 words; script 700–1,000 words; two diagrams per case (`csN-...`).

## Rules
- Same as TASK-03 to TASK-08. Original text; credit sources (System Design Primer for the classic exercises,
  roadmap.sh, Azure Architecture Center) and never copy. No facts about any real company pipeline; vendor-neutral.
