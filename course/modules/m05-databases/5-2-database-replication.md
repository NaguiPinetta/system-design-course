# Lesson 5.2 · Database replication

**Covers:** using read replicas to handle more reads, deciding which reads may go to a replica, what replication lag looks like to the people using the system, and the fixes for "I just changed it and it is not there": reading your own writes, and reads that never go backwards. **Does not cover:** the basics of primary-replica and multi-primary replication, or synchronous versus asynchronous copying ([Lesson 3.5](../m03-availability-and-consistency/3-5-replication.md), which this lesson builds on), promoting a replica after a failure (Lesson 3.4), or splitting data across machines (Lesson 5.3).

## 1 · The idea

[Lesson 3.5](../m03-availability-and-consistency/3-5-replication.md) introduced replication: one **primary** accepts every write and copies each change to **replicas**, usually a moment later (asynchronously). That lesson looked at replication as protection against failure. This one looks at the other reason teams add replicas: **to serve more reads**.

Most systems read far more than they write. A dashboard is opened hundreds of times for every status change. Every question someone asks reads several records; the pipeline writes each record once. One database machine can only answer so many reads per second. Adding replicas that each hold a full copy, and sending reads to them, multiplies the reading capacity. A replica used this way is called a **read replica**.

![Writes go to the primary, which copies changes to read replicas; reads that must be current go to the primary, others go to a replica](../../.gitbook/assets/diagrams/m05-read-replicas.png)

*Every write goes to the one primary. Reads that must be current go there too; reads that can be a moment old go to a replica.*

**What read replicas do not fix.** Every replica must apply every write, so replicas add reading capacity, not writing capacity. If the primary cannot keep up with writes, more replicas make no difference; that problem needs the splitting of Lesson 5.3. And every replica is a full copy, so storage costs grow with each one.

**Replication lag, seen from the outside.** Because copying is asynchronous, a replica is always slightly behind the primary: the **replication lag** from Lesson 3.5. Usually that is a fraction of a second. Under heavy load, or after a big batch of writes, it can grow to seconds or minutes. A reader on a replica sees the data as it was, lag ago. Most of the time nobody notices. Three situations make people notice:

1. **"I just changed it and it is not there."** An administrator pauses a source. The page reloads and reads from a replica that has not received the change yet. The source still shows as running. The administrator pauses it again, or files a bug.
2. **"It went back in time."** Someone refreshes a page twice. The first read goes to a replica that is nearly current; the second goes to one that is further behind. A document that showed "indexed" now shows "processing".
3. **"It answered with something that should be gone."** A permission is removed on the primary, and a question answered from a lagging replica still uses the old permission. This one is not just confusing; it is a leak.

**The fixes.** Each has a cost, and a design usually mixes them.

- **Read your own writes** (also called read-after-write consistency). A person always sees their own changes, even if others see them a moment later. Common ways to do it:
  - After a person writes, send *their* reads to the primary for a short window, say the next ten seconds.
  - Send reads of things a person can edit (their own settings, the sources they manage) to the primary; send everything else to replicas.
  - Remember the position of the person's last write (most databases number their changes in order), and only read from a replica that has reached that position; otherwise wait or use the primary.
- **Monotonic reads** (reads that never go backwards). Keep each person on the same replica for a session, so they never jump from a newer copy to an older one. If that replica fails, they move, and may see one jump.
- **Route by need.** Decide, read by read, whether it may be stale. Permission checks, and anything a decision depends on, go to the primary (or to a replica that is copied synchronously, Lesson 3.5). Dashboards, listings and reports go to replicas.
- **Watch the lag.** Measure it, alert when it passes a limit, and stop sending reads to a replica that is far behind. A replica that is ten minutes behind is worse than no replica.

The common thread: **the design must say, for each kind of read, how old the data may be.** "Any replica is fine" is a decision, and it should be made on purpose.

## 2 · Why it matters

- **Read replicas are the cheapest way to handle more reads.** No change to how data is organised; just more copies. That is why they are usually the first scaling step for a database.
- **They quietly change what people see.** Before replicas, every read was current. After, some reads are not. The system did not break, but its behaviour changed, and the people using it will notice before the dashboards do.
- **Lag grows exactly when things are busy.** A big re-index writes millions of changes, the replicas fall behind, and stale reads appear during the very hours the system is under most pressure.
- **Stale permission checks are a security issue.** Of all the reads in a knowledge pipeline, the access check is the one that must never be served old.

## 3 · In our pipeline

Our example metadata store has one primary and two read replicas, copied asynchronously. Here is where reads could go, as an example of the reasoning:

- **Status dashboards and source listings:** replicas. They are read often, and a few seconds of lag is acceptable, as long as the page says when it was last updated.
- **An administrator's own changes** (pausing a source, changing a schedule): read your own writes. After an administrator saves, their next reads for that source go to the primary for a short window, so the page shows what they just did.
- **The permission check at question time:** the primary, or a synchronously copied replica. A removed permission must take effect at once.
- **Ingestion workers checking "is this document already processed?":** this depends on the work. If two workers could pick the same document, a stale answer means duplicate work; if the queue already prevents that (Module 7), a replica is fine.
- **Re-indexing nights:** a full re-index writes a status change for every document, and replica lag may climb. Either send all metadata reads to the primary during re-indexing, or slow the writes so the replicas keep up.

The same thinking applies to the **index** itself, which often has replicas too: lag there adds to the freshness delay from Lesson 3.3.

Questions to bring to the team:

- Do any of our reads go to replicas? Which ones, and has anyone checked how stale they can be?
- What is the replication lag on a normal day, and during a full re-index?
- After someone changes a setting, do they see the change at once?

## 4 · Try it

Ten minutes, on paper. Example setup: one primary, two replicas. Replica A is normally 1 second behind; Replica B is 5 seconds behind tonight because of a re-index. The system sends each read to a random replica.

- 21:00:00 An administrator pauses the "Old wiki" source. The primary applies it at once.
- 21:00:02 The administrator's page reloads.
- 21:00:03 They reload again.
- 21:00:04 A question arrives from someone whose access to "Old wiki" was removed at 20:59:58.

1. What might the administrator see at 21:00:02, and at 21:00:03?
2. What could the question at 21:00:04 return?
3. Give one fix for each problem.

**What you should see:** (1) At 21:00:02, Replica A has changes up to 21:00:01, so it shows "paused"; Replica B has changes only up to 20:59:57, so it shows "running". With random routing, the administrator may see "paused" and then "running" a second later: a read that went backwards. (2) Replica B at 21:00:04 has changes up to 20:59:59, so it has the access removal; Replica A has it too. This time the question is safe, but only by one second of luck: had the removal happened at 21:00:00, Replica B would not have it. (3) For the administrator: read your own writes (their reads go to the primary for a short window), or keep them on one replica. For the permission check: always read the primary, and do not rely on lag being small.

## 5 · Check yourself

1. What does adding read replicas increase, and what does it not? **It increases how many reads the system can serve; it does not increase write capacity, because every replica applies every write.**
2. What is read-your-own-writes consistency? **A guarantee that a person always sees their own changes immediately, even if other people see them a little later.**
3. Give one way to provide it. **Send a person's reads to the primary for a short window after they write (or only read from a replica that has reached the position of their last write).**
4. What are monotonic reads, and how are they usually provided? **Reads that never show older data than a previous read; usually by keeping each person on the same replica.**
5. Why must the permission check not use a lagging replica? **Because a removed permission would still be applied for the length of the lag, letting someone see what they should not.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), list the main reads of the metadata store: dashboards, listings, settings pages, the permission check, the "already processed?" check. For each, write "primary" or "replica" and the most staleness it may tolerate (for example "none", "a few seconds", "a minute"). Add the lag you would alert on.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Replication" node and the "Databases" section.
- Donne Martin, *The System Design Primer*: "Master-slave replication" under "Relational database management system" (described there with the older terms; this course says primary and replica).
- Martin Kleppmann, *Designing Data-Intensive Applications* (O'Reilly, 2017), chapter 5, section "Problems with Replication Lag".
- Microsoft Azure Architecture Center: "Data partitioning guidance" and guidance on read replicas for managed databases.

All text and examples in this lesson are original. Times and lags are examples.

</details>

<details>

<summary>Video script</summary>

In module three, we met replication. One primary database accepts every write, and copies each change to replicas, usually a moment later. Back then, we were thinking about failures. If the primary dies, a replica takes over.

Today we look at the other reason teams add replicas. Reading.

[ pause ]

Most systems read far more than they write. A status dashboard gets opened hundreds of times for every change it shows. Every question someone asks reads several records, but the pipeline writes each record just once.

One database machine can only answer so many reads per second. So you add replicas, each with a full copy, and you send reads to them. Two replicas, roughly three times the reading capacity. A replica used like this is called a read replica.

It's the cheapest scaling step there is. You don't reorganise any data. You just add copies.

But notice what it does not fix. Every replica has to apply every write. So replicas add reading capacity, never writing capacity. If the primary can't keep up with writes, more replicas won't help. That needs the splitting we see in the next lesson.

[ pause ]

Now the surprise. Copying is asynchronous, so a replica is always a little behind. That's replication lag. Usually a fraction of a second. But under heavy load, or during a big batch of writes, it can grow to seconds, even minutes.

Most of the time nobody notices. Here are three times they do.

One. An administrator pauses a source. The page reloads, the read goes to a replica that hasn't got the change yet, and the source still says running. I just changed it, and it's not there.

Two. Someone refreshes twice. The first read hits a replica that's nearly current. The second hits one that's further behind. A document that said indexed now says processing. It went back in time.

Three. A permission is removed on the primary. A question is answered from a lagging replica that still has the old permission. That one isn't just confusing. It's a leak.

[ pause ]

So what do we do about it? There are a few fixes, and most designs mix them.

The first is called read your own writes. The idea is simple. You always see your own changes, even if other people see them a moment later. One way: after someone saves something, send their reads to the primary for a short while, say ten seconds. Another way: anything a person can edit, like their own settings, is always read from the primary. A third way: remember where in the stream of changes their last write was, and only read from a replica that has caught up to that point.

The second fix is reads that never go backwards. Keep each person on the same replica for their whole session. They may see slightly old data, but never older than what they saw a moment ago.

The third fix is the most important. Route each read by what it needs. Permission checks, and anything a decision depends on, go to the primary. Dashboards and listings go to replicas.

And the fourth: watch the lag. Measure it, alert on it, and stop sending reads to a replica that's far behind. A replica ten minutes behind is worse than no replica at all.

[ pause ]

Here's the uncomfortable part. Lag grows exactly when things are busy. Picture a full re-index at night. Every document gets a status change. Millions of writes. The replicas fall behind, and stale reads appear during the very hours the system is under the most pressure. So for those nights, either send metadata reads to the primary, or slow the writes so the replicas keep up.

[ pause ]

In our pipeline, the example looks like this. Dashboards and source listings read from replicas, and the page says when it was last updated. An administrator's own changes use read your own writes. And the permission check at question time always reads the primary. A removed permission must take effect at once.

For your design document, list the main reads of the metadata store. For each one, write primary or replica, and how old the data may be. None, a few seconds, a minute. Then write the lag you'd alert on.

The big idea of this lesson: any replica is fine is a decision. Make it on purpose.

Next, we hit the wall replicas can't fix: too much data, or too many writes, for one machine. The answer is to split the data. Sharding and federation.

</details>
