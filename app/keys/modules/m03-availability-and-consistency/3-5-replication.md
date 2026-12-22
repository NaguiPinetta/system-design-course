# Key points · 3.5 Replication: one leader or several

## What this lesson covers
at: what replication is, primary-replica replication (one leader)
What **replication** is, primary-replica (one leader) versus multi-primary (several), synchronous versus asynchronous copying, replication lag, and how conflicting changes are resolved.

## One conductor or several
at: A choir learns a new song.
**One conductor:** one source of changes, so everyone sings the same; if she is out, nobody may change the song.

**Several conductors:** faster, but two may change the same bar differently.

## What replication means
at: means keeping copies of the same data on several machines
**Replication** keeps copies of the same data on several machines and copies every change from one to the others. The two choir arrangements are its two main shapes.

## One leader
at: One machine, the **primary** (or leader), accepts all
The **primary** takes all writes and sends changes, in order, to **replicas** that serve reads. One order means no conflicts, and more replicas serve more reads. If the primary fails, a replica is **promoted**.

## Several leaders
at: Two or more machines accept writes, and each sends
Two or more machines accept writes and share changes. Writes survive one failure and writers use a nearby primary. The hard part is **conflicts**. Older documents say master-slave and master-master.

## When is a write done
at: Separate from the shape is the *timing*
Besides the shape, there is the **timing**: when does the primary tell the writer "done"? The answer is synchronous or asynchronous copying, and it decides what can be lost.

## Synchronous or asynchronous
at: only after the replica (or a chosen number of replicas)
**Synchronous:** after a replica confirms. Nothing lost, but writes wait or stall.

**Asynchronous:** at once. Fast, but the last changes can be lost and reads stale. Many systems mix both.

## Replication lag
at: With asynchronous copying, the delay between a change
**Replication lag** is the delay before a change reaches a replica: usually a fraction of a second, longer when busy or slow. Reading a replica means reading data behind by the lag: **eventual consistency** from inside.

## Resolving conflicts
at: Resolving conflicts in multi-primary.
- **Last writer wins:** simple, but one change is silently lost.
- **Merge:** keep both tags.
- **Ask a person:** safe, slow.
- **Avoid conflicts:** route each item's writes to one primary.

## Failover and stale reads
at: Replication is what makes failover possible.
A standby is only as good as the data copied to it; sync or async decides the **recovery point**. Reading from replicas quietly adds **stale reads**, so say which reads may go there.

## Multi-primary costs, shared vocabulary
at: Multi-primary is powerful and expensive.
Multi-primary removes the single writer at the cost of conflicts. Choose it **for a reason**, not by default. Words like "read replica" and "synchronous commit" appear in every product.

## Metadata store and index
at: Writes (status updates, settings, access rules copied
**Metadata store:** one primary; the permission check reads the primary or a synchronous replica. **Index:** ingestion is the only writer, many replicas serve search, and **lag adds to freshness delay**.

## Single primary is enough
at: Our writes come from one ingestion process
Writes come from one ingestion process, so a single primary with replicas usually suffices. The index can be rebuilt from **sources**; the metadata store may not, so it deserves the most care.

## Questions for the team
at: Which of our stores have replicas today?
Which stores have replicas, synchronous or asynchronous? Do any reads go to replicas, and could they be stale? What is the lag on a normal day and a busy day?
