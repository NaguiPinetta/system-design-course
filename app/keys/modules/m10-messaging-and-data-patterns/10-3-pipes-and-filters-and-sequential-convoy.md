# Key points · 10.3 Pipes and filters, sequential convoy

## What this lesson covers
at: pipes and filters (a job split into independent steps joined by queues)
**Pipes and filters** (independent steps joined by queues) and **sequential convoy** (order within a group, groups in parallel), shown on ingestion and on edits to one document.

## The laundry
at: A laundry has a washer, a dryer and a folding table
When the dryer is the hold-up, buy **a second dryer**, not a second everything. A broken dryer leaves wet baskets waiting, nothing lost. A pressing station **slots in** without touching the washers.

## One program, many steps
at: A job with several steps is written as one program
Speeding the slowest step means copying the whole program; a crash means redoing early steps. Split it into **filters**, each doing one transformation, joined by **pipes**, usually queues.

## The patterns stack
at: Each filter is a competing-consumers pool of its own
Each filter is its own **competing-consumers pool**; each pipe is a small load leveler. A failed filter leaves its input **waiting, not lost**. Pipes carry a reference; the text waits in shared storage.

## When pipes and filters fit
at: Steps that differ in cost or in what they need
Use it when steps **differ in cost or needs** (a paid outside service, lots of memory), or when flows could share them or you expect to **swap** them.

## When they do not
at: When the steps are tiny and fast
Not for tiny steps, **all-or-nothing** jobs, or a waiting person. Costs: more parts, a **correlation id** through every step, filters safe to repeat, and intermediate results to store.

## Spot pipes and filters
at: A row of boxes named with verbs
A row of boxes named with **verbs** (fetch, clean, chunk) with arrows pointing one way. **Each box with its own number of copies** means the pattern is used on purpose.

![One big ingestion worker must be copied whole and redoes everything after a crash; split into five filters joined by queues, only the slow embedding step gets extra copies](../../.gitbook/assets/diagrams/m10-pipes-filters.png)

## Order within a group
at: Some messages must be handled in order
Competing consumers break order, and **one worker** is slow. But order usually matters only **within a group**: one document, one person, one account.

## Convoys side by side
at: Give each message a **group key**
Each message gets a **group key**, such as the document id. One group's messages go in order to one consumer; groups run **in parallel**. Called sessions, message groups or partitions. Use it when order changes the outcome.

## When a convoy is not needed
at: When order can be made not to matter
A **version number** plus "older never overwrites newer" is often simpler. A **hot key** goes one at a time. A failing message **blocks its whole group**, so retry limits matter more.

## Spot a convoy
at: A queue labelled "ordered by document id"
"Ordered by document id", "session" or "partition key". "In order" with no group named? Ask: **in order for what?** With pipes and filters, every filter needs **the same group key**, or a version check at the end.

## Why it matters
at: The slow step decides the speed.
- **The slow step decides the speed**; pay only for it.
- **Failures stay small**, change gets cheaper.
- **Order bugs are quiet:** a deleted document coming back is a leak.

## Ingestion in five filters
at: gets the raw file from the source
**Fetch** the raw file, **Clean** it to plain text, **Chunk** it into passages, **Embed** each passage, **Index** it. Embed is usually slowest and costliest, so it gets **the most copies**.

## What the split buys
at: when the embedding service is slow, fetching and cleaning keep working
A slow embedding service doesn't stop fetching. A new chunking method reruns from **stored clean text**. A new source needs only its own filters. Price: four queues, intermediate text, and a document id everywhere.

## Delete, then create
at: Picture document 42: created at 9:00
Created, edited, deleted: three messages, three workers. If the create runs last, **the deleted document returns**. Grouping by document id keeps them in line.

## Versions as a second defence
at: A good design often uses both defences.
Index refuses anything **older than what it holds**, and a delete leaves a record "deleted at version 3". Then the convoy covers only steps where sequence matters, and **often isn't needed at all**.

## Questions for the team
at: Which ingestion steps are separate today
Which ingestion steps are separate today, and which sit inside one program? What reruns if chunking changes? What stops **an older version** overwriting a newer one?
