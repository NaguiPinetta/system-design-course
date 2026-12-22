# Lesson 11.7 · Leader election

**Covers:** leader election (letting several identical copies of a service agree that exactly one of them is in charge of a task): the problem, the solution with leases, what happens when the leader dies or only freezes, when not to use it, how to spot it on a diagram, and when a simple lock or a queue does the job better. **Does not cover:** failover between a main server and its standby (Lesson [3.4](../m03-availability-and-consistency/3-4-failover.md)), the leader that a replicated database uses to accept writes (Lesson [3.5](../m03-availability-and-consistency/3-5-replication.md)), or making a job safe to run twice (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)).

## 1 · The idea

Three night-shift guards share a building. Someone must lock the front door at midnight, exactly once: not zero times, and not three guards fumbling at the same lock. So the building keeps one torch on a hook by the door. Whoever holds the torch does the midnight round. If that guard falls ill, the torch goes back on the hook and another guard takes it. The torch is the leadership.

- *The problem:* for availability, you run several identical copies of a service (Lesson [4.5](../m04-handling-traffic/4-5-horizontal-scaling.md)), so that one crashing does not stop the work. That suits answering questions, but not tasks that must happen once: starting the nightly re-index, sending the daily report, deciding which worker gets which source. Three copies of a scheduler each see "02:00, start the re-index", and the pipeline re-indexes everything three times, at triple the cost, with three runs fighting over the same rate limits.
- *The solution:* the copies hold an **election**. All of them are candidates; one becomes the **leader** and does the once-only work; the others are **followers** that stay ready. The usual mechanism is a **lease**: a record in a shared, reliable store that says "copy B is leader until 02:00:30". The store must support an all-or-nothing "write this only if nobody holds it" step, so two copies can never both win. The leader **renews** its lease well before it runs out, say every 10 seconds for a 30-second lease. Followers keep checking; if the lease runs out without renewal, the first follower to claim it becomes the new leader.
- *When to use it:* several copies must exist for availability, and some task must still be done by one of them at a time; coordination work that cannot be split up; jobs where running twice is expensive or harmful.
- *When not to:* when the work can be split among all copies (use a queue with competing consumers instead, Lesson [10.1](../m10-messaging-and-data-patterns/10-1-queue-based-load-leveling-and-competing-consumers.md)); when a missed run is acceptable and one copy is enough; when a platform feature already guarantees a single run. Even where it fits, it costs something. The leader can become a bottleneck. The lease store becomes something every copy depends on. And there is always a gap: when the leader dies, nothing happens until its lease expires.
- *How to recognise it on a diagram:* several identical boxes (often drawn stacked, labelled "×3"), one highlighted as "leader", all with arrows to a small shared store labelled "lease" or "lock", and only the leader with an arrow onward to the work it starts.

**What happens when the leader dies.** If the leader crashes, it stops renewing. Within one lease length (30 seconds in the example) the lease expires, a follower claims it, and that follower now owns the task. Any work the old leader had half-done must be picked up again, which is why the task should record its progress and be safe to repeat.

**The harder case: a leader that only freezes.** Suppose the leader pauses for a minute (an overloaded machine, a network blip). Its lease expires, another copy takes over, and then the old leader wakes up still *believing* it is in charge. For a moment there are two leaders: the split brain of Lesson [3.4](../m03-availability-and-consistency/3-4-failover.md). Two guards stop it doing harm. First, every new lease comes with a number that only goes up (a **fencing token**: lease 42, then 43), and the store or queue that receives the leader's work refuses anything carrying an older number. Second, the work itself is idempotent (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)): starting "re-index for 8 December" twice produces one re-index.

![Leader election with a lease: three scheduler copies, one lease in a shared store, only the holder starts the nightly re-index](../../.gitbook/assets/diagrams/m11-leader-election.png)

*Copy B holds the lease and renews it; copies A and C try, are refused, and keep watching. Only B starts the re-index, stamped with its lease number so a stale leader can be refused. Times and numbers are examples.*

## 2 · Why it matters

- **High availability creates the problem.** The moment you run a second copy for safety, every "do this once" task becomes "do this twice" unless something decides otherwise.
- **Doubled work is rarely harmless here.** A doubled re-index doubles embedding cost and can hit provider limits mid-run.
- **The failure cases are the design.** Electing a leader on a good day is easy. What matters is what happens when the leader crashes, freezes or loses the network, and how long the task waits meanwhile.
- **It is often more than you need.** Many once-only tasks need something far smaller, described next.

## 3 · In our pipeline

The scheduler runs as three copies (A, B and C) so that a single crash does not skip the nightly re-index. Leadership uses a lease in the metadata store, which already supports an all-or-nothing write.

1. At start-up, each copy tries to write "leader = me, until now + 30 seconds". B succeeds and receives lease number 42; A and C are refused and check again every 10 seconds.
2. B renews every 10 seconds. At 02:00 it puts one message on the job queue: "re-index, run for 8 December, lease 42".
3. The re-index job records "run for 8 December started", and refuses a second start for the same date. Work done by an older lease number than the latest seen is rejected.
4. At 02:07 B's machine fails. By about 02:07:30 its lease has expired; C claims it as lease 43. C sees the run for 8 December is already recorded, so it does not start another; the job queue keeps the run going (Lesson [7.6](../m07-asynchronism/7-6-putting-it-together.md)).

Monitoring watches the election itself (Lesson [9.1](../m09-monitoring/9-1-health-and-availability-monitoring.md)): an alert if no copy has held the lease for more than a minute, and a chart of leader changes, because frequent changes mean an unhealthy copy or a lease that is too short.

**When a lock or a queue is simpler.** Ask what the leader actually does. If the only once-only task is "start the nightly run", you may not need a standing leader at all:

- **A lock per run.** Every copy, at 02:00, tries to create the record "run for 8 December". The store lets only the first succeed; the others see it exists and skip. No renewal, no followers, and the date makes it safe to repeat. This is the overlap guard from Lesson [7.4](../m07-asynchronism/7-4-background-jobs.md), grown up.
- **A queue.** If the work can be split into many jobs (one per source, or per batch of documents), put them on a queue and let any number of workers take them. Nobody needs to be in charge; the queue hands each job to one worker.
- **One copy plus a restart.** If a missed night is acceptable and the platform restarts a crashed scheduler within minutes, a single copy is the simplest design of all.

Use a full election when the leader has *ongoing* duties: watching the sources all day, assigning work, keeping a plan in memory.

Questions to bring to the team:

- Which tasks in the pipeline must happen exactly once, and what runs them today?
- How many copies of the scheduler run, and what stops them all starting the same job?

## 4 · Try it

Here are five tasks. For each, decide: **leader election**, **a lock per run**, **a queue** or **nothing special**. Ten minutes.

1. Start the nightly re-index at 02:00, with three scheduler copies running.
2. Embed 40,000 changed documents as fast as the provider allows.
3. All day long, watch every source for changes and assign each source to one worker.
4. Answer people's questions.
5. Send the weekly freshness report by email every Monday.

**What you should see:** (1) A lock per run is enough; election also works but is more than needed. (2) A queue with competing consumers: the work splits, so nobody needs to lead. (3) Leader election: an ongoing coordination duty that one copy must own, with followers ready to take over. (4) Nothing special: any copy can answer any question. (5) A lock per run, keyed by the week, so the report goes out once even if two copies wake up. If you chose election for (2), notice that a leader would become the bottleneck for work that every worker could share.

## 5 · Check yourself

1. Why does running three copies of a scheduler create a problem? **Each copy sees the same schedule, so once-only tasks such as the nightly re-index start three times.**
2. What is a lease, and why must it be renewed? **A record in a shared store saying who is leader until a given time; renewal proves the leader is alive, and expiry lets a follower take over if it is not.**
3. What happens in the gap after a leader crashes? **Nothing, until its lease expires; then a follower claims the lease and takes over the task, picking up any half-done work.**
4. How do you stop a frozen old leader doing harm when it wakes up? **A fencing token that only goes up, so the old leader's stale number is refused, and work that is safe to repeat.**
5. When is a lock per run simpler than leader election? **When the only once-only task is a single scheduled start; the first copy to create the run record wins and the others skip, with no ongoing leader.**

## 6 · Design note

In section 6 of your design document (deep dives), list every task that must happen exactly once. For each, say which mechanism ensures it (leader election, a lock per run, a queue or a single copy), how long the task may wait after a crash, and what makes a second start harmless.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Leader Election pattern".
- Martin Kleppmann, *Designing Data-Intensive Applications* (2017), chapters 8 and 9: leases, process pauses and fencing tokens.
- Microsoft Azure Architecture Center: "Background jobs" guidance, on coordinating scheduled tasks across copies.

All text and examples in this lesson are original. Times, dates and numbers are examples.

</details>

<details>

<summary>Video script</summary>

Three night guards share a building. Someone has to lock the front door at midnight. Exactly once. Not zero times. And not three guards fumbling at the same lock.

So the building keeps one torch on a hook by the door. Whoever holds the torch does the midnight round. If that guard falls ill, the torch goes back on the hook, and another guard takes it.

That torch is leadership. And this lesson is leader election.

[ pause ]

Here's the problem. For availability, you run several identical copies of a service. If one crashes, the others carry on. That's perfect for answering questions, where any copy can serve anyone.

But some tasks must happen once. Start the nightly re-index. Send the daily report. Decide which worker gets which source. Run three copies of a scheduler, and at two in the morning, all three see "start the re-index". Now you re-index everything three times. Triple the cost. Three runs fighting over the same limits.

[ pause ]

The solution is an election. All copies are candidates. One becomes the leader, and does the once-only work. The others are followers, ready to step in.

The usual tool is a lease. It's a record in a shared, reliable store that says, copy B is leader until two o'clock and thirty seconds. The store must allow an all-or-nothing step. Write this, only if nobody holds it. So two copies can never both win.

The leader renews its lease well before it runs out. Say every ten seconds, for a thirty-second lease. The followers keep checking. If the lease runs out without being renewed, the first follower to claim it becomes the new leader.

[ pause ]

So what happens when the leader dies? It stops renewing. Within one lease length, thirty seconds here, the lease expires. A follower claims it, and takes over. Anything the old leader had half done has to be picked up again. So the task should record its progress, and be safe to repeat.

Now the harder case. The leader doesn't die. It freezes. For a minute, maybe the machine is overloaded. Its lease expires. Someone else takes over. Then the old leader wakes up, still believing it's in charge. Two leaders. The split brain from lesson three point four.

Two guards stop the damage. First, every new lease comes with a number that only goes up. Lease forty-two, then forty-three. That's called a fencing token. Whatever receives the leader's work refuses anything with an older number. Second, the work itself is safe to repeat. Starting the re-index for the eighth of December twice gives you one re-index.

On a diagram, look for several identical boxes, one marked leader, all pointing at a small shared store labelled lease, and only the leader pointing onward to the work.

[ pause ]

In our pipeline, the scheduler runs as three copies, A, B and C. At start-up, each one tries to write "leader is me". B wins, with lease number forty-two. A and C are refused, and check again every ten seconds.

At two o'clock, B puts one message on the job queue. Re-index, run for the eighth of December, lease forty-two. The job records that the run has started, and refuses a second start for the same date.

At seven minutes past, B's machine fails. Half a minute later, its lease has expired, and C claims it, as lease forty-three. C sees tonight's run is already recorded. So it doesn't start another. The queue keeps the run going.

And monitoring watches the election itself. An alert if nobody has held the lease for over a minute. And a chart of leader changes. If leadership keeps jumping around, one copy is unhealthy, or the lease is too short.

[ pause ]

But here's the honest part. Ask what the leader actually does. If its only job is to start the nightly run, you may not need a leader at all.

A lock per run is simpler. At two o'clock, every copy tries to create the record "run for the eighth of December". Only the first succeeds. The others see it exists and skip. No renewing, no followers.

If the work splits into many jobs, use a queue. Nobody needs to be in charge.

And if a missed night is fine, one copy plus an automatic restart is simplest of all.

Save full leader election for a leader with ongoing duties. Watching sources all day. Assigning work.

For your design document, list every task that must happen exactly once, and what makes sure it does.

That's the last pattern in this module. Next, a short capsule on choosing between patterns with an AI assistant, and spotting when it hands you more than you need.

</details>
