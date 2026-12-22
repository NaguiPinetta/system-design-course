# Lesson 3.5 · Replication: one leader or several

**Covers:** what replication is, primary-replica replication (one leader), multi-primary replication (several leaders), synchronous versus asynchronous copying, replication lag, and how conflicting changes are resolved. **Does not cover:** splitting data across machines so each holds only part of it (sharding, Module 5), backups (Module 12), or the failover switch itself (Lesson 3.4).

## 1 · The idea

A choir learns a new song. There are two ways to teach it.

- **One conductor.** Only the conductor decides changes to the arrangement. She tells the section leaders, who tell their singers. Everyone ends up singing the same version, because there is only one source of changes. If the conductor is out, nobody may change the song until a new conductor is chosen.
- **Several conductors.** Each section has its own leader who may change the arrangement. Faster, and nothing stops if one leader is out. But two leaders may change the same bar in different ways on the same evening, and someone must decide which version the choir sings.

**Replication** means keeping copies of the same data on several machines, and copying every change from one to the others. The two choir arrangements are its two main shapes.

**Primary-replica replication** (also called **leader-follower**). One machine, the **primary** (or leader), accepts all the writes. It sends each change to one or more **replicas** (or followers), which apply the changes in the same order. Replicas can serve reads, which spreads the reading load; they never accept writes directly.

- Simple to reason about: there is one order of changes, decided in one place, so there are no conflicts.
- Good for read-heavy work: add replicas to serve more reads.
- If the primary fails, writes stop until a replica is **promoted** to be the new primary. That promotion is the failover from Lesson 3.4, with all its risks (lost recent changes, split brain).

**Multi-primary replication** (also called multi-leader). Two or more machines accept writes, and each sends its changes to the others.

- Writes keep working if one primary fails, and writers in different places can each write to a nearby primary.
- The hard part is **conflicts**: two primaries accept different changes to the same item before hearing about each other. Someone has to decide the result.
- Used when write availability across locations matters more than simplicity.

*Older documents, including some well-known references, call these **master-slave** and **master-master** replication. The ideas are the same; this course uses the current terms.*

**Synchronous or asynchronous copying.** Separate from the shape is the *timing*: when does the primary tell the writer "done"?

- **Synchronous:** only after the replica (or a chosen number of replicas) has confirmed it has the change. Nothing confirmed is lost if the primary dies. But every write waits for the slowest confirming replica, and if that replica is unreachable, writes stall. This is the consistency choice.
- **Asynchronous:** as soon as the primary has the change; replicas catch up shortly after. Fast, and writes continue when a replica is down. But if the primary dies, the last changes that had not yet reached a replica are lost, and reads from replicas may be stale. This is the availability choice.

Many systems mix them: one replica synchronous (so at least one copy is always current), the others asynchronous.

**Replication lag.** With asynchronous copying, the delay between a change on the primary and the same change on a replica is the **replication lag**. It is usually a fraction of a second, but it grows when a replica is busy or the network is slow. Reading from a replica means reading data that is behind by the lag. This is eventual consistency (Lesson 3.3) seen from inside.

**Resolving conflicts in multi-primary.** Common rules, each with a cost:

- **Last writer wins:** keep the change with the latest timestamp. Simple, but the other change is silently lost, and clocks on different machines never agree perfectly.
- **Merge:** combine both changes when the data allows it (for example, two people each added a different tag: keep both tags).
- **Ask a person:** keep both versions and flag the conflict for review. Safe, slow.
- **Avoid conflicts:** route all writes for one item to one primary, so each item effectively has a single leader.

## 2 · Why it matters

- **Replication is what makes failover possible.** A standby is only as good as the data copied to it. Synchronous or asynchronous copying decides the recovery point.
- **Reading from replicas is a consistency decision.** Spreading reads over replicas is a common way to handle more traffic, and it quietly introduces stale reads. The design should say which reads may go to replicas.
- **Multi-primary is powerful and expensive.** It removes the single writer, at the cost of conflicts that someone must design for. Choose it for a reason, not by default.
- **The vocabulary is in every product.** "Primary", "replica", "read replica", "replication lag", "synchronous commit": these appear in every database and search product's settings. Knowing what they mean lets you ask the right questions.

## 3 · In our pipeline

- **Metadata store: primary-replica.** Writes (status updates, settings, access rules copied from sources) go to one primary. A replica provides failover and can serve reads that tolerate a little lag. Reads that must be current, such as the permission check, should go to the primary or to a synchronously updated replica.
- **Index: one writer, several readers.** Ingestion is the only writer. Search traffic can be served by several index replicas. Replication lag here just adds to the freshness delay from Lesson 3.3, so it should be measured and included in the freshness requirement.
- **Multi-primary is rarely needed here.** Our writes come from one ingestion process, not from people in many places editing the same data. A single primary with replicas is usually enough. Multi-primary might come up only if the pipeline must keep accepting changes in two regions during a regional outage.
- **Sources are the deepest backup.** The index can always be rebuilt from the sources. The metadata store may hold data that cannot be rebuilt, so its replication deserves the most care.

Questions to bring to the team:

- Which of our stores have replicas today? Synchronous or asynchronous?
- Do any reads go to replicas? Which ones, and could they be stale?
- What is the replication lag on a normal day, and on a busy day?

## 4 · Try it

A primary and two replicas, copying asynchronously, with an example lag of about 2 seconds. Work through the timeline. About ten minutes.

- At 10:00:00 an editor removes a document's access for the sales team. The primary applies it at once.
- At 10:00:01 a salesperson asks a question. Their read goes to replica 1.
- At 10:00:03 the primary crashes. Replica 2 had received every change up to 10:00:00.5; replica 1 had received everything up to 10:00:01.

1. What did the salesperson's question see at 10:00:01?
2. Which replica should be promoted, and why?
3. What changes, if any, were lost?
4. What design change would have prevented the problem in step 1?

**What you should see:** (1) With about 2 seconds of lag, replica 1 at 10:00:01 only had changes up to about 9:59:59, so it did not yet have the access change: the salesperson could have received an answer using the document. (2) Replica 1: it has more of the primary's changes (up to 10:00:01 versus 10:00:00.5). (3) Any changes the primary accepted between 10:00:01 and 10:00:03 are lost, because no replica received them. That is the recovery point of asynchronous copying. (4) Send permission checks to the primary (or a synchronous replica), never to a lagging replica. Content reads can stay on replicas.

## 5 · Check yourself

1. In primary-replica replication, which machine accepts writes? **Only the primary (leader); replicas apply its changes and may serve reads.**
2. What is the main difficulty of multi-primary replication? **Conflicts: two primaries can accept different changes to the same item, and a rule is needed to decide the result.**
3. What does synchronous copying protect against, and what does it cost? **It prevents losing confirmed changes if the primary dies; it makes every write wait for replica confirmation and can stall writes if a replica is unreachable.**
4. What is replication lag? **The delay between a change on the primary and the same change appearing on a replica.**
5. Why is "last writer wins" risky? **The other change is silently discarded, and machine clocks never agree perfectly, so "latest" may be wrong.**

## 6 · Design note

In section 5 of your design document (design), mark each store as primary-replica, multi-primary or single copy, and synchronous or asynchronous. In section 7 (decisions and trade-offs), write which reads are allowed to go to replicas and which must go to the primary.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Replication" node under availability patterns.
- Donne Martin, *The System Design Primer*: "Replication" (described there with the older master-slave and master-master terms).
- Martin Kleppmann, *Designing Data-Intensive Applications* (O'Reilly, 2017), chapter 5, "Replication".
- Microsoft Azure Architecture Center: guidance on data replication and the "Leader Election pattern".

All text and examples in this lesson are original. Times are examples.

</details>

<details>

<summary>Video script</summary>

Imagine a choir learning a new song. There are two ways to teach it.

In the first, there's one conductor. Only she decides changes to the arrangement. She tells the section leaders, and they tell their singers. Everyone ends up singing the same version, because changes only come from one place. But if the conductor is out, nobody may change the song until a new conductor is chosen.

In the second, each section has its own leader, and any of them may change the arrangement. It's faster, and nothing stops if one leader is away. But two leaders might change the same bar in different ways on the same evening. And someone has to decide which version the choir sings.

That's replication. Keeping copies of the same data on several machines, and copying every change from one to the others. And those are its two main shapes.

[ pause ]

The first shape is primary-replica, also called leader-follower. One machine, the primary, accepts all the writes. It sends each change to the replicas, which apply them in the same order. Replicas can answer reads, which spreads the load. But they never accept writes directly.

It's simple to reason about. There's one order of changes, decided in one place, so there are no conflicts. And it's good when you have lots of reads: just add replicas.

The weak spot? If the primary fails, writes stop until a replica is promoted to be the new primary. That's the failover from the last lesson, with all its risks.

The second shape is multi-primary. Two or more machines accept writes, and each sends its changes to the others. Writes keep working if one primary fails. Writers in different places can each use a nearby primary. But now you have conflicts. Two primaries can accept different changes to the same item before they hear about each other.

A quick note on words. Older documents call these master-slave and master-master replication. The ideas are the same. This course uses the current terms.

[ pause ]

Separate from the shape is the timing. When does the primary tell the writer "done"?

With synchronous copying, it waits until a replica confirms it has the change. Nothing confirmed is ever lost if the primary dies. But every write waits for that replica, and if the replica is unreachable, writes stall. That's the consistency choice.

With asynchronous copying, the primary says "done" straight away, and replicas catch up shortly after. It's fast, and writes carry on when a replica is down. But if the primary dies, the last few changes that hadn't reached a replica are gone. And reads from replicas may be a little behind. That's the availability choice.

Many systems mix the two. One replica synchronous, so at least one copy is always current. The rest asynchronous.

That delay, between a change on the primary and the same change on a replica, is called replication lag. Usually a fraction of a second. But it grows when a replica is busy, or the network is slow. Reading from a replica means reading data that's behind by the lag. It's eventual consistency, seen from the inside.

[ pause ]

What about conflicts in multi-primary? There are a few common rules.

Last writer wins: keep the change with the latest timestamp. Simple, but the other change is silently lost. And clocks on different machines never agree perfectly.

Merge: combine both changes, when the data allows. Two people each added a different tag? Keep both.

Ask a person: keep both versions, and flag them for review. Safe, but slow.

Or avoid conflicts altogether, by sending all writes for one item to the same primary.

[ pause ]

So what fits our pipeline?

For the metadata store, primary-replica. Writes go to one primary. A replica gives us failover, and can answer reads that tolerate a little lag. But reads that must be current, like the permission check, should go to the primary.

Here's why that matters. Picture an editor removing the sales team's access to a document at ten o'clock. One second later, a salesperson asks a question, and their read goes to a replica that's two seconds behind. That replica might not have the change yet. The salesperson could get an answer built from the very document they just lost access to.

For the index, there's one writer, ingestion, and many readers. Several index replicas can serve search. Their lag simply adds to the freshness delay, so measure it, and include it in your freshness requirement.

And multi-primary? Rarely needed here. Our writes come from one ingestion process, not from people editing the same data in many places.

One more thought. The index can always be rebuilt from the sources. The metadata store might hold data that exists nowhere else. So that's where replication deserves the most care.

A question for your team: do any of our reads go to replicas today? Which ones? And could they be stale?

Next, we put numbers on all of this. Availability in numbers: what ninety-nine point nine percent really means.

</details>
