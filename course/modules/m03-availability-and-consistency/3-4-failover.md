# Lesson 3.4 · Failover: active-passive and active-active

**Covers:** what failover is, how a system notices a failure (heartbeats), active-passive with hot, warm and cold standbys, active-active, and the risks every failover design carries: lost recent changes, a switch that takes time, and "split brain". **Does not cover:** how the data gets copied to the standby in the first place (Lesson 3.5), how traffic is spread between servers (Module 4), or retry and circuit-breaker patterns (Module 12).

## 1 · The idea

A small clinic has one receptionist. When she is ill, the phone rings out and nobody can book. So the clinic trains a second person. There are two ways to use them.

- **One works, one waits.** The second person sits in the back office, keeps a copy of the appointment book up to date, and checks every few minutes that the front desk is staffed. If the front desk is empty for too long, they walk out and take over.
- **Both work.** Two people at the front desk, each taking calls. If one leaves, the other carries on alone, busier but still working. They must keep talking so they never book the same slot twice.

That is failover. **Failover** means switching work from a part that has failed to another part that can do the same job. The two ways of arranging it have names.

![Two panels: active-passive with one server live and one on standby, and active-active with both live and syncing](../../.gitbook/assets/diagrams/m03-failover.png)

*Active-passive keeps a spare waiting and switches to it on failure; active-active shares the work between live servers, so losing one leaves the others running.*

**How a failure is noticed: heartbeats.** The standby, or a separate monitor, sends or listens for a small regular signal called a **heartbeat** ("I am alive"), say every few seconds. If several heartbeats in a row are missed, the active server is declared failed. Choosing "how many missed beats" is itself a trade-off: too few and a brief hiccup causes a needless switch; too many and the system stays down longer before switching.

**Active-passive** (also called primary-standby). One server handles all the traffic. A second one is ready to take over. On failure, the standby takes over the active server's address or the router starts sending traffic to it. How ready it is varies:

- **Hot standby:** running, with data kept up to date continuously. Takes over in seconds. Costs a whole second server doing nothing visible.
- **Warm standby:** running, but data copied at intervals, or some components need to start. Takes over in minutes.
- **Cold standby:** not running; started from backups when needed. Cheapest, and takes the longest, from tens of minutes to hours.

**Active-active** (also called multi-active). Two or more servers all handle traffic at once, with a router or load balancer (Module 4) spreading requests between them. If one fails, the router stops sending it requests and the rest absorb its share. No switch-over moment, and no idle hardware. The price: the servers must stay in sync with each other while all of them accept work, which is much harder when they all accept *changes* to the same data (Lesson 3.5). And each survivor must have room for the extra load: two servers each running at 70% cannot absorb each other.

**What every failover design risks.**

- **Lost recent changes.** If data reaches the standby a little after it reaches the active server, the last changes before a crash may never arrive. How much you can lose is called the **recovery point** (for example "at most the last 30 seconds of changes").
- **Time to switch.** Detecting the failure plus taking over is downtime. How long you can tolerate is the **recovery time** (for example "back within 5 minutes"). Lesson 3.6 turns these into availability numbers.
- **Split brain.** If the active server is not dead but merely cut off, the standby may take over while the original keeps working. Now two servers each believe they are in charge, and both accept changes. This is the partition from Lesson 3.2 in a new costume. Designs prevent it with a tie-breaker: a third voter, or a rule that a server may act only when it can reach a majority.
- **The failover itself fails.** A standby that was never tested may have an expired certificate, an old configuration or not enough capacity. A failover that has never been practised is a hope, not a plan.

## 2 · Why it matters

- **Failover is how a design survives the loss of a part.** Without it, a single failed server means the whole service is down until someone repairs it.
- **The flavour sets cost and recovery time.** Hot standby, warm standby, cold standby and active-active are a ladder: each step up costs more and recovers faster. The right step depends on how long the pipeline may be down.
- **Recovery point and recovery time are requirements.** "How much can we lose?" and "how long may we be down?" are questions for the business, not the engineers. They decide which flavour is enough.
- **Split brain turns an outage into corruption.** A clean outage is annoying. Two servers both accepting changes can leave data that is wrong in ways that are slow to untangle.

## 3 · In our pipeline

Different parts of our pipeline need different failover answers. These are typical starting points, to be confirmed with the team:

- **Retrieval and answer services** hold no data of their own; they read from the index and call the model. Active-active is easy here: run two or more copies behind a router. If one fails, the others carry on.
- **The index** (vector and keyword) can usually be rebuilt from the sources, so it never truly loses data, but a rebuild can take hours. Active-active read replicas, or at least a warm standby, keep search working while one copy is repaired.
- **The metadata store** holds things that may not exist anywhere else: processing status, access rules copied from sources, settings. It needs a hot standby with continuous copying, or a managed database that provides one.
- **The job queue** must not lose jobs or hand the same job to two workers after a failover. Usually a managed queue service with its own failover is a better answer than building one.
- **The language model**, if it is an outside service, is outside our failover control. The design question becomes: is there a second model or a second region to fall back to, and what does the chat do if neither answers?

Questions to bring to the team:

- If the metadata store's server died right now, how long until it was back? How much would be lost?
- Has anyone ever tested a failover for any part of the pipeline?
- Which parts could run as two live copies today with no design change?

## 4 · Try it

For each part, pick a failover approach (active-active, hot standby, warm standby, cold standby, or "rebuild from source") and write a recovery time and recovery point you think the team would accept. Use example values. About fifteen minutes.

1. The answer service.
2. The vector index for 50,000 documents (rebuild takes about 3 hours in this example).
3. The metadata store.
4. A weekly report generator that emails usage statistics.

**What you should see:** (1) Active-active: no data, cheap to duplicate; recovery time near zero, recovery point not relevant. (2) A warm standby or a second live copy, because "rebuild from source" alone means 3 hours of no search; recovery point of minutes is fine because missed changes can be re-indexed. (3) A hot standby with continuous copying; recovery time of minutes, recovery point of seconds, because this data may exist nowhere else. (4) Cold standby or simply "rerun it later": nobody is waiting, and a late weekly email harms no one. The pattern to notice: the answer depends on whether people are waiting and whether the data exists anywhere else.

## 5 · Check yourself

1. What is failover? **Switching work from a failed part to another part that can do the same job.**
2. What is the difference between active-passive and active-active? **In active-passive one server handles traffic and a standby waits to take over; in active-active several servers handle traffic at once and the survivors absorb a failed server's share.**
3. Order hot, warm and cold standby from fastest recovery to slowest. **Hot, then warm, then cold. Cost goes the same way, from most to least.**
4. What is split brain? **When a server that is only cut off, not dead, keeps working while a standby takes over, so two servers each believe they are in charge and both accept changes.**
5. What do recovery point and recovery time measure? **Recovery point: how much recent data you can afford to lose. Recovery time: how long you can afford to be down.**

## 6 · Design note

In section 6 of your design document (deep dives), add a small table with one row per part: failover approach, recovery time, recovery point, and "tested? yes/no". Every "no" in the last column goes into section 8 (risks).

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Availability Patterns", "Fail-Over", "Active-Passive" and "Active-Active" nodes.
- Donne Martin, *The System Design Primer*: "Fail-over" (active-passive and active-active).
- Microsoft Azure Architecture Center: "Design for self-healing", "Leader Election pattern" and the reliability guidance on recovery time and recovery point objectives.

All text and examples in this lesson are original. Times are examples.

</details>

<details>

<summary>Video script</summary>

A small clinic has one receptionist. When she's ill, the phone rings out, and nobody can book an appointment. So the clinic trains a second person.

There are two ways to use them.

In the first, one works and one waits. The second person sits in the back office, keeps a copy of the appointment book up to date, and checks every few minutes that the front desk is staffed. If the desk is empty for too long, they walk out and take over.

In the second, both work. Two people at the front desk, both taking calls. If one leaves, the other carries on alone. Busier, but still working. They just have to keep talking, so they never book the same slot twice.

That is failover. Switching work from a part that has failed, to another part that can do the same job.

[ pause ]

First, how does a system notice that something failed? With a heartbeat. A small, regular signal that says "I'm alive", every few seconds. If several heartbeats in a row go missing, the server is declared failed.

Even that is a trade-off. Declare failure too quickly, and a brief hiccup causes a needless switch. Wait too long, and the system stays down longer than it needs to.

Now, the two arrangements.

The first is active-passive. One server handles all the traffic. A second one is ready to take over. How ready? That varies.

A hot standby is running, with its data kept up to date all the time. It takes over in seconds. But you're paying for a whole second server that does nothing visible.

A warm standby is running, but its data is copied at intervals, or some parts need to start. It takes over in minutes.

A cold standby isn't running at all. It's started from backups when needed. It's the cheapest, and the slowest. Tens of minutes, or hours.

The second arrangement is active-active. Two or more servers all handle traffic at the same time, with a router spreading requests between them. If one fails, the router simply stops sending it work, and the others absorb its share. There's no switch-over moment, and no idle hardware.

But there's a price. The servers have to stay in sync while all of them accept work. That's hard when they all accept changes to the same data, as we'll see in the next lesson. And the survivors need room for the extra load. Two servers each running at seventy percent cannot absorb each other.

[ pause ]

Every failover design carries some risks.

The first is losing recent changes. If data reaches the standby a little after it reaches the active server, the last few changes before a crash may never arrive. How much you can afford to lose is called the recovery point. For example, at most the last thirty seconds.

The second is the time to switch. Noticing the failure and taking over is downtime. How long you can afford is called the recovery time. For example, back within five minutes.

The third is split brain. Suppose the active server isn't dead, just cut off from the network. The standby takes over. But the original keeps working too. Now two servers both believe they're in charge, and both accept changes. That's the partition from lesson three point two, in a new costume. Designs prevent it with a tie-breaker, like a third voter, or a rule that a server may only act when it can reach a majority.

And the fourth risk? The failover itself fails. A standby that was never tested might have an old configuration, or not enough capacity. A failover that has never been practised is a hope, not a plan.

[ pause ]

Let's look at our pipeline. Different parts need different answers.

The retrieval and answer services hold no data of their own. Active-active is easy. Run two copies behind a router, and if one fails, the other carries on.

The index can be rebuilt from the sources, so it never truly loses data. But a rebuild might take hours. So a second live copy, or at least a warm standby, keeps search working during a repair.

The metadata store holds things that may exist nowhere else. Processing status, access rules, settings. That needs a hot standby, with continuous copying.

And the language model, if it's an outside service, is beyond our control. The design question becomes: is there a fallback? And what does the chat say if nothing answers?

Notice the pattern. The answer depends on two things. Are people waiting? And does the data exist anywhere else?

Here's a question for your team. Has anyone ever tested a failover, for any part of our pipeline? If the answer is no, that belongs on the risk list.

Next, we look at how data actually gets copied from one server to another: replication, with one leader or several.

</details>
