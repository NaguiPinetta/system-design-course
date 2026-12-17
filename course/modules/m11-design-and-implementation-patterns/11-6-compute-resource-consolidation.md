# Lesson 11.6 · Compute resource consolidation

**Covers:** compute resource consolidation (running several small jobs or services on one shared compute unit instead of giving each its own): the problem, the solution, when to use it, when not to, how to spot it on a diagram, and how to group jobs so that one does not starve the others. **Does not cover:** the noisy neighbor antipattern itself and how to detect it (Lesson [8.4](../m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md)), adding more copies of one service to handle more load (Lesson [4.5](../m04-handling-traffic/4-5-horizontal-scaling.md)), or measuring cost per part of the system (Lesson [9.4](../m09-monitoring/9-4-usage-monitoring.md)).

## 1 · The idea

A small town can give every club its own building: one hall for the choir, one for the chess club, one for the book group. Each building is empty most of the week, and each needs heating, a caretaker and a key holder. Or the town can build one community centre with a booking sheet. The choir meets on Monday, chess on Wednesday, books on Friday. Far less heating, one caretaker. The catch arrives when the choir rehearses for a concert and wants the hall every evening.

A **compute unit** is whatever runs your code: a virtual machine, a container host, a cluster of machines, or a serverless function plan. Each one has a cost even when idle, and each one must be patched, watched and kept running.

- *The problem:* a pipeline grows small jobs one at a time, and each gets its own compute unit because that was the simplest way to deploy it. Soon there are a dozen units, most of them busy for a few minutes a day and idle for the rest. You pay for all that idle time, and every unit needs updates, monitoring and alerts of its own (Module [9](../m09-monitoring/README.md)).
- *The solution:* group jobs that fit together onto one shared compute unit, so that its capacity is used most of the day. The jobs stay separate pieces of code, each with its own schedule, logs and alerts; they simply share a host. Good groupings combine jobs that are busy at different times, need similar resources, change at a similar pace, and can tolerate each other's failures.
- *When to use it:* many small or occasional jobs; low average use of each unit; a monitoring and patching burden that grows with the number of units; jobs with similar security needs and owners.
- *When not to:* jobs whose load is large or unpredictable, jobs that must scale independently, jobs where any delay is felt by people, and jobs with very different security needs. Consolidation always has costs. **Contention**: jobs compete for the same processor, memory, disk and network, and one heavy job becomes a noisy neighbor for the rest. **Shared fate**: if the host goes down, or one job fills its memory or disk, every job on it stops together. **Coupled scaling**: you can only add capacity for the whole group, not for the one job that needs it. **Coupled releases**: restarting the host for one job's update interrupts the others.
- *How to recognise it on a diagram:* one compute box (a zone or a host) containing several smaller job boxes, often each with its own schedule written next to it. The opposite, one box per job, each in its own host, is a dedicated layout. Many real diagrams show both: a shared host for the small jobs, dedicated ones for the heavy and the sensitive.

The pattern is a **trade of efficiency against isolation**. Consolidation saves money and operations work. Separation protects each job from the others. The skill lies in choosing which jobs can safely share.

## 2 · Why it matters

- **Idle capacity is the quietest cost in a pipeline.** A unit that is busy for twenty minutes a night is paid for all twenty-four hours. Ten of them add up, and nobody notices because none of them is broken.
- **Every unit is a job for someone.** Each needs patches, health checks, alerts and an owner. Fewer units means fewer things to forget.
- **Grouping badly creates outages.** Put a heavy, bursty job next to a latency-sensitive one and you have built the noisy neighbor of Lesson [8.4](../m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md) on purpose. The failure looks random until someone notices it lines up with the heavy job's schedule.
- **The decision is easy to revisit.** Unlike most patterns, consolidation is mainly about where code runs, not how it is written. Jobs can move onto or off a shared host as their needs change, if they were built as separate pieces.

## 3 · In our pipeline

Say the pipeline has grown these jobs, each on its own small virtual machine (example timings):

| Job | When it runs | Example busy time | Needs |
|---|---|---|---|
| Change detector for small sources | every 15 minutes | 1 minute each time | Light; reads source lists |
| Dashboard refresh (materialized view, Lesson [10.7](../m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md)) | every 5 minutes | 20 seconds | Light; reads metadata store |
| Old-file clean-up | nightly at 04:00 | 10 minutes | Light; deletes from object storage |
| Broken-link checker | weekly | 30 minutes | Light; network |
| Freshness report | daily at 07:00 | 2 minutes | Light; reads metadata store |
| Embedding workers | all day, bursty | most of the day | Heavy; many model calls |
| Question service | all day, people waiting | always | Latency-sensitive |

The first five are a textbook case for consolidation. Together they keep one small unit busy a few minutes an hour, they need similar resources, the same team owns them, and none of them is waited on by a person. Moving them onto one shared "housekeeping" unit replaces five machines with one, and five sets of patches and alerts with one.

The last two are textbook cases *against*. The embedding workers have heavy, bursty load that must scale on its own, by adding workers when the queue grows. The question service has people waiting on every request. Put either on the shared unit and the first big import would slow the dashboard refresh, or worse, a runaway clean-up job that fills the disk would stop people getting answers.

Three guard rails make the housekeeping unit safe. Each job gets a **limit** on processor and memory, so one cannot take everything. Each job keeps its **own logs, metrics and alerts**, so a failing job is visible by name rather than as "the housekeeping box is slow". And jobs that must not overlap, such as two clean-up runs, still need the overlap guard from Lesson [7.4](../m07-asynchronism/7-4-background-jobs.md).

Questions to bring to the team:

- How many compute units does the pipeline run, and how busy is each one on an average day?
- Which jobs share a host today, and has one ever slowed the others down?
- If the shared host failed, which jobs would stop, and who would notice first?

## 4 · Try it

Here are five pairs. For each, decide: **share a unit** or **keep apart**, and give the main reason. Ten minutes.

1. The dashboard refresh job and the freshness report.
2. The question service and the weekly full re-import of all sources.
3. The old-file clean-up and the broken-link checker.
4. The embedding workers and the dashboard refresh.
5. A job that reads only public documents and a job that holds the keys to change access permissions.

**What you should see:** (1) Share: both light, short, run at different times, same owner. (2) Keep apart: a heavy, long job beside the path where people wait is the classic noisy neighbor. (3) Share: both light and occasional. (4) Keep apart: the workers' bursts would delay the refresh, and they need to scale on their own. (5) Keep apart: very different security needs; a weakness in the first should not expose the second's keys. If you answered "share" for (4) because both are "background work", notice that background is not the test. Load, timing, scaling and security are.

## 5 · Check yourself

1. What problem does compute resource consolidation solve? **Many small jobs each on their own compute unit, mostly idle, each paid for and maintained separately.**
2. Name three costs of consolidating. **Contention (one job becomes a noisy neighbor), shared fate (one failure stops all), coupled scaling, and coupled releases.**
3. What makes two jobs good neighbours on one unit? **They are busy at different times, need similar resources, change at a similar pace, have similar security needs, and neither has people waiting on it.**
4. Why should the question service not share a unit with the housekeeping jobs? **People wait on every request, so any contention from a heavy or runaway job is felt directly.**
5. What three guard rails make a shared unit safer? **A resource limit per job, separate logs, metrics and alerts per job, and the usual overlap guard for scheduled jobs.**

## 6 · Design note

In section 6 of your design document (deep dives), list every job and service with where it runs today, how busy it is, and who waits on it. Propose which ones share a compute unit and which stay apart, with one sentence of reason for each, and name the limit that stops any shared job from starving the others.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Compute Resource Consolidation pattern".
- Microsoft Azure Architecture Center, antipatterns: "Noisy Neighbor antipattern" (the risk this pattern must manage).
- Microsoft Azure Architecture Center: "Bulkhead pattern" (isolating parts so one failure does not spread; Module 12).

All text and examples in this lesson are original. Jobs, timings and numbers are examples.

</details>

<details>

<summary>Video script</summary>

Picture a small town that gives every club its own building. One hall for the choir. One for the chess club. One for the book group. Each building sits empty most of the week. And each one needs heating, a caretaker, and someone with the key.

Or the town builds one community centre, with a booking sheet. Choir on Monday. Chess on Wednesday. Books on Friday. Far less heating. One caretaker.

The catch comes when the choir has a concert, and wants the hall every evening.

That's this lesson. Compute resource consolidation.

[ pause ]

First, a word. A compute unit is whatever runs your code. A virtual machine. A container host. A cluster. Each one costs money even when it's idle. And each one has to be patched, watched, and kept running.

Here's the problem. A pipeline grows small jobs one at a time. Each one gets its own compute unit, because that was the easiest way to deploy it. Soon there are a dozen. Most are busy a few minutes a day, and idle the rest. You pay for all that idle time. And every unit needs its own updates, its own monitoring, its own alerts.

The solution is the community centre. Group jobs that fit together onto one shared unit, so its capacity gets used through the day. The jobs stay separate pieces of code. Each keeps its own schedule, its own logs, its own alerts. They just share a host.

[ pause ]

So what makes jobs good neighbours? They're busy at different times. They need similar resources. They change at a similar pace. They have similar security needs. And nobody is sitting there waiting on them.

When not to consolidate? When a job's load is large or unpredictable. When it has to scale on its own. When people feel every delay. When security needs are very different.

And it always costs something. Contention: jobs fight over the same processor, memory, disk and network. One heavy job becomes the noisy neighbour from lesson eight point four. Shared fate: if the host goes down, or one job fills the disk, everything on it stops together. Coupled scaling: you can only add capacity for the whole group. And coupled releases: restarting for one job's update interrupts the rest.

On a diagram, you'll see one compute box with several small job boxes inside it, each with a schedule next to it. Real diagrams often show both. A shared host for the small jobs. Dedicated ones for the heavy and the sensitive.

So the pattern is really a trade. Efficiency against isolation.

[ pause ]

In our pipeline, say we've grown these jobs, each on its own small machine. A change detector for small sources, every fifteen minutes. A dashboard refresh, every five minutes. A clean-up of old files, every night. A broken-link checker, once a week. A freshness report, every morning.

Each one is light. Each runs for seconds or minutes. The same team owns them. Nobody waits on any of them. Together they'd keep one small machine busy a few minutes an hour. That's a textbook case. Put them on one shared housekeeping unit. Five machines become one. Five sets of patches and alerts become one.

Now the embedding workers, and the question service. Textbook cases against. The workers have heavy, bursty load, and they need to scale on their own, adding workers when the queue grows. The question service has people waiting on every request. Put either one on the shared unit, and the first big import slows the dashboard. Or worse, a runaway clean-up fills the disk, and people stop getting answers.

[ pause ]

Three guard rails make the shared unit safe. A limit on processor and memory for each job, so one can't take everything. Separate logs, metrics and alerts for each job, so a failure shows up by name. And the usual guard against two runs of the same job overlapping.

And here's some good news. Unlike most patterns, this one is mostly about where code runs, not how it's written. So you can change your mind. If one housekeeping job grows heavy, move it out to its own unit. If a dedicated job turns out to be tiny, move it in. That only works if each job was built as a separate piece in the first place.

Notice that "it's background work" is not the test. Load, timing, scaling and security are.

For your design document, list every job, where it runs, how busy it is, and who waits on it. Then say which ones share, which stay apart, and why.

Next: three copies of a scheduler, and a nightly re-index that must start exactly once. How do they agree who's in charge?

</details>
