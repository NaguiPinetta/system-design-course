# Case studies

Four short design problems that sit next to our knowledge pipeline, not inside it. Each one asks you to use the
course's method on a system you have not seen worked through before: requirements, estimates, a first design,
where it breaks, a better design, and the decisions behind it. They are practice for the capstone
([Module 13](../modules/m13-capstone/README.md)), where you do the same for the pipeline itself and defend it in a
design review.

## How to use them

- **Read it after the module it names.** Each case says which module it is best read after and which lessons it
  uses. You can read it earlier, but some ideas will be new.
- **Try it first.** Read section 1 (the situation), then stop at section 2 (try it first). Answer its questions on
  paper before reading on: requirements, estimates, a first diagram, and the two hardest problems.
- **Use a time box.** Give the try-first step 30 to 45 minutes. An imperfect answer you wrote yourself teaches
  more than a perfect one you only read.
- **Then read and compare.** Read the rest of the case. Mark where your design differs, and decide whether the
  difference is a mistake or a defensible choice.
- **Compare decisions, not only diagrams.** Each case ends with three to five
  [decision log](../kit/decision-log.md) entries. Write your own for the same choices, then compare the options you
  considered, the trade-off you accepted and the trigger to revisit.

Every number in the case studies is an example, chosen for practice. None describes a real company or pipeline.

## The four cases

| # | Case study | Best after | Main modules used | Time |
|---|---|---|---|---|
| 1 | [Case study 1 · Short links for citations](cs1-short-links-for-citations.md) | Module 6 | 2 estimation, 5 data, 6 caching, 4 traffic | About 60–90 min |
| 2 | [Case study 2 · A crawler for public documentation](cs2-a-crawler-for-public-documentation.md) | Module 8 | 1, 4, 7 queues and idempotency, 8 antipatterns | About 60–90 min |
| 3 | [Case study 3 · A "what changed" digest for every team](cs3-a-what-changed-digest.md) | Module 10 | 10 pub/sub, fan-out, materialized view, 6, 9 | About 60–90 min |
| 4 | [Case study 4 · From one team to the whole company](cs4-from-one-team-to-the-whole-company.md) | Module 12 | 3, 4, 5 sharding, 11 gateway, 12 bulkhead, stamps | About 60–90 min |

The times include the try-first step. Each case has the same ten sections, two diagrams, a "check yourself"
quiz and a video script.

**Adds to the design kit:** nothing new. The cases use the kit you already have, above all the
[estimation sheet](../kit/estimation-sheet.md), the [decision log](../kit/decision-log.md) and the module
checklists.

<details>

<summary>Sources and further reading</summary>

- Donne Martin, *The System Design Primer*: its system design interview exercises, which inspired the idea of
  short worked cases.
- roadmap.sh, System Design roadmap.
- Microsoft Azure Architecture Center: cloud design patterns.

All text and examples in the case studies are original.

</details>
