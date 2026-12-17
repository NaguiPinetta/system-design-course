# Key points · 5.2 Database replication

## What this lesson covers
at: using read replicas to handle more reads
Using **read replicas** for more reads, which reads may go to them, what **replication lag** looks like to people, and the fixes: reading your own writes, and reads that never go backwards.

## Replicas to serve more reads
at: This one looks at the other reason teams add replicas
One **primary** takes every write and copies each change to replicas, usually a moment later. Besides protection against failure, replicas can **serve more reads**.

## Reads outnumber writes
at: Most systems read far more than they write.
A dashboard is opened hundreds of times per status change. Replicas with a full copy multiply reading capacity. Used this way, each is a **read replica**.

![Writes go to the primary, which copies changes to read replicas; reads that must be current go to the primary, others go to a replica](../../.gitbook/assets/diagrams/m05-read-replicas.png)

## Reads only, not writes
at: Every replica must apply every write
Replicas add **reading capacity, not writing capacity**. If the primary can't keep up with writes, that needs the splitting of Lesson 5.3. Each replica is a full copy, so storage costs grow.

## Lag seen from outside
at: a replica is always slightly behind the primary
A replica is always slightly behind: the **replication lag**. Usually a fraction of a second; under heavy load or after a big batch, **seconds or minutes**. Readers see the data as it was, lag ago.

## Three ways people notice
at: An administrator pauses a source. The page reloads
- **Not there:** a paused source still shows running.
- **Back in time:** "indexed" turns back to "processing".
- **Should be gone:** a removed permission still applies. That one is a **leak**.

Each fix has a cost; designs mix them.

## Read your own writes
at: A person always sees their own changes
A person always sees **their own changes**. Send their reads to the primary for a short window, send editable things to the primary, or read only from a replica that has reached their last write's **position**.

## Never go backwards
at: Keep each person on the same replica for a session
**Monotonic reads**: keep each person on the **same replica** for a session, so they never jump from a newer copy to an older one. If it fails, they may see one jump.

## Route by need
at: Decide, read by read, whether it may be stale.
Decide read by read. **Permission checks** and anything a decision depends on go to the primary or a synchronous replica. Dashboards, listings and reports go to replicas.

## Watch the lag
at: Measure it, alert when it passes a limit
Measure lag, alert past a limit, and stop using a replica far behind. **Ten minutes behind is worse than no replica.** For each kind of read, the design must say **how old** the data may be.

## Cheap, but views change
at: Read replicas are the cheapest way to handle more reads.
Replicas are the **cheapest** first scaling step: just more copies. But before them every read was current; after, some aren't. People notice before the dashboards do.

## Busy hours and permissions
at: Lag grows exactly when things are busy.
A big re-index makes replicas fall behind just when pressure is highest. And the **access check** is the one read that must never be served old: stale permissions are a **security issue**.

## Where each read goes
at: Our example metadata store has one primary and two read replicas
- **Dashboards, listings:** replicas, with a "last updated" time.
- **An admin's own changes:** read your own writes.
- **Permission check:** the primary or a synchronous replica.

## Workers and re-indexing nights
at: Ingestion workers checking "is this document already processed?"
A worker's "already processed?" check can use a replica only if the **queue** prevents duplicates. During a full re-index, send metadata reads to the primary, or slow the writes so replicas keep up.

## The index has replicas too
at: The same thinking applies to the **index** itself
The **index** often has replicas; their lag adds to the freshness delay. Ask: which reads go to replicas, what is the lag normally and during a re-index, and do people see their changes at once?
