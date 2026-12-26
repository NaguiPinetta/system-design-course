# Key points · 12.3 Bulkhead

## What this lesson covers
at: separate pools of resources, so that one workload or one failing part
**Separate pools** of resources, so one workload or failing part cannot use up what others need: pools for questions and re-indexing, one worker pool per source, and how to size them.

## Watertight compartments
at: A ship's hull is divided into watertight compartments
A breached hull floods **one compartment**; the walls hold and the ship stays afloat. The walls cost space and weight, but the alternative is sinking. *Release It!* brought the name to software.

## A shared pool fills up
at: Many parts share something limited
Parts share **connections**, workers, memory or an allowance. A greedy workload or a **slow downstream part** fills the pool, and unrelated work waits. The slow part is worse: the pool fills with waiting calls.

## Give each its own pool
at: Give each workload, or each downstream part
Give each workload or downstream part **its own pool** with a fixed size. When a pool is full, only its own work waits. The other pools still have room.

## A structural limit
at: The pattern makes the limit structural
The limit becomes **structural**: questions have capacity the re-index cannot touch. A breaker reacts after failures; a bulkhead **contains damage from the first second**. Use it where work of different importance shares a resource.

## When not to, and the costs
at: A small system with one kind of work
Skip it for one kind of work, or when the shared part isn't the bottleneck. Costs: **unused capacity**, more numbers to revisit, a "full" signal per pool. Too small a pool is slow even when healthy.

## Spot a bulkhead
at: Two or more separate pools, queues or groups of workers
Look for separate pools in front of one shared part, each with **its own size**: "question pool · 8", "re-index pool · 12". One arrow with one limit means **no bulkhead**.

## Shared pool versus separate pools
at: one shared pool; the re-index fills it and questions wait
With one shared pool, the re-index fills it and **questions wait**. With separate pools, the re-index waits in its own line and **questions always find room**.

![With one shared pool, a bulk re-index fills nineteen of twenty connections and questions wait; with a bulkhead, questions have their own pool of eight and the re-index its own pool of twelve](../../.gitbook/assets/diagrams/m12-bulkhead.png)

## Size from the normal peak
at: Start from what each workload needs at its normal peak
Size from each workload's **normal peak**, not an even split. Questions need 6 in flight, so give 8. Bulk work gets what is left. **Write the numbers down** and revisit them.

## Walls at every scale
at: A bulkhead can be anywhere there is a shared resource.
Separate connection pools, queues and workers, machines or containers, or **two keys** at a provider. The further apart, the **stronger the wall** and the higher the cost.

## Why it matters
at: The people waiting are protected from the work nobody is waiting for.
- **People waiting** are protected from overnight work.
- **Failures stay local** to one pool.
- **Capacity becomes a decision**: questions 8, re-index 12.

## Questions versus re-index
at: Question path versus bulk re-index.
Without a wall, a Monday re-index fills the pool and questions queue behind **10,000 chunks**. With separate pools, the re-index takes longer and questions are unaffected. The bulkhead **enforces** the share Lesson 10.1 suggested.

## One pool per source
at: Ingestion reads from docs sites, wikis, tickets and file shares.
A slow wiki can hold all **20 shared workers**. With **4 per source**, it holds only its own 4, and its backlog grows in its own queue where the freshness dashboard shows it.

## Machines, and pairing with a breaker
at: A heavy cleaning job that uses all the memory
Separate machines or containers for answering and ingesting are a **larger bulkhead**. The bulkhead limits what a failing part can hold; the **breaker** stops calls to it altogether.
