# Lesson 13.1 · Putting the design document together

**Covers:** how the design notes you wrote in Modules 0 to 12 and the kit pieces fill each of the ten sections of the [design document template](../../kit/design-doc-template.md); what goes in the body and what goes in the appendix; what to cut so a reader understands the design in 15 minutes; keeping the document alive with a status, owners and dates; and the three most common ways a design document fails. **Does not cover:** running the review itself ([Lesson 13.2](13-2-running-a-design-review.md)), the capstone brief and rubric ([Lesson 13.3](13-3-your-capstone-design-review.md)), or how to fill each kit piece (the module that introduced it).

## 1 · The idea

Think of a house being renovated. Over months, the owners have collected a folder of notes: the electrician's list of circuits, the plumber's drawings, measurements of every room, quotes, a few decisions written on napkins. All of it is useful. None of it is a plan a builder can read on Monday morning. Someone has to sit down and turn the folder into a few pages: what the house is for, what must change, the floor plan, the big choices and why, and what could go wrong. The folder goes in the back, for anyone who needs the detail.

You are in the same position. Every lesson ended with a **design note**: one question about our pipeline, answered in writing. Every module added a **kit piece**: a call map, an estimation sheet, a decision log and so on. A **design document** is the short, readable plan made from them. It is not a scrapbook of everything you wrote; it is an argument: *here is the job, here is what it must do, here is the design, here is why, here is what could go wrong*.

**Where each piece goes.** The template has ten sections, and every one already has material waiting for it:

![Where each section of the design document comes from](../../.gitbook/assets/diagrams/m13-design-doc-map.png)

*The five parts of the course feed the ten sections. Kit pieces (orange) are filled in and kept in the appendix; the body keeps one or two lines from each.*

- **1 · Job and users** comes from your first note (Lesson 0.1). Rewrite it now that you know more; it is usually shorter the second time.
- **2 · Requirements** collects the first draft from Lesson 0.2, the latency and throughput numbers from Lessons 2.2 and 2.4, and the freshness, consistency and availability targets from Lessons 3.1, 3.3 and 3.6. Give each requirement a short label (R-1, R-2...) so later sections can point to it.
- **3 · Current state** is Lesson 0.4's note, plus the hops and outside names from Lessons 1.1 and 1.6.
- **4 · Estimates** is the [estimation sheet](../../kit/estimation-sheet.md): the result in the body, the working in the appendix.
- **5 · Design** holds the diagrams (drawn with the [diagram standard](../../kit/diagram-standard.md)) and short notes from Modules 4, 5, 7, 10 and 11: the front door, the stores, the queues, the patterns already in the picture.
- **6 · Deep dives** takes the two or three riskiest parts and summarises the [data placement list](../../kit/data-placement.md), the [caching policy](../../kit/caching-policy.md) and the [job template](../../kit/job-template.md) for them.
- **7 · Decisions and trade-offs** is one line per entry in the [decision log](../../kit/decision-log.md), including the pattern choices from the [pattern catalog](../../kit/pattern-catalog.md).
- **8 · Risks and bottlenecks** draws on Lesson 4.5 (what does not scale by adding copies), the [antipattern checklist](../../kit/antipattern-checklist.md) and the [reliability checklist](../../kit/reliability-checklist.md).
- **9 · Monitoring** summarises the [monitoring plan](../../kit/monitoring-plan.md): the SLOs, the overview dashboard, the pages.
- **10 · Open questions** gathers every "unsure", "guess (?)" and "unknown" you marked along the way, each with an owner.

**Body and appendix.** The body is for the reader who has 15 minutes. The **appendix** is for the reviewer who wants to check a number or a row. As a rule: the body states the conclusion and links to the evidence; the appendix holds the evidence. The filled kit pieces belong in the appendix: the call map, the estimation working, the full decision log, the data placement list, the caching policy, the job cards, the monitoring plan, the reliability checklist and the pattern choices.

**What to cut.** A reader can take in about eight to twelve pages of plain text and three or four diagrams in 15 minutes. To get there:

- Cut anything the reader does not need in order to agree or disagree with the design. Background on how a vector index works belongs in this course, not in the document.
- Replace tables with their conclusion. "Every call has a timeout; the question path's timeouts and retries add up to 20 seconds, inside the 25-second budget" is one line; the table goes to the appendix.
- Keep only the two or three deep dives with the most risk. The rest become a line in section 8 or an appendix entry.
- Delete repetition. If a number appears in three sections, state it once and refer to it.

**Keeping it alive.** A design document starts to go out of date the day it is agreed. Three habits keep it useful: a **status** at the top (draft, in review, agreed, superseded) with the date; a named **owner** for the document and for each open question; and a **last updated** date that someone actually changes. Decisions are never deleted, only superseded with a link to the new one, as the decision log already requires.

## 2 · Why it matters

- **A design no one can read cannot be reviewed.** Reviewers (Lesson 13.2) need the argument in one place, not scattered across 90 lesson notes.
- **Assembling it finds the gaps.** A requirement with no decision behind it, or a decision with no requirement in front of it, only shows up when both sit in the same document.
- **It outlives the meeting.** Six months later, a new colleague asks why the index answers during a partition. The document, not anyone's memory, has the answer.
- **It is the capstone's main deliverable.** Lesson 13.3 asks for exactly this.

## 3 · In our pipeline

The [example design document](example-design-document.md) is a complete model answer for our generic pipeline, built only from the course's own example numbers. Read it with three failure modes in mind; each is common, and each makes a review useless.

1. **Technologies, no requirements.** "We use a vector database, a queue and a cache" tells a reviewer nothing they can check. Which requirement does the queue serve? The example ties every part to a labelled requirement, for instance the job queue to R-4 (changed content searchable within 30 minutes for 95 out of 100 changes).
2. **Numbers without working.** "Storage: about 4.5 GB" invites the question "says who?". The body gives the result, and the appendix shows the chain from 50,000 documents to 400,000 chunks to 4.5 GB, with each input marked known or guess.
3. **Patterns without the problem they solve.** "We use circuit breakers and pub/sub" is decoration unless each pattern names the problem it fixes and its cost. The example's pattern table has a "problem it solves" column, and a list of patterns deliberately *not* used, with the reason.

## 4 · Try it

Fifteen minutes, with your own design notes (or the example document's appendix if your notes are thin).

1. Make ten headings, one per section of the template.
2. Under each heading, list the design notes and kit pieces that belong there, using the map above. Do not write prose yet.
3. For each section, mark every item **body** (the reader needs it to agree or disagree) or **appendix** (evidence).
4. Find one requirement with no decision behind it, and one decision with no requirement in front of it.

**What you should see:** most sections have three to eight items, and well over half are marked appendix. Sections 5, 6 and 7 are the most crowded; sections 1 and 3 the thinnest. You probably found at least one orphan: often a requirement on permissions (R-6 in the example) with no decision on how fast access changes reach the index, or a cache decision with no freshness requirement to set its expiry. Both are review findings before the review has started.

## 5 · Check yourself

1. What is the difference between a design note and a design document? **A design note answers one question in writing; the design document is the short argument built from all of them: job, requirements, design, reasons and risks.**
2. What belongs in the appendix rather than the body? **The evidence: the filled kit pieces, such as the call map, estimation working, full decision log, data placement, caching policy, job cards, monitoring plan, reliability checklist and pattern choices.**
3. Name two ways to shorten a design document without losing anything a reviewer needs. **Replace tables with their conclusion and move the table to the appendix; keep only the two or three riskiest deep dives; state each number once.**
4. What three things keep a design document alive? **A status with a date, a named owner (for the document and each open question), and a last-updated date that is kept current, with decisions superseded rather than deleted.**
5. Why is "we use pub/sub" a weak sentence in a design document? **It names a pattern without the problem it solves or its cost, so a reviewer cannot judge whether it belongs.**

## 6 · Design note

In your design document, fill the header line (system, authors, status, last updated) and write section 1 again in two or three sentences. Then make the appendix list: each kit piece you filled, with a one-line conclusion that goes into the body, and the section where that line goes.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: the introduction and "how to approach system design" nodes (requirements, estimates, high-level design, deep dives, trade-offs).
- Microsoft Azure Well-Architected Framework: the design review guidance and the five pillars (reliability, security, cost, operations, performance) as a way to check that a design covers each concern.
- Microsoft Azure Architecture Center: architecture design guidance and the cloud design patterns catalog, for writing each pattern with the problem it solves.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Picture a house being renovated. Over a few months, the owners collect a folder of notes. The electrician's list of circuits. The plumber's drawings. Measurements of every room. Quotes. A few decisions scribbled on napkins.

All of it is useful. None of it is a plan a builder can read on Monday morning.

So someone sits down and turns the folder into a few pages. What the house is for. What has to change. The floor plan. The big choices, and why. What could go wrong. And the folder goes in the back, for anyone who needs the detail.

[ pause ]

That's where you are now. Every lesson in this course ended with a design note. One question about our pipeline, answered in writing. Every module added a kit piece. A call map. An estimation sheet. A decision log. A monitoring plan.

The design document is the short, readable plan made from all of that. And here's the key idea. It's not a scrapbook of everything you wrote. It's an argument. Here's the job. Here's what it must do. Here's the design. Here's why. Here's what could go wrong.

[ pause ]

The good news is that every section of the template already has material waiting for it.

Section one, job and users, is your very first note. Rewrite it. It's usually shorter the second time.

Section two, requirements, collects a lot. Your first draft from Module zero. The latency numbers from Module two, written as percentiles. And the freshness and availability targets from Module three. Give each requirement a short label, like R four, so the rest of the document can point to it.

Section three, current state, is what exists today. Section four, estimates, is your estimation sheet.

Section five, design, holds the diagrams, plus short notes about the front door, the stores and the queues. Section six, deep dives, takes the two or three riskiest parts, and summarises the data placement list, the caching policy and the job cards for them.

Section seven is one line per decision in the decision log, including which patterns you chose. Section eight, risks, draws on the antipattern checklist and the reliability checklist. Section nine is the monitoring plan in brief. And section ten gathers every question mark you wrote along the way, each with an owner.

[ pause ]

Now, the body and the appendix.

The body is for the reader who has fifteen minutes. The appendix is for the reviewer who wants to check a number. So the rule is simple. The body states the conclusion and points to the evidence. The appendix holds the evidence. All your filled kit pieces go there.

And to fit in fifteen minutes, you cut. Cut anything the reader doesn't need to agree or disagree with the design. Replace a table with its conclusion. Instead of a twenty-row call map, write one line. Every call has a timeout, and the question path fits inside the time budget. The table goes to the appendix. Keep only the riskiest deep dives. And say each number once.

[ pause ]

Then, keep it alive. A design document starts going out of date the day it's agreed. Three habits help. A status at the top, like draft, in review or agreed, with a date. A named owner, for the document and for every open question. And a last updated date that someone actually changes. Decisions are never deleted. They're replaced by a new one, with a link back.

[ pause ]

Finally, three ways design documents fail. Watch for them in your own.

One. Technologies, but no requirements. We use a vector database, a queue and a cache. Fine, but which requirement does the queue serve? Nobody can check it.

Two. Numbers without working. Storage, about four and a half gigabytes. Says who? Show the chain, in the appendix. Fifty thousand documents, four hundred thousand chunks, four and a half gigabytes, with every input marked as known or a guess.

Three. Patterns without the problem they solve. We use circuit breakers and pub sub. That's decoration, unless each pattern names the problem it fixes and what it costs. Good documents even list the patterns they decided not to use, and why.

[ pause ]

To try it, take your notes and make ten headings. Sort every note and kit piece under one of them, and mark each one body or appendix. You'll probably find a requirement with no decision behind it. That's a review finding, before the review has even started.

There's a complete example design document with this lesson. It's a model answer for learning, built only from the course's example numbers. Yours will differ.

Next, Lesson thirteen point two. Running a design review. Who's in the room, how to prepare, and how to turn what reviewers find into decisions and tasks.

</details>
