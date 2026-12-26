# Lesson 10.8 · Event sourcing and CQRS

**Covers:** event sourcing (store every change as an event in a permanent log and work out the current state from it) and CQRS (one model of the data for changes, another for questions): the problem, the solution, when to use each, when not to, how to spot them on a diagram, and why both add real complexity. **Does not cover:** materialized views in general (Lesson [10.7](10-7-sharding-materialized-view-and-index-table.md)), how events reach many listeners (Lesson [10.2](10-2-publisher-subscriber-and-priority-queue.md)), or replicas and eventual consistency in general (Lessons [3.3](../m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md) and [5.2](../m05-databases/5-2-database-replication.md)).

## 1 · The idea

A bank statement does not just say "balance: 1,240". It lists every deposit and payment, and the balance is what they add up to; the balance on the third of March is the sum of the lines until then. And the teller's screen, the monthly statement and the fraud team's charts are all built from the same lines, each shaped for its reader.

The first idea is event sourcing. The second, separating the shape you write in from the shape you read in, is CQRS.

**Event sourcing.**

- *The problem:* most systems store only the current state. When a document changes, its record is overwritten, and the old version and the reason for the change are gone. You cannot answer "what did the index contain last Tuesday?".
- *The solution:* store each change as an **event**, a short record of something that happened, in the past tense: "document 812 added", "document 812 changed to version 4", "document 812's access list changed", "document 812 deleted". Events go into an **event log** (or event store) that is only ever added to: never edited, never rewritten. The current state is whatever you get by replaying the events in order. Other parts build their own views from the log, called **projections** (materialized views fed by events). To rebuild a projection in a new way, replay the log into it from the beginning.
- *When to use it:* when history is a requirement, not a nice-to-have (a full audit trail, "as of" questions); when you expect to rebuild derived data in new ways; when the reason for a change matters as much as its result.
- *When not to:* most of the time. If the data is simple records that are created, changed and read, a normal database is easier in every way. The costs are heavy. **Events are forever**, so changing their shape later means handling old and new versions side by side. **Mistakes are corrected by new events**, not by editing, so fixing a bad import is a careful exercise. **Deleting data is hard**: a log that never forgets clashes with a request to remove personal or confidential content, so sensitive content must be kept outside the log (by pointer, as in the claim check of Lesson [10.5](10-5-claim-check-and-asynchronous-request-reply.md)) where it can be deleted. **Replays get slow** as the log grows, so you add **snapshots** (saved states to start from). **Projections lag** behind the log. And the whole team must learn to think in events, which takes time.
- *How to recognise it on a diagram:* a box labelled "event log" or "event store", with append-only arrows in ("append event") and several arrows out to projections, often marked "replay" or "project".

![Event sourcing: ingestion appends change events to a log; projections, including a new vector index, are built by replaying it](../../.gitbook/assets/diagrams/m10-event-sourcing.png)

*The log is the truth; everything to its right can be rebuilt from it. A new embedding model gets a new index built by replay, side by side with the old one, before anyone switches over.*

**CQRS (command and query responsibility segregation).**

- *The problem:* writing data needs checks and a tidy structure where each fact lives once; reading it needs speed and a shape that matches each screen or search. One model that tries to do both does neither well.
- *The solution:* split them. **Commands** (requests to change something: "add this document", "change this access list") go to a **write model** that checks and stores them. **Queries** (requests to read: "find chunks about holiday policy that this person may see") go to one or more **read models**, shaped for those questions and kept up to date from the write side, usually by events. The two can live in different stores and scale separately.
- *When to use it:* reads and writes with very different shapes or volumes, or a read side that needs specialised stores (search, vectors).
- *When not to:* simple systems where one model serves both well. Costs: two models to build and keep in step; the read side lags the write side, which surprises people (they add a document and cannot find it yet); and more parts to run and monitor. Apply it to the part of a system that needs it, not to everything.
- *How to recognise it on a diagram:* two halves. Commands go into a write store; a sync or event arrow runs from it to one or more read stores; queries come only from the read stores.

The two are often paired, because an event log is a natural way to feed read models. But neither needs the other. You can have CQRS with an ordinary database on the write side, and an event log with only one projection.

## 2 · Why it matters

- **They change where the truth lives.** Decide early, on purpose, in the decision log; retrofitting either is a large project.
- **They are the most overused patterns in this module.** Both sound advanced, and assistants and articles recommend them freely. Most systems do not need event sourcing at all.
- **Our pipeline already has a CQRS shape.** The indexes are read models built from what ingestion writes. Naming it raises the right questions: how far behind may they be, and can they be rebuilt?
- **Rebuilds are a real need here.** When the embedding model changes, every vector must be recomputed. The question is how, not whether.

## 3 · In our pipeline

**CQRS: ingestion writes, retrieval reads.** The write model is the metadata store: sources, documents, versions, access lists and job status, kept tidy and checked. The read model is the vector index and keyword index, plus the chunk text, with each chunk carrying a copy of its document's access labels so that retrieval needs no join (Lesson [5.4](../m05-databases/5-4-denormalization-and-sql-tuning.md)). Questions only touch the read side. The design should say how far behind it may run (say, "searchable within 15 minutes"), show that lag on the dashboard, and treat access changes as urgent: because chunks carry copied labels, removing someone from a group must reach the read side fastest of all, or retrieval must also check the current access list.

**Event sourcing: a log of document-change events.** Suppose the ingestion side records every change as an event: added, changed (with the new version's hash and a pointer to the file in object storage), access changed, deleted. Now the team switches to a better embedding model. The old index cannot be reused: vectors from different models cannot be compared. With the log, the team builds a second index side by side: a rebuild worker replays the events, fetches each live document's file by its pointer, chunks and embeds it with the new model, and writes to the new index, while the old index keeps answering questions. When the new index has caught up, questions switch to it; the old one is kept a few days in case of trouble.

**Be honest about the choice.** A rebuild alone does not need event sourcing: a list of current documents from the metadata store, plus the files in object storage, is enough to re-embed everything. The log earns its cost only if you also want history: "what could this group find on the first of March?", an audit of every access change, or the index *as it was* at a past date. A common middle way is an ordinary metadata store plus a **change log** table written alongside it: most of the audit value, without making the log the only truth. And deletion must work: a deleted document's file and chunks must be truly removed, with the log keeping only the fact "document 812 deleted".

Questions to bring to the team:

- Do we need to answer questions about the past ("what could this person find on that date?"), or only about now?
- How do we plan to rebuild the index when the embedding model changes, and how long would it take?
- How far behind the metadata store may the indexes be, and how fast must an access change reach them?

## 4 · Try it

For each need, choose **event sourcing**, **CQRS**, **both**, or **neither (something simpler)**. Ten minutes.

1. Rebuild the vector index with a new embedding model.
2. Prove to an auditor exactly when a document became visible to a group, and who changed it.
3. A settings page where administrators change a source's schedule.
4. Searches run thousands of times an hour; documents change a few hundred times a day.
5. A person asks for a document to be removed completely, including its history.

**What you should see:** (1) Neither strictly: current documents plus stored files are enough; an event log helps only if you also want history. (2) Event sourcing, or at least a change log written with every access change. (3) Neither: ordinary records in the metadata store. (4) CQRS: a read side shaped and scaled for search, fed from the write side; the pipeline already works this way. (5) A warning, not a pattern: with event sourcing, the content must live outside the log so it can be deleted. If you chose event sourcing for (1) and (3), you chose the most expensive answer where a simple one works.

## 5 · Check yourself

1. In event sourcing, what is the truth? **The append-only log of events; the current state and every view are worked out by replaying it.**
2. Name three costs of event sourcing. **Any three of: events are permanent, so changing their shape is hard; mistakes need new events; deletion needs special design; replays get slow; projections lag; the team must learn to think in events.**
3. What does CQRS separate? **The model used for changes (commands) from the model or models used for reading (queries), often in different stores.**
4. What surprise does CQRS bring to users? **The read side lags the write side, so a change may not be visible straight away.**
5. Does rebuilding the index after a model change require event sourcing? **No: the current document list and the stored files are enough; event sourcing is worth it only if history or rebuilding as of a past date is also needed.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), record how the pipeline will rebuild its indexes when the embedding model changes, and whether that needs an event log, a change log or neither. State how far behind the metadata store the indexes may be, and how quickly an access change must reach them.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Event Sourcing pattern" and "CQRS pattern".
- Martin Fowler: "Event Sourcing" (2005) and "CQRS" (2011), including his warning that CQRS suits only some parts of some systems.
- Martin Kleppmann, *Designing Data-Intensive Applications* (2017): the chapter on stream processing, event logs and derived data.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A bank statement doesn't just say "balance, one thousand two hundred and forty". It lists every deposit and every payment since the account opened. The balance is what those lines add up to. Ask what the balance was on the third of March, and the bank adds up the lines until that date.

And the bank doesn't use one view of your money for every job. The teller's screen, the monthly statement, the fraud team's charts. All built from the same lines, each shaped for its reader.

Those are today's two patterns. Event sourcing, and CQRS.

[ pause ]

Event sourcing first.

Most systems store only the current state. A document changes, and its record is overwritten. The old version is gone, and so is the reason. You can't ask what the index contained last Tuesday.

Event sourcing stores each change as an event. A short record of something that happened, in the past tense. Document eight twelve added. Changed to version four. Access list changed. Deleted. Events go into a log that's only ever added to. Never edited. The current state is whatever you get by replaying the events in order. And other parts build their own views from the log. Those are called projections. Want a view built a new way? Replay the log into it from the start.

When is it worth it? When history is a real requirement. A full audit trail. Questions about the past.

And here I want to be honest. Most of the time, it isn't worth it. The costs are heavy. Events are forever, so changing their shape later is painful. Mistakes are fixed with new events, not by editing. Deleting data is hard, because the log never forgets, so sensitive content has to live outside it, where it can be removed. Replays get slow as the log grows. Views lag behind. And the whole team has to learn to think in events.

On a diagram, look for a box called event log, with arrows in that say append, and arrows out that say replay.

[ pause ]

Now CQRS. It stands for command and query responsibility segregation. A mouthful, for a simple idea.

The same data is used in two very different ways. Writing needs checks and a tidy structure. Reading needs speed, and a shape that fits each search or screen. One model that tries to do both does neither well.

So split them. Commands, requests to change something, go to a write model. Queries, requests to read, go to read models, shaped for those questions, and kept up to date from the write side.

The cost? Two models to keep in step. And the read side lags. Someone adds a document, searches for it, and it isn't there yet. That surprises people.

The two patterns are often paired, but neither needs the other.

[ pause ]

Here's the interesting part. Our pipeline already has a CQRS shape. The metadata store is the write model. Sources, documents, versions, access lists. The vector index and keyword index are read models. Questions only touch them. Naming it helps. How far behind may the indexes be? Say, fifteen minutes. And access changes must reach the read side fastest of all, because a person removed from a group must stop seeing those documents.

Now event sourcing. Suppose ingestion records every change as an event, each with a pointer to the file in object storage. Then the team switches to a better embedding model. Old vectors can't be compared with new ones, so every vector must be redone. With the log, a rebuild worker replays the events, fetches each document's file, embeds it with the new model, and fills a second index. The old index keeps answering. When the new one catches up, questions switch over.

But be honest about it. A rebuild alone doesn't need event sourcing. A list of current documents plus the stored files is enough. The log earns its cost only if you also want history. What could this person find on the first of March? Who changed this access list, and when? Many teams choose a middle way. A normal database, plus a change log written alongside it.

For your design document, write down how you'll rebuild the index when the model changes, and whether that needs a log at all.

[ pause ]

That's the last pattern lesson in this module. Seventeen patterns, with fancy names. Next, in the capsule, we'll see what happens when an AI assistant reaches for those names, and how to check that every label on your diagram has earned its place.

</details>
