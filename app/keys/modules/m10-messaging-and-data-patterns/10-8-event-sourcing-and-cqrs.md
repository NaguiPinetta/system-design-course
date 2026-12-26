# Key points · 10.8 Event sourcing and CQRS

## What this lesson covers
at: event sourcing (store every change as an event in a permanent log
**Event sourcing** (store every change as an event in a permanent log, derive current state from it) and **CQRS** (one model for changes, another for questions), with uses, costs and diagram signs, and why both add **real complexity**.

## The bank statement
at: A bank statement does not just say
The balance is **the sum of the lines**, and any past balance can be worked out. Teller screen, statement and fraud charts are all built from **the same lines**, each shaped for its reader.

## Overwritten history
at: most systems store only the current state
Most systems keep **only the current state**. A changed record is overwritten; the old version and the reason are gone. You cannot answer "what did the index contain **last Tuesday**?"

## Store every change
at: store each change as an **event**
Each change is an **event** in an **event log** that is only added to, never edited. Current state comes from **replaying** the events. **Projections** are views built from the log, rebuilt by replaying it from the start.

## When history is required
at: when history is a requirement, not a nice-to-have
Use it when **history is a requirement**: full audit trail, "as of" questions; when you'll rebuild derived data in new ways; when **the reason** for a change matters as much as its result.

## Usually, don't
at: If the data is simple records that are created, changed and read
**Most of the time, don't.** Events are forever; mistakes need new events; **deletion is hard**, so keep sensitive content outside the log by pointer; replays need **snapshots**; projections lag; the team must learn to think in events.

## Spot event sourcing
at: a box labelled "event log" or "event store"
A box labelled "event log" with **append-only** arrows in, and arrows out to projections marked "replay" or "project". The log is the truth; everything after it can be rebuilt.

![Event sourcing: ingestion appends change events to a log; projections, including a new vector index, are built by replaying it](../../.gitbook/assets/diagrams/m10-event-sourcing.png)

## Writing and reading want different shapes
at: writing data needs checks and a tidy structure
Writes need **checks and a tidy structure** where each fact lives once. Reads need **speed** and a shape matching each screen or search. One model trying both does neither well.

## Split commands from queries
at: Commands** (requests to change something
**Commands** go to a **write model** that checks and stores them. **Queries** go to **read models** shaped for them, updated from the write side, usually by events. They can scale separately.

## When CQRS fits
at: reads and writes with very different shapes or volumes
Use it when reads and writes differ greatly in **shape or volume**, or reads need specialised stores. Costs: two models, **a lagging read side** that surprises people, more parts. Apply it only where needed.

## Spot CQRS
at: two halves. Commands go into a write store
Two halves: commands into a write store, a sync arrow to read stores, queries only from read stores. Often paired with event sourcing, but **neither needs the other**.

## Why it matters
at: They change where the truth lives.
- **They change where the truth lives**; decide early.
- **The most overused patterns** in this module.
- **Our pipeline is already CQRS-shaped.**
- **Rebuilds are real:** a new embedding model means recomputing every vector.

## Ingestion writes, retrieval reads
at: The write model is the metadata store
The **metadata store** is the write model; the vector and keyword indexes are the read model, chunks carrying copied access labels. State the allowed lag (say **15 minutes**) and make **access changes** reach the read side fastest.

## Rebuild by replay
at: Now the team switches to a better embedding model.
Vectors from different models **cannot be compared**. A worker replays the events, re-embeds each live document into a **second index side by side**, while the old one answers. Then questions switch; the old index stays a few days.

## Be honest about the choice
at: A rebuild alone does not need event sourcing
The current document list plus stored files already allows a rebuild. The log earns its cost only for **history**. A middle way: a normal store plus a **change log** table. Deletion must truly remove files and chunks.

## Questions for the team
at: Do we need to answer questions about the past
Do we need **questions about the past**, or only now? How will we rebuild the index when the model changes? How far behind may indexes be, and how fast must **access changes** arrive?
