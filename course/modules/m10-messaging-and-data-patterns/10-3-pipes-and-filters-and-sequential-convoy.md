# Lesson 10.3 · Pipes and filters, sequential convoy

**Covers:** pipes and filters (a job split into independent steps joined by queues) and sequential convoy (order within a group, groups in parallel), each with its problem, solution, uses, costs and diagram signs, shown on ingestion and on edits to one document. **Does not cover:** queues and competing workers (Lesson [10.1](10-1-queue-based-load-leveling-and-competing-consumers.md)), making steps safe to repeat (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)), who controls the order of steps (Lesson [10.4](10-4-choreography-and-scheduler-agent-supervisor.md)), or passing large data between steps (Lesson [10.5](10-5-claim-check-and-asynchronous-request-reply.md)).

## 1 · The idea

A laundry has a washer, a dryer and a folding table, with baskets in between. Washing takes forty minutes, drying an hour, folding ten minutes. When the dryer becomes the hold-up, the owner buys a second dryer, not a second everything. When a dryer breaks, the wet baskets wait; nothing already washed is lost. And if a customer wants shirts pressed, a pressing station slots in after drying without touching the washers.

**Pipes and filters**

- *The problem.* A job with several steps is written as one program. To speed up the slowest step you must copy the whole program; a crash in the last step means redoing the first ones; changing one step means redeploying all of them.
- *The solution.* Split the job into **filters**: each takes an input, does one transformation and passes on an output. Connect them with **pipes**, usually queues. Each filter runs as its own set of workers and knows only its input and output.
- *What is new here.* Each filter is a competing-consumers pool of its own (Lesson 10.1), so the patterns stack: every pipe is a small load leveler, and every filter scales on its own. Because a pipe is a queue, a filter that fails leaves its input waiting, not lost. And the pipe usually carries a reference (document id and version) while the text itself waits in shared storage, because queues are poor at carrying large items (Lesson 10.5).
- *When to use it.* Steps that differ in cost or in what they need (one calls a paid outside service, another needs a lot of memory); steps that several flows could share or that you expect to swap.
- *When not to.* When the steps are tiny and fast, the queues between them cost more than the work. When the job must be all or nothing (every step succeeds, or no trace remains), splitting makes that harder; Lesson 10.4 deals with undoing half-done work. When the person is waiting for the result, every pipe adds delay. The costs: more parts to run and watch, a correlation id needed to follow one document through every step, every filter made safe to repeat, and intermediate results to store and clean up.
- *How to recognise it on a diagram.* A row of boxes named with verbs (fetch, clean, chunk), joined by queues or arrows that all point one way. If each box has its own number of copies, the designer is using the pattern on purpose.

![One big ingestion worker must be copied whole and redoes everything after a crash; split into five filters joined by queues, only the slow embedding step gets extra copies](../../.gitbook/assets/diagrams/m10-pipes-filters.png)

*Top: one program, so every step scales and fails together. Bottom: five filters joined by queues; only the slowest step has extra copies.*

**Sequential convoy**

- *The problem.* Some messages must be handled in order, but competing consumers break order (Lesson 10.1). Strict order across the whole queue would mean a single worker, which is slow. Usually, though, order matters only *within a group*: the messages about one document, one person, one account.
- *The solution.* Give each message a **group key**, such as the document id. The queue hands out the messages of one group in order, to one consumer at a time; different groups go to different consumers in parallel. Each group is a convoy of vehicles that must stay in line, while many convoys travel side by side. Queues call these groups different names: sessions, message groups or partitions.
- *When to use it.* When the order of steps for one thing changes the outcome: created, then edited, then deleted.
- *When not to.* When order can be made not to matter: a version number on each message, plus a rule that an older version never overwrites a newer one (Lesson 7.5), often gives the right result more simply. When one group is far busier than the rest (a **hot key**): its messages go one at a time. The costs: less parallel work, and a message that keeps failing blocks its whole group, so retry limits and the dead-letter queue matter even more (Lesson [7.6](../m07-asynchronism/7-6-putting-it-together.md)).
- *How to recognise it on a diagram.* A queue labelled "ordered by document id", "session" or "partition key", or a note such as "in order per document". If you see "in order" with no group named, ask: in order for what?

**Together.** In a pipes-and-filters design, order is easy to lose at every pipe. If order matters per document, every filter must respect the same group key, or a version check must sit at the end.

## 2 · Why it matters

- **The slow step decides the speed.** Pipes and filters lets you spend money only on that step.
- **Failures stay small and change gets cheaper.** A broken step pauses only its part of the line; a new chunking method replaces one filter, not the whole program.
- **Order bugs are quiet and serious.** A deleted document that comes back because two messages swapped places is a leak, and nothing crashes to warn you.

## 3 · In our pipeline

**Ingestion as pipes and filters.** The document path from Lesson 0.4 is already a line of steps; the pattern makes each one separate:

1. **Fetch** gets the raw file from the source.
2. **Clean** turns it into plain text, without menus, headers and footers.
3. **Chunk** splits the text into passages.
4. **Embed** turns each passage into numbers through the embedding service: usually the slowest and costliest step, so it gets the most copies.
5. **Index** writes passages to the vector store and keyword index and updates the metadata store.

Gains: when the embedding service is slow, fetching and cleaning keep working and the queue before Embed grows. A new chunking method means re-running Chunk, Embed and Index from the stored clean text, without fetching every source again. A new source type needs only its own fetch and clean filters. The price: four queues to watch, a place to keep the intermediate text, and a document id carried through every step so that "where is my edit?" has an answer.

**Edits in order: a sequential convoy.** Picture document 42: created at 9:00, edited at 9:01, deleted at 9:02. Three messages, three workers. If the delete is processed first and the create last, the document is back in the index although it was deleted. Grouping messages by document id keeps the three in line; other documents are processed in parallel alongside.

A good design often uses both defences. Every message carries the document's version, and Index refuses to write anything older than what it holds (Lesson 7.5); a delete leaves a short record saying "deleted at version 3", so that a late "created" cannot bring it back. The convoy then only needs to cover steps where the sequence itself matters, and many designs find they do not need it at all.

Questions to bring to the team:

- Which ingestion steps are separate today, and which are inside one program?
- If the chunking method changed tomorrow, which steps would have to run again?
- What stops an older version of a document from overwriting a newer one?

## 4 · Try it

Two workers share one queue. These messages arrive in this order:

| # | Document | Action |
|---|---|---|
| 1 | A | created |
| 2 | B | created |
| 3 | A | edited |
| 4 | A | deleted |
| 5 | C | created |
| 6 | B | edited |

Ten minutes:

1. Without grouping, find an order the two workers could finish these in that leaves a wrong index.
2. With grouping by document id, which messages must wait for which?
3. Could both workers stay busy?
4. What would version numbers alone give you here?

**What you should see:** (1) For example: worker 1 is slow on message 1 while worker 2 finishes 3 and 4; worker 1 then finishes 1, and document A is in the index although it was deleted. Or message 6 finishes before 2, and B shows its first version. (2) 3 waits for 1, and 4 waits for 3 (group A); 6 waits for 2 (group B); 5 waits for nothing. (3) Mostly: one worker takes group A, the other B and C. But A has three messages in a row, so it may still be working when B and C are done: a small hot key. (4) With "never write an older version" and a delete record, a late "created" for A and the late first version of B are refused: the right result without ordering, though the refused work still runs before being thrown away.

## 5 · Check yourself

1. What is a filter, and what is a pipe? **A filter is a step that takes an input, does one transformation and passes on the output; a pipe is the connection between filters, usually a queue.**
2. Give two benefits of pipes and filters. **Only the slow step gets extra copies; a failed step leaves its input waiting instead of redoing earlier steps; steps can be replaced or reused.**
3. When is pipes and filters a poor choice? **When the steps are tiny, so queues cost more than the work; when the job must be all or nothing; or when a person waits for the result and every pipe adds delay.**
4. What does a sequential convoy keep in order, and what does it allow to run in parallel? **Messages within one group, such as one document, stay in order; different groups are handled in parallel.**
5. What is often a simpler alternative to a sequential convoy? **A version number on each message and a rule that an older version never overwrites a newer one, with a record for deletes.**

## 6 · Design note

In section 5 of your design document, draw the document path as filters and pipes. For each filter, write what it reads, what it writes, how many copies run and what happens to its input if it fails. Then write whether any messages must stay in order, the group key, and what protects against an older version arriving late.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Pipes and Filters pattern" and "Sequential Convoy pattern".
- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns* (Addison-Wesley, 2003): "Pipes and Filters", "Message Sequence" and "Resequencer".
- Lesson 7.5 of this course, for versions and safe repetition.

All text and examples in this lesson are original. Numbers and times are examples.

</details>

<details>

<summary>Video script</summary>

Think of a laundry. A washer, a dryer, a folding table, and baskets in between. Washing takes forty minutes. Drying takes an hour. Folding takes ten.

When the dryer becomes the hold-up, the owner buys a second dryer. Not a second everything. When a dryer breaks, the wet baskets wait. Nothing already washed is lost. And if customers want shirts pressed, a pressing station slots in after drying, without touching the washers.

[ pause ]

That's pipes and filters.

The problem: a job with several steps is written as one program. To speed up the slowest step, you have to copy the whole program. A crash in the last step means redoing the first ones. And changing one step means testing all of them.

The solution: split the job into filters. Each filter takes an input, does one thing, and passes on an output. Connect them with pipes, which are usually queues. Each filter runs as its own group of workers.

Notice how this stacks on last lessons. Every pipe is a small queue that levels the load. Every filter is its own pool of competing workers. So each step scales on its own. And if a step fails, its input just waits in the pipe.

One detail. The pipe usually carries a reference, like a document number and version. The text itself waits in shared storage. Queues are bad at carrying big things. We'll give that trick its own name in lesson ten point five.

When not to use it? When the steps are tiny, the queues cost more than the work. When a person is waiting, every pipe adds delay. And when the job must be all or nothing, splitting it makes that harder.

On a diagram, look for a row of boxes named with verbs. Fetch, clean, chunk. Arrows all pointing one way, with queues between them.

[ pause ]

In our pipeline, ingestion is the perfect fit. Fetch gets the file. Clean turns it into plain text. Chunk splits it into passages. Embed turns each passage into numbers. Index writes them to the vector store and the keyword index.

Embed is usually the slowest and costliest step. So it gets the most copies. And if we change how we chunk, we re-run chunk, embed and index from the stored clean text. We don't fetch every source again.

And when the embedding service has a slow afternoon, fetch and clean keep going. The queue in front of embed grows, and drains again later. Nothing upstream notices. A new kind of source, say spreadsheets, only needs its own fetch and clean steps, and then joins the same line.

The price: four queues to watch, somewhere to keep the text between steps, and a document id carried all the way through, so someone can answer "where's my edit?"

[ pause ]

Now the second pattern. Sequential convoy.

Here's the problem. Competing workers break order. Picture document forty-two. Created at nine o'clock. Edited a minute later. Deleted a minute after that. Three messages, three workers. If the delete finishes first and the create finishes last, the document is back in the index. Even though someone deleted it.

Making the whole queue strictly ordered would mean one worker. Far too slow. But order only matters within a group. All the messages about one document.

So the solution: give each message a group key, like the document id. The queue hands out one group's messages in order, to one worker at a time. Different groups run side by side. Picture several convoys of trucks. Each convoy stays in line. But many convoys drive at once.

The costs? Less parallel work. If one document gets a flood of edits, its messages still go one at a time. That's a hot key. And if one message keeps failing, its whole group is stuck behind it. So retry limits and the dead-letter queue matter even more.

[ pause ]

And here's the honest part. Often you don't need a convoy at all. Put a version number on every message. Let the index refuse anything older than what it holds. And when a document is deleted, keep a short note saying so. Then a late "created" message is simply refused. Right answer, no ordering.

Use the convoy for steps where the sequence itself really matters. And on a diagram, if you see "in order" with no group named, ask: in order for what?

For your design document, draw the document path as filters and pipes, with copies per filter, and write down what stops an old version from overwriting a new one.

Next: who decides what happens next in a workflow. Everyone reacting on their own, or someone in charge.

</details>
