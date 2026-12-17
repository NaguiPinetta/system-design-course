# Lesson 13.3 · Your capstone design review

**Covers:** the capstone brief and its three options (the whole pipeline at a stated scale, one path end to end, or one hard change), the seven deliverables, how the capstone review runs, the rubric with what "meets" and "strong" look like for each area, what "done" means, and how to keep the habits after the course. **Does not cover:** how to assemble the document ([Lesson 13.1](13-1-putting-the-design-document-together.md)), how a review meeting works ([Lesson 13.2](13-2-running-a-design-review.md)), or the topics themselves (Modules 0 to 12).

## 1 · The idea

A driving test is not a quiz about road signs. You drive a real route, with an examiner beside you, and you are judged on whether you would be safe on your own. Nobody expects a perfect drive. They expect you to notice what matters and to handle it.

The **capstone** works the same way. You write a real design document for our knowledge pipeline, or for one part of it, and a small group reviews it the way Lesson 13.2 describes. You are judged on whether the design would hold up: requirements you can test, numbers you can check, choices with their costs written down, and a plan for when things go wrong. Nobody expects a perfect design. A design with three honest open questions beats one that pretends to have none.

**The brief: choose one option.**

- **Option A · The whole pipeline at a stated scale.** Design every part, from sources to answers, at an example scale you state at the top. The estimation sheet's worked example is a good default (say 50,000 documents, 2,000 people, about 6,000 questions a day), or pick ten times that and show what changes. Broadest; deep dives can be shorter.
- **Option B · One path, end to end.** Redesign either the **document path** (a change in a source, through cleaning, chunking and embedding, to both indexes, including deletions and permission changes) or the **question path** (a person's question, through the access check and retrieval, to a cited answer, including what they see when a part fails). Every box and arrow gets full detail.
- **Option C · One hard change.** Take a working pipeline and design one difficult change to it. Two examples: **switch to a new embedding model with zero downtime** (both indexes side by side, backfill, quality comparison, switch-over, rollback), or **add a source with heavy permissions**, such as an HR or legal system where access changes often and a leak is serious. Smallest scope, deepest risk.

All three are equally valid.

**Seven deliverables.** All live in, or are linked from, one design document built from the [design document template](../../kit/design-doc-template.md):

1. **The design document**, readable in 15 minutes, with every section filled or marked "to do" with a reason.
2. **Diagrams** following the [diagram standard](../../kit/diagram-standard.md): a context diagram, a container diagram, and one flow diagram per path in scope.
3. **Estimation working** on the [estimation sheet](../../kit/estimation-sheet.md): storage and busy-hour load, every input marked known or guess.
4. **A decision log** ([template](../../kit/decision-log.md)) with at least five records, each with two real options and the trade-off accepted.
5. **A monitoring plan** ([template](../../kit/monitoring-plan.md)) for the parts in scope, with alerts, owners and what each threshold is based on.
6. **A reliability checklist** ([template](../../kit/reliability-checklist.md)), one row per call in scope, plus the failure-mode walk-through for at least the model provider and the access check.
7. **Pattern choices** from the [pattern catalog](../../kit/pattern-catalog.md): the patterns present, each with where it appears and its cost, and at least one pattern you considered and rejected.

The other kit pieces (call map, traffic checklist, data placement list, caching policy, job template, antipattern checklist) are used where your option needs them.

**How the review runs.** As in Lesson 13.2, with the [design review checklist](../../kit/design-review-checklist.md) as the shared list of questions:

1. You run an AI first pass on your own document, fix what is real, and attach the pass with a line saying what you kept and what you rejected, and why.
2. You send the document to two reviewers and a decider at least two working days ahead.
3. A one-hour review meeting; a note-taker fills the findings table.
4. You fix every blocker, answer every "should fix" with a task or a decision, and send the revised document back.
5. The decider scores the revised document against the rubric below.

**The rubric.** Nine areas. "Meets" is the bar for passing; "strong" is what a design ready for real use looks like.

| Area | Meets | Strong |
|---|---|---|
| Requirements | Functional and non-functional requirements listed; out of scope stated | Every non-functional requirement has a number (answer time, freshness, availability, cost); unsure ones name who can confirm |
| Estimates | Storage and busy-hour load worked step by step, with units | Inputs marked known or guess; checked a second way; the two most sensitive inputs named |
| Design | Diagrams follow the standard; both paths in scope can be traced | A newcomer can follow one document and one question using only the diagrams and the call map |
| Trade-offs | Five decision-log records, each with two options | Each trade-off says plainly what is lost; each has a concrete "revisit when" |
| Data | Every kind of data has a store and a reason | Sources of truth versus rebuildable copies named; how deletions and permission changes reach every copy |
| Reliability | Every call in scope has a timeout and a retry rule | Retries kept in one layer; the person's experience during each failure is stated; a fallback for the model provider |
| Monitoring | Signals for health, speed, quality, freshness and cost | Alerts on symptoms only, each with an owner and a threshold based on a requirement, SLO or baseline |
| Security and access | Permissions are checked at retrieval | Permission scope in every cache key; deletions and restrictions take effect within a stated time; a permission canary |
| Clarity | Readable in 15 minutes; terms defined | A reader can say in two sentences what the system does and what it gives up; open questions have owners |

A blocker in any area means the capstone is not yet done, however strong the rest.

**What done looks like.** Every blocker fixed; every "should fix" has a task or a decision; the findings table and the AI first pass are attached; the decider has scored the revised document at "meets" or better in all nine areas; and you have reviewed one other person's capstone.

**After the course.** Keep the document alive: update it when a decision changes, add records rather than deleting them, and run a short review before every significant change, using the same checklist.

## 2 · Why it matters

- **It joins the pieces.** Each module gave you one kit piece. Only a whole design shows whether they agree: whether the timeouts fit the answer-time requirement, whether the cache key matches the permission model.
- **It practises both sides.** You are an author once and a reviewer for someone else, and each role teaches the other.
- **It leaves something useful:** a reviewed document the team can start from.

## 3 · In our pipeline

An example choice: Option C, new embedding model with zero downtime. In outline, the deliverables might be:

- **Requirements:** answers keep working throughout; quality on the test set must not drop; the switch can be undone within an hour (example targets).
- **Estimates:** 400,000 chunks to re-embed (example); tokens and time at the provider's limit; the second index doubles vector storage for the switch-over weeks.
- **Decisions:** D-21 build a second index side by side rather than re-embed in place; D-22 the new index waits in quarantine until it passes the test set (Lesson 12.6); D-23 keep the old index for two weeks after the switch.
- **Monitoring:** test-set hit rate for both indexes; backfill progress and oldest unprocessed chunk; cost per day against budget.
- **Reliability:** the backfill has its own pool and its own share of the embedding allowance, so questions are never starved (Lesson 12.3).
- **Patterns:** queue-based load leveling and competing consumers for the backfill; event sourcing considered and rejected (Lesson 10.8).

The [example design document](example-design-document.md) shows a complete document filled in to this standard.

## 4 · Try it

Fifteen minutes. Choose your option and write its first half-page:

1. Option and scope, in one sentence ("Option B, the question path, from chat to cited answer").
2. The example scale you will design for, with where the numbers come from.
3. Three non-functional requirements with numbers.
4. The two parts of your design you think are riskiest, and why.
5. The names of two reviewers and a decider, and each reviewer's focus.

**What you should see:** a scope a reader can check you stayed within; requirements that can fail (an answer time and a percentile, not "fast"); risks that point at a box or an arrow; and reviewers whose focus covers your riskiest parts. If your risks are both about data, one reviewer should be your data person.

## 5 · Check yourself

1. Which option suits someone who wants to practise every part once? **Option A, the whole pipeline at a stated scale.**
2. Why must Option A state its scale at the top? **Every estimate, store choice and limit depends on it; without it, nobody can check the design.**
3. What must every decision-log record contain to meet the rubric? **At least two real options and a plain statement of what is given up.**
4. What turns "monitoring: meets" into "strong"? **Alerts only on symptoms people feel, each with an owner and a threshold based on a requirement, an SLO or a measured baseline.**
5. When is the capstone done? **When every blocker is fixed, every "should fix" has a task or decision, and the decider has scored the revised document against the rubric.**

## 6 · Design note

At the top of your capstone document, under the title, write your option, its scope in one sentence, the example scale with its source, and the date of your review meeting. This is the first line every reviewer will read.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: the full list of topics a capstone design draws on, from performance and availability to monitoring and cloud design patterns.
- Microsoft Azure Well-Architected Framework: the Well-Architected Review and its pillars (reliability, security, cost, operational excellence, performance), which shaped the idea of scoring a design area by area.
- Google, engineering practices documentation on code review: on what reviewers look for and how to give and receive comments.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A driving test isn't a quiz about road signs. You drive a real route, with an examiner beside you. And you're judged on one thing. Would you be safe on your own?

Mirrors checked. Speed right for the road. A sensible decision when a cyclist appears. Nobody expects a perfect drive. They expect you to notice what matters, and handle it.

[ pause ]

Your capstone works the same way. You write a real design document for our knowledge pipeline, or one part of it. A small group reviews it, the way we saw in the last lesson. And you're judged on whether the design would hold up.

Requirements you can test. Numbers you can check. Choices with their costs written down. And a plan for when things go wrong.

Nobody expects a perfect design. A design with three honest open questions beats one that pretends to have none.

[ pause ]

You choose one of three options.

Option A is the whole pipeline, at a scale you state at the top. Sources to answers, every part. The worked example from the estimation sheet is a good default. Say, fifty thousand documents, two thousand people, about six thousand questions a day. Or take ten times that and show what changes. It's the broadest option, so the deep dives can be shorter.

Option B is one path, end to end. Either the document path, from a change in a source all the way to both indexes, including deletions and permission changes. Or the question path, from a person's question, through the access check and retrieval, to a cited answer. Including what they see when something fails. It's narrower, so every box and arrow gets full detail.

Option C is one hard change. Switching to a new embedding model with zero downtime. Or adding a source with heavy permissions, like an HR system, where access changes often and a leak is serious. Smallest scope. Deepest risk.

All three are equally valid.

[ pause ]

What do you hand in? Seven things, all in or linked from one design document.

The document itself, readable in fifteen minutes. Diagrams that follow the diagram standard. Your estimation working, with every input marked known or guess. A decision log with at least five records. A monitoring plan. A reliability checklist, with the failure walk-through for at least the model provider and the access check. And your pattern choices, including at least one pattern you considered and rejected.

The other kit pieces, you use where your option needs them.

[ pause ]

The review runs like the last lesson. First, you run an AI first pass on your own document. Fix what's real. And attach it, with a line on what you kept and what you threw out, and why.

Then you send it to two reviewers and a decider, at least two working days ahead. One hour of review. A note-taker fills the findings table. You fix every blocker, answer every should-fix with a task or a decision, and send the revised version back. Then the decider scores it.

[ pause ]

The rubric has nine areas. Requirements. Estimates. Design. Trade-offs. Data. Reliability. Monitoring. Security and access. And clarity.

For each one, there's "meets", which is the bar to pass, and "strong", which is what a design ready for real use looks like.

Take requirements. Meets means you've listed them, and said what's out of scope. Strong means every non-functional one has a number. Answer time. Freshness. Availability. Cost.

Or security and access. Meets means permissions are checked at retrieval. Strong means the permission scope is in every cache key, deletions take effect within a stated time, and there's a canary that would catch a leak.

And one rule over all of it. A blocker anywhere means you're not done yet, however strong the rest is.

[ pause ]

So what does done look like? Every blocker fixed. Every should-fix with an owner. The decider has scored the revised document. And you've reviewed someone else's design too, because that teaches as much as writing your own.

[ pause ]

And that's the course.

You started with boxes and arrows. Now you can estimate a busy hour, choose where data lives, decide what to cache, make work safe to run twice, watch the right signals, and plan for the day a part fails. And you can write all of it down so someone else can check it.

If you want to see where it all leads, open the example design document. It's a complete design, filled in from this course. Then keep the design kit close. Use it on the next change, and the one after that.

Thank you for building this with us.

</details>
