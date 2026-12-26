# Lesson 3.2 · The CAP theorem

**Covers:** what the CAP theorem says, what its three letters mean precisely, why the real choice is between consistency and availability *during a network partition*, what CP and AP systems do, the common misreadings, and a brief note on PACELC (the trade-off when nothing is broken). **Does not cover:** the different strengths of consistency between "strong" and "anything goes" (Lesson 3.3), or how replicas are kept and switched (Lessons 3.4 and 3.5).

## 1 · The idea

Go back to the two replicas from Lesson 3.1, and put them in two different buildings. A writer in building A updates a document. Replica A has the new version. The change is on its way to replica B through the network link between the buildings.

Then the link breaks. Someone cuts a cable, a router fails, a configuration change goes wrong. Both buildings are fine. Both replicas are running. They just cannot talk to each other. A reader in building B asks a question that needs that document.

Replica B has exactly two options:

1. **Refuse** (or wait): "I cannot confirm I have the latest version, so I will not answer." The reader gets an error or a spinner.
2. **Answer** with what it has: the old version. The reader gets a reply, but it is stale.

There is no third option. Replica B cannot know about a change it never received. This is the whole of the CAP theorem in one scene.

![Two panels: in CP, the cut-off replica refuses; in AP, it answers with possibly stale data](../../.gitbook/assets/diagrams/m03-cap-partition.png)

*The same broken link, two choices. A CP system protects correctness by refusing on the cut-off side; an AP system keeps answering and repairs the difference after the link heals.*

**The three letters.** The theorem, stated by Eric Brewer in 2000 and proved by Seth Gilbert and Nancy Lynch in 2002, talks about three properties of a system that keeps data on several machines:

- **C, consistency:** every read returns the most recent write (or an error). All copies behave as if there were only one. This is a strict meaning, stricter than everyday "consistent", and different from the C in database "ACID" transactions (Module 5).
- **A, availability:** every request that reaches a working machine gets a non-error reply, in reasonable time. Not "most requests": every one.
- **P, partition tolerance:** the system keeps working even when the network between machines loses or delays messages. A **network partition** is exactly that situation: machines are up, but some cannot reach others.

**What the theorem actually says.** It is often quoted as "pick two of three". That phrasing misleads. In any system spread over a network, partitions *will* happen sooner or later, so partition tolerance is not something you can decline. The accurate version is:

> **When a network partition happens, a system must choose between consistency and availability.**

When there is no partition, nothing forces the choice: a well-built system can be both consistent and available.

**CP and AP.** Systems are labelled by what they keep during a partition:

- **CP (consistency and partition tolerance):** on the side that cannot confirm it is current (usually the smaller group of machines, the "minority"), the system refuses reads and writes, or makes them wait. It never returns stale data, but some people get errors until the link heals. Choose CP when a wrong answer is worse than no answer.
- **AP (availability and partition tolerance):** every reachable machine keeps answering. Some answers may be stale, and both sides may even accept writes that later need to be reconciled (merged back together) once the link heals. Choose AP when no answer is worse than a slightly old one.

**Three common misreadings.**

- *"We can just choose CA."* Only if your data lives on one machine, or your network never fails. Neither is true for a replicated system.
- *"A system is either CP or AP, full stop."* Real systems make the choice per operation and often let you tune it. The same database can do a careful, consistent read for one request and a fast, possibly stale read for another.
- *"AP means inconsistent forever."* No: AP systems normally catch up once the partition heals. That is eventual consistency, the subject of Lesson 3.3.

**PACELC, briefly.** A later extension by Daniel Abadi adds the everyday case: *if there is a Partition, choose Availability or Consistency; Else, choose Latency or Consistency.* Even with a healthy network, waiting for every copy to confirm a write makes things slower. So the trade-off does not disappear when the network is fine; it just becomes a question of speed instead of errors.

## 2 · Why it matters

- **It tells you which question to ask.** "Is it consistent?" is too vague. "What does it do during a partition, and for which operations?" is a question a vendor or a team can answer precisely.
- **It turns a failure into a decision.** Network problems are certain over a long enough time. A design that has not chosen will behave unpredictably when they happen. A design that has chosen behaves the way you agreed.
- **It frees the normal case.** Because the choice only bites during a partition, you do not have to accept stale data or errors all the time. You decide what happens in the rare bad moment.
- **It explains product labels.** Databases and search engines describe themselves with CP and AP words, or with settings such as "read from primary" versus "read from any replica". Now those labels have a meaning.

## 3 · In our pipeline

Suppose our index or metadata store runs as two or more replicas, perhaps in two data centres or two cloud zones (separate parts of a cloud provider's region with their own power and network). Imagine the link between them fails for ten minutes.

- **The index (content search).** AP is the natural choice. A reader on the cut-off side gets answers from an index that may miss the last ten minutes of changes. Most people will never notice. When the link heals, the missing changes are applied.
- **The permission data (who may read what).** CP is the safer choice. If the cut-off side cannot confirm it has the latest access rules, it should refuse to serve documents whose access may have changed, or refuse to answer at all, rather than risk showing someone a document they lost access to.
- **The job queue and ingestion.** Writers on both sides could keep adding jobs (AP) if the queue can later merge them, or one side could stop accepting changes (CP). Either way, the design note should say which.

Questions to bring to the team:

- Do we run any store as more than one copy today? In one place or several?
- If the link between them failed for ten minutes, what would the chat do? Does anyone know?
- Which of our data could tolerate ten minutes of staleness, and which could not?

## 4 · Try it

Open [Lab 5 · Cut the network](lab-05-cut-the-network.md), or do this on paper. Two replicas, one writer near replica A, two readers (one near each replica). The writer changes a document from version 3 to version 4. Then the link is cut, and the writer makes one more change, to version 5.

1. In a CP system, what does each reader get while the link is down?
2. In an AP system, what does each reader get?
3. The link heals. What has to happen in each case?
4. Which would you choose for our content index, and which for permissions?

**What you should see:** (1) CP: the reader near A gets version 5. The reader near B gets an error or waits, because B cannot confirm it is current. (2) AP: the reader near A gets version 5; the reader near B gets version 4 (stale by one change), with no error. (3) CP: B catches up and starts answering again; nothing to merge, since B accepted no writes. AP: B receives version 5; if B had also accepted a write while cut off, the two versions must be reconciled by a rule (for example "latest timestamp wins"), which can lose a change. (4) The usual answer is AP for content and CP for permissions, as in section 3.

## 5 · Check yourself

1. State the CAP theorem accurately in one sentence. **When a network partition happens, a replicated system must choose between consistency and availability.**
2. What is a network partition? **A situation where machines are running but some cannot reach others over the network.**
3. Why is "pick any two of three" misleading? **Partitions will happen in any networked system, so partition tolerance is not optional; the real choice is C or A during a partition, and without a partition you can have both.**
4. What does a CP system do on the cut-off side? **It refuses or delays reads and writes it cannot confirm are current, so it never returns stale data.**
5. What does PACELC add? **That even without a partition there is a trade-off, between lower latency and stronger consistency.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), write one line per store: index, metadata store, permission data, job queue. For each, write "CP" or "AP" for what it should do during a partition, and why in a few words. If you do not know what it does today, write "unknown" and add it to section 10 (open questions).

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "CAP Theorem", "CP - Consistency + Partition Tolerance" and "AP - Availability + Partition Tolerance" nodes.
- Donne Martin, *The System Design Primer*: "CAP theorem".
- Eric Brewer, "CAP Twelve Years Later: How the 'Rules' Have Changed" (IEEE Computer, 2012).
- Seth Gilbert and Nancy Lynch, "Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services" (2002).
- Daniel Abadi, "Consistency Tradeoffs in Modern Distributed Database System Design" (IEEE Computer, 2012), which introduces PACELC.

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Let's take the two replicas from the last lesson and put them in two different buildings.

A writer in building A updates a document. Replica A now has the new version. The change is on its way to replica B, through the network link between the buildings.

And then the link breaks. Maybe someone cuts a cable. Maybe a router fails. Maybe a configuration change goes wrong. Both buildings are fine. Both replicas are running. They just can't talk to each other.

Now a reader in building B asks a question that needs that document.

[ pause ]

Replica B has exactly two options.

Option one: refuse. Or wait. "I can't confirm I have the latest version, so I won't answer." The reader gets an error, or a spinner.

Option two: answer with what it has. The old version. The reader gets a reply, but it's stale.

There is no third option. Replica B can't know about a change it never received. And that is the whole of the CAP theorem, in one scene.

[ pause ]

The theorem talks about three properties of a system that keeps data on several machines.

C is consistency. Every read returns the most recent write, or an error. All the copies behave as if there were only one. This is a strict meaning, stricter than how we use the word in everyday speech.

A is availability. Every request that reaches a working machine gets a proper reply, in reasonable time. Not most requests. Every one.

P is partition tolerance. The system keeps working even when the network between machines loses messages. A network partition is exactly the situation we just saw. The machines are up, but some can't reach others.

You will often hear CAP described as "pick any two of three". That is misleading. In any system spread over a network, partitions will happen sooner or later. You don't get to decline them. So the accurate version is this.

When a network partition happens, a system must choose between consistency and availability.

And when there is no partition, nothing forces that choice. A well-built system can be both consistent and available.

[ pause ]

Systems get labelled by what they keep during a partition.

A C P system keeps consistency. On the side that can't confirm it is current, usually the smaller group of machines, it refuses reads and writes, or makes them wait. It never returns stale data. But some people get errors until the link heals. You choose C P when a wrong answer is worse than no answer.

An A P system keeps availability. Every machine it can reach keeps answering. Some answers may be stale. Both sides might even accept changes, which then have to be merged back together once the link heals. You choose A P when no answer is worse than a slightly old one.

Three misreadings to watch out for.

First: "We'll just choose C A." That only works if your data lives on one machine, or your network never fails. Neither is true once you have replicas.

Second: "A system is either C P or A P, full stop." In practice, systems make the choice per operation, and often let you tune it. The same database can do a careful read for one request, and a fast, maybe stale read for another.

Third: "A P means inconsistent forever." No. A P systems normally catch up once the link heals. That idea is called eventual consistency, and it is the next lesson.

One more name, briefly. PACELC. It says: if there is a partition, choose availability or consistency. Else, choose latency or consistency. Even on a healthy network, waiting for every copy to confirm a change makes things slower. So the trade-off never fully disappears. It just turns into a question of speed.

[ pause ]

So what does this mean for our pipeline? Suppose our index runs as two copies, in two separate zones, and the link between them fails for ten minutes.

For content search, A P is the natural choice. A reader on the cut-off side might miss the last ten minutes of changes. Most people will never notice. When the link heals, the missing changes are applied.

For permissions, who may read what, C P is the safer choice. If the cut-off side can't confirm it has the latest access rules, it should refuse, rather than risk showing someone a document they just lost access to.

Same pipeline, same partition, two different choices. That is normal. The mistake is not choosing at all, and finding out what your system does on the day the link actually breaks.

Here is a question for your team. If the link between our copies failed for ten minutes, what would the chat do? If nobody knows, that is your first open question.

Next, we look at the space between strong consistency and no promises at all: weak, eventual and strong consistency.

</details>
