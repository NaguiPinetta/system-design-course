# Key points · 11.7 Leader election

## What this lesson covers
at: letting several identical copies of a service agree that exactly one
Letting identical copies agree that **exactly one** is in charge of a task: leases, a leader that dies or only freezes, when not to use it, and when a **lock or a queue** does better.

## The torch on the hook
at: Three night-shift guards share a building.
Someone must lock the door at midnight exactly once. Whoever holds the **torch** on the hook does the round. If that guard falls ill, the torch goes back and another takes it.

## Copies make "once" hard
at: for availability, you run several identical copies of a service
Several copies keep work running, but some tasks must happen **once**. Three scheduler copies each start the re-index at 02:00: **triple the cost**, three runs fighting over rate limits.

## Elect a leader with a lease
at: the copies hold an **election**
One copy becomes **leader**; others are followers. A **lease** in a shared store says who leads until when. An all-or-nothing write means two can never win. Renew every 10 seconds for a 30-second lease.

## When to use it
at: several copies must exist for availability
Use it when copies must exist for availability but a task must be done **by one at a time**, the work cannot be split, or running twice is expensive or harmful.

## When not to, and its costs
at: when the work can be split among all copies
If work can be split, use a **queue**. If a missed run is fine, use one copy. Costs: the leader can be a bottleneck, everyone depends on the lease store, and there is a **gap** until the lease expires.

## Spot leader election
at: several identical boxes (often drawn stacked, labelled "×3")
On a diagram: several identical boxes labelled "×3", one marked **"leader"**, all pointing to a small store labelled "lease" or "lock". Only the leader points onward to the work.

## When the leader dies
at: If the leader crashes, it stops renewing.
The crashed leader stops renewing. Within one lease length the lease expires and a follower takes over. Half-done work must be picked up, so the task should **record progress** and be **safe to repeat**.

## A leader that only freezes
at: Suppose the leader pauses for a minute
A frozen leader wakes up still believing it leads: **split brain**. Two guards: a **fencing token** (lease 42, then 43; older numbers refused) and **idempotent** work.

![Leader election with a lease: three scheduler copies, one lease in a shared store, only the holder starts the nightly re-index](../../.gitbook/assets/diagrams/m11-leader-election.png)

## Reading the diagram
at: Copy B holds the lease and renews it
Copy B holds and renews the lease; A and C are refused and keep watching. Only B starts the re-index, **stamped with its lease number** so a stale leader can be refused.

## Why it matters
at: High availability creates the problem.
- A second copy turns **"do once" into "do twice"**.
- A doubled re-index **doubles embedding cost**.
- **The failure cases are the design.**
- It is often **more than you need**.

## The scheduler election step by step
at: The scheduler runs as three copies (A, B and C)
B wins **lease 42** and queues "re-index for 8 December". At 02:07 B fails; by 02:07:30 C claims **lease 43**, sees the run is recorded, and does not start another.

## Watch the election itself
at: Monitoring watches the election itself
Alert if **no copy holds the lease** for over a minute. Chart leader changes: frequent changes mean an unhealthy copy or a lease too short. First ask what the leader actually does.

## Smaller options
at: Every copy, at 02:00, tries to create the record
- **Lock per run**: first to create "run for 8 December" wins.
- **Queue**: any worker takes split jobs.
- **One copy plus a restart** if a missed night is fine.

Use full election for **ongoing duties**.

## Questions for the team
at: Which tasks in the pipeline must happen exactly once
Which tasks must happen **exactly once**, and what runs them today? How many scheduler copies run, and what stops them all starting the same job?
