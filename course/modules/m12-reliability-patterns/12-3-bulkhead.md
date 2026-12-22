# Lesson 12.3 · Bulkhead

**Covers:** the bulkhead pattern (separate pools of resources, so that one workload or one failing part cannot use up what the others need), with its problem, solution, uses, costs and diagram signs; pools for the question path and for bulk re-indexing; one worker pool per source; how to size the pools. **Does not cover:** the noisy neighbor antipattern itself (Lesson [8.4](../m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md)), urgent work going first in one queue (Lesson [10.2](../m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md)), stopping calls to a failing part (Lesson [12.2](12-2-circuit-breaker.md)), or limits per user (Lesson [12.4](12-4-throttling-and-rate-limiting.md)).

## 1 · The idea

A ship's hull is divided into watertight compartments by walls called **bulkheads**. If the hull is breached, one compartment floods, the doors hold, and the ship stays afloat. Without them, one hole lets water into the whole hull. The walls cost space and weight, and they make the ship harder to walk through. Shipbuilders pay that price because the alternative is sinking.

Michael Nygard's *Release It!* applied the name to software: divide shared resources so that a flood in one part stays in that part.

**Bulkhead**

- *The problem.* Many parts share something limited: a pool of **connections** (open lines to a database or a service, each of which can carry one call at a time), a set of worker processes, a machine's memory, an outside allowance. When one workload grabs too much, or one downstream part becomes slow so that every call to it hangs, the shared pool fills up. Then everything that needs the pool waits, including work that has nothing to do with the problem. Lesson 8.4 called the greedy workload a noisy neighbor; the slow downstream part is worse, because the pool fills with calls that are only waiting.
- *The solution.* Give each workload, or each downstream part, **its own pool** with its own fixed size. Questions get one pool of connections to the model provider; the re-index job gets another. Each source gets its own small set of workers. When a pool is full, only its own work waits (or is refused). The other pools still have room.
- *What is new here.* Module 8 described the symptom and suggested limits. The pattern makes the limit structural: the question path does not *ask* the re-index to be polite; it has capacity the re-index cannot touch. A circuit breaker reacts after failures; a bulkhead contains the damage from the first second.
- *When to use it.* Work of different importance shares a resource (people waiting versus overnight jobs). One caller depends on several parts, and one of them going slow must not freeze calls to the others. Several tenants, teams or sources share a system and each must get a fair share.
- *When not to.* A small system with one kind of work, where the split only adds settings. When the shared part is not the bottleneck. The costs: **unused capacity** (the question pool sits half empty at night while the re-index waits for its own pool), more numbers to choose and revisit, and a little more to monitor, since each pool needs its own "full" signal. A pool that is too small for its work makes that work slow even when everything is healthy.
- *How to recognise it on a diagram.* Two or more separate pools, queues or groups of workers in front of the same shared part, each labelled with its own size: "question pool · 8", "re-index pool · 12". If several kinds of work reach one box through one arrow with one limit, there is no bulkhead.

![With one shared pool, a bulk re-index fills nineteen of twenty connections and questions wait; with a bulkhead, questions have their own pool of eight and the re-index its own pool of twelve](../../.gitbook/assets/diagrams/m12-bulkhead.png)

*Top: one shared pool; the re-index fills it and questions wait. Bottom: separate pools; the re-index waits in its own line and questions always find room. Numbers are examples.*

**Sizing the pools.** Start from what each workload needs at its normal peak, not from an even split. If questions need at most 6 calls in flight at the busy hour, give them 8 for headroom. Give the bulk work what is left of the allowance, not more. Then the two can never add up to more than the provider's limit, and the important work can never be squeezed below its share. Write the numbers down: they are a decision, and they will need revisiting when traffic changes.

**A bulkhead can be anywhere there is a shared resource.** Separate connection pools in one service. Separate queues and workers per kind of job. Separate machines or containers for the question path and the ingestion path. Separate allowances (two keys with their own limits) at an outside provider, where the provider offers it. The further apart, the stronger the wall and the higher the cost.

## 2 · Why it matters

- **The people waiting are protected from the work nobody is waiting for.** A large re-index is routine; a slow answer during it should not be.
- **Failures stay local.** One broken source or one slow downstream part freezes only its own pool.
- **It makes capacity a decision.** Writing "questions get 8, re-index gets 12" forces the team to say what matters most.

## 3 · In our pipeline

- **Question path versus bulk re-index.** Both use the model provider (for written answers, and for embedding or summarising chunks) and both read the index. Without a wall, a full re-index started on a Monday morning can fill the shared connection pool, and people's questions queue behind 10,000 chunks. With separate pools, the re-index takes longer, and questions are not affected. Lesson 10.1 suggested keeping fewer embedding workers than the limit allows "so questions keep their share"; a bulkhead is how that share is enforced.
- **One worker pool per source.** Ingestion reads from docs sites, wikis, tickets and file shares. If one wiki becomes very slow, workers that call it hang until their time-outs. With one shared pool of, say, 20 workers, a slow wiki can hold all 20, and fresh changes from every other source wait. With a small pool per source (for example 4 each), the slow wiki holds only its own 4, and its backlog grows in its own queue, where the freshness dashboard can show it.
- **Separate machines for answering and ingesting.** A heavy cleaning job that uses all the memory on a shared machine slows the question service too. Running them on separate machines, or in containers with fixed limits, is a bulkhead at a larger scale.
- **Combined with a breaker.** The bulkhead limits how much a failing part can hold; the breaker stops calls to it altogether. Lab 15 lets you switch both on and compare.

Questions to bring to the team:

- Do the question path and the ingestion jobs share any pool, machine or allowance? Which?
- If one source became very slow tonight, what would happen to the others?

## 4 · Try it

Example numbers. Ten minutes.

> The pipeline holds 20 connections to the model provider. At the busy hour, questions need about 6 at once. A bulk re-index will use every connection it can get. Ingestion has 20 workers for 5 sources; one wiki starts taking 30 seconds per page instead of 1.

1. With one shared pool and the re-index running, how many connections might questions get?
2. Propose two pool sizes. What does each workload gain and lose?
3. At night, questions need 1 connection. What happens to the other 7 in their pool, and is that a problem?
4. With one shared worker pool, what happens to the other 4 sources when the wiki slows down? And with 4 workers per source?
5. On a diagram of the current pipeline, what would you look for to see whether a bulkhead exists?

**What you should see:** (1) Possibly none: the re-index can take all 20, and questions wait for a connection to free up. (2) For example 8 for questions (their peak of 6 plus headroom) and 12 for the re-index: questions always find room; the re-index runs with 12 instead of 20 and takes longer. (3) They sit unused: that is the price of the wall. It is a problem only if the re-index's deadline matters; then the split can change at night (a scheduled change, written down). (4) Shared: the slow wiki gradually holds all 20 workers, and changes from every source wait. Per source: the wiki's 4 workers are stuck and its own queue grows; the other 16 keep the other sources fresh. (5) Separate pools or worker groups in front of the shared part, each with its own size, rather than one arrow with one limit.

## 5 · Check yourself

1. What problem does a bulkhead solve? **One workload or one slow downstream part using up a shared resource, so that unrelated work waits too.**
2. Where does the name come from? **The watertight walls in a ship's hull, which keep a breach in one compartment from flooding the whole ship.**
3. What is the main cost? **Capacity reserved for one workload sits unused when that workload is quiet; there are also more settings to choose and monitor.**
4. Why give each source its own worker pool? **So that one slow or failing source can only hold its own workers, while the other sources stay fresh.**
5. How do a bulkhead and a circuit breaker differ? **The bulkhead limits how much of a shared resource a failing part can hold, from the start; the breaker stops calls to a part after it has failed enough.**

## 6 · Design note

In section 6 of your design document, list every shared resource on the question path (connection pools, machines, outside allowances). For each, write which workloads share it today, the pools you propose with their sizes (marked as proposals), and what happens to each workload when its pool is full.

<details>

<summary>Sources and further reading</summary>

- Michael T. Nygard, *Release It!*, second edition (Pragmatic Bookshelf, 2018): the "Bulkheads" stability pattern.
- Microsoft Azure Architecture Center, cloud design patterns: "Bulkhead pattern".
- Betsy Beyer and others (eds.), *Site Reliability Engineering* (O'Reilly, 2016): "Handling Overload", on keeping important work from being crowded out.
- Lessons 8.4, 10.1 and 10.2 of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A ship's hull is divided into watertight compartments. The walls between them are called bulkheads. If the hull is breached, one compartment floods, the doors hold, and the ship stays afloat. Without those walls, one hole lets water into the whole hull. The walls cost space and weight. Shipbuilders pay that price, because the alternative is sinking.

Michael Nygard borrowed the name for software. Divide shared resources, so a flood in one part stays in that part.

[ pause ]

The problem. Many parts share something limited. A pool of connections, which are open lines to a database or a service, each carrying one call at a time. A set of workers. A machine's memory. An outside allowance. When one workload grabs too much, the pool fills up, and everything that needs it waits. Including work that has nothing to do with the problem.

There's a nastier version. One downstream part becomes slow. Every call to it hangs until its time-out. And those hanging calls fill the shared pool, so calls to perfectly healthy parts wait too.

The solution. Give each workload, or each downstream part, its own pool, with its own fixed size. When a pool is full, only its own work waits. The others still have room.

What's new compared with module eight? There, we described the noisy neighbor and suggested limits. The bulkhead makes the limit structural. The question path doesn't ask the re-index to be polite. It has capacity the re-index simply can't touch. And unlike a circuit breaker, which reacts after failures, a bulkhead contains the damage from the very first second.

[ pause ]

When should you use it? When work of different importance shares a resource. People waiting, versus overnight jobs. When one caller depends on several parts, and one going slow mustn't freeze the others. When several teams, tenants or sources share a system.

When not? In a small system with one kind of work. Or when the shared part isn't the bottleneck.

And the costs. The big one is unused capacity. The question pool sits half empty at night, while the re-index waits in its own line. There are more numbers to choose and revisit. And each pool needs its own "full" signal on the dashboard. A pool that's too small makes its own work slow even on a good day.

How do you size the pools? Start from what each workload needs at its normal peak. Not an even split. If questions need about six calls at once at the busy hour, give them eight. Give the bulk work what's left of the allowance, and no more. Then the two can never add up to more than the provider's limit, and the important work never gets squeezed.

On a diagram, look for separate pools, queues or groups of workers in front of the same shared part, each with its own size written on it. If several kinds of work reach one box through one arrow with one limit, there's no bulkhead.

[ pause ]

In our pipeline, two examples stand out.

First, the question path versus a bulk re-index. Both use the model provider. Both read the index. Without a wall, a full re-index started on a Monday morning can fill the shared pool, and people's questions queue behind ten thousand chunks. With separate pools, the re-index just takes longer. In lesson ten point one we said to keep fewer embedding workers than the limit allows, so questions keep their share. A bulkhead is how that share is enforced.

Second, one worker pool per source. Say twenty ingestion workers serve five sources, and one wiki starts taking thirty seconds a page. With one shared pool, the slow wiki gradually holds all twenty workers, and changes from every source wait. With four workers per source, the wiki holds only its own four. Its backlog grows in its own queue, where the freshness dashboard can show it, and the other sources stay fresh.

Notice what the wall does not do. It doesn't make the slow wiki faster, and it doesn't stop calls to it. That's the circuit breaker's job. The two work well together. The bulkhead limits how much a failing part can hold. The breaker stops calling it once it has clearly failed.

The same idea works at a bigger scale. Separate machines for answering and for ingesting, so a heavy cleaning job can't slow the question service.

For your design document, list every shared resource on the question path, which workloads share it, the pools you'd propose, and what happens to each workload when its pool is full.

Next: protecting our service from its callers, and pacing our own calls to someone else's. Throttling and rate limiting.

</details>
