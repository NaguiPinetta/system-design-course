# Key points · 13.3 Your capstone design review

## What this lesson covers
at: the capstone brief and its three options
The capstone brief and its **three options**, the **seven deliverables**, how the review runs, the rubric with "meets" and "strong", what "done" means, and keeping the habits after the course.

## Like a driving test
at: A driving test is not a quiz about road signs.
You drive a real route and are judged on whether you'd be **safe on your own**. Nobody expects a perfect drive, only that you **notice what matters** and handle it.

## Judged on whether it holds up
at: You write a real design document for our knowledge pipeline
Write a real design document; a small group reviews it. Judged on **testable requirements**, checkable numbers, written costs and a failure plan. Three **honest open questions** beat pretending to have none.

## Three options
at: The whole pipeline at a stated scale.
- **A**: the **whole pipeline** at a stated scale, such as 50,000 documents and 2,000 people.
- **B**: **one path** end to end, in full detail.
- **C**: **one hard change**, like a new embedding model with zero downtime.

## Seven deliverables
at: readable in 15 minutes, with every section filled or marked
1. A **15-minute** design document.
2. Diagrams.
3. Estimation working.
4. A **decision log** of five or more records.
5. A monitoring plan.
6. A reliability checklist.
7. **Pattern choices**, with one rejected.

All three options are equally valid.

## How the review runs
at: You run an AI first pass on your own document
Run an **AI first pass** and say what you kept. Send to two reviewers and a decider **two working days ahead**. Hold a one-hour meeting, fix blockers, and the decider scores the revision. Other kit pieces are used as needed.

## Rubric: requirements to data
at: Every kind of data has a store and a reason
Nine areas. **Strong** means numbers on every non-functional requirement, estimates checked a second way, diagrams a newcomer can follow, trade-offs with a **"revisit when"**, and deletions reaching **every copy**.

## Rubric: reliability to clarity
at: Permission scope in every cache key
**Strong** means retries in **one layer**, symptom-only alerts with owners, **permission scope in every cache key**, and a two-sentence summary. **A blocker in any area** means not yet done.

## What done looks like
at: Every blocker fixed; every "should fix" has a task or a decision
Blockers fixed, should-fixes answered, findings and AI pass attached, **"meets" or better in all nine areas**, and **one other capstone reviewed**. Afterwards, keep the document alive and review before big changes.

## Why it matters
at: Each module gave you one kit piece.
- **It joins the pieces**: do timeouts fit the answer-time requirement?
- **You practise both sides**: author and reviewer.
- **It leaves a reviewed document** the team can start from.

## An Option C example
at: An example choice: Option C, new embedding model with zero downtime.
New model, zero downtime: re-embed **400,000 chunks**, a **second index side by side** held in quarantine until it passes the test set, the old one kept two weeks. The backfill gets **its own pool**; event sourcing is rejected.
