# REPORT-09 — Four case studies

## What was added
- `course/case-studies/README.md`: how to use the case studies, and which modules each one draws on.
- Four case studies, each in the TASK-09 template (situation, try it first, requirements, estimates, first
  design, where it breaks, better design, trade-offs and decisions, what this case teaches, check yourself,
  sources, video script):
  1. `cs1-short-links-for-citations.md`
  2. `cs2-a-crawler-for-public-documentation.md`
  3. `cs3-a-what-changed-digest.md`
  4. `cs4-from-one-team-to-the-whole-company.md`
- Eight diagrams (first design and better design per case), source in `tools/gitbook/diagrams/cs*-*.html`,
  PNGs in `course/.gitbook/assets/diagrams/`. All eight looked at: no overlaps, no clipped labels, at most two
  accent elements where the type allows.
- `course/SUMMARY.md`: a "Case studies" section between Part 5 and Part 6.

## Measured
| Page | Words (body, tables included) | Script words | Digits in script |
|---|---|---|---|
| cs1 | 2,518 | 802 | none |
| cs2 | 2,645 | 882 | none |
| cs3 | 2,536 | 870 | none |
| cs4 | 2,504 | 759 | none |

cs2 is slightly over the 2,600 target, only because of its tables; left as is.

- Link check over `course/`: 1,046 relative links, 0 broken.
- All numbers in the cases are labelled as examples; none claims a fact about the team's real pipeline.

## Preview
- The preview builder now includes `course/case-studies/` (after Module 12) and any extra page in a module
  folder. The second change fixed an old gap: the Module 13 example design document was missing from v7.
- Published as v8 of the course preview Artifact.

## Not checked
- The case studies have not been tried by a learner; the "try it first" timings are estimates.
- The video scripts have not been read aloud for timing.
