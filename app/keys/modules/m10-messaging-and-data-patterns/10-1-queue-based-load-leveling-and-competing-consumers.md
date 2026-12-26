# Key points · 10.1 Queue-based load leveling and competing consumers

## What this lesson covers
at: what a design pattern is; queue-based load leveling
What a **design pattern** is, **queue-based load leveling** (bursts into a steady stream) and **competing consumers** (identical workers sharing one queue), each with problem, solution, uses, costs and diagram signs, and how they work together.

## The dam
at: A river below the mountains floods after every storm
A dam lets storms fill the lake while the river below flows steadily. The town copes with the steady flow, not the worst storm. **The rain did not change; only where it waits.**

## A pattern is vocabulary
at: is a named, tested answer to a problem
A **design pattern** is a named, tested answer to a recurring problem: vocabulary, not code. Each gets five questions: **problem, solution, when to use, when not to, how to recognise it**.

## Bursts against a ceiling
at: Work arrives in bursts, but something downstream
Work arrives in bursts, but the receiver has a fixed limit. Send the burst straight in and calls are refused. Put **a queue in between**: workers take messages at a pace the receiver can sustain.

## Size for the average
at: size the receiver for the average, not the peak
**Size for the average, not the peak**; the queue holds the difference. A limit of 600 calls a minute and a burst of 12,000 means the last change waits **about 20 minutes**. Is that acceptable? That is the real decision.

## When load leveling fits
at: Arrivals are spiky, the work can wait a while
Use it when arrivals are **spiky**, the work **can wait**, and the receiver has a hard ceiling or is expensive to size for the peak.

## When it does not
at: When the sender needs the answer now
Not when a person waits for the answer, or when arrivals exceed capacity **on average**: the queue grows forever. Costs: one more part to watch, and **a delay someone must agree to**.

## Spot load leveling
at: A queue drawn just in front of a box that carries a limit
A queue just in front of a box with **a limit written on it** ("600 a minute", "max 20 connections") is doing load leveling.

## One worker is not enough
at: One worker cannot keep up, or the work must survive
You need many workers, surviving crashes, without two doing the same job and **without a coordinator**. The problem that competing consumers solves.

## Identical workers, one queue
at: Run several identical consumers on the same queue
**Competing consumers**: each takes the next free message; the queue gives each message to **one consumer at a time**. Add consumers to go faster, remove some to save money. No load balancer needed.

## What the pattern demands
at: Any consumer must handle any message.
- **Any consumer handles any message.**
- Messages can arrive twice: **safe to repeat**.
- **Order is gone.**
- Retry limit and dead-letter queue.
- **A rule for the number of consumers**, such as adding one when the oldest message passes 10 minutes.

## When competing consumers fit
at: Jobs are independent, the amount of work varies
Use it for **independent jobs** and varying work. Not when order matters across the queue, jobs must be combined, or **the bottleneck is downstream**: more consumers only collect more refusals.

## Spot competing consumers
at: One queue with several identical boxes reading from it
One queue with several **identical** boxes, often a stack marked "×4". If the boxes differ, it may be **publish-subscribe** instead.

## Three numbers, one wait
at: Load leveling decides *where the burst waits*
Load leveling decides **where the burst waits**. Competing consumers decide **how fast it drains**. The downstream limit decides how fast it **can** drain. Read all three and you know the wait.

![Without a queue a burst of 12,000 calls is refused by an embedding service limited to 600 a minute; with a queue, three competing workers keep calls under the limit and spread the work over about 20 minutes](../../.gitbook/assets/diagrams/m10-load-leveling.png)

## Why it matters
at: It is cheaper.
- **Cheaper:** pay for the average, not the peak.
- **Protects neighbours:** a waiting burst doesn't slow other users of a shared service.
- **The words travel:** a team can check the pattern's name against a diagram.

## The reservoir in our pipeline
at: The embedding service is the reservoir's reason to exist.
The **embedding service** has a limit and is shared with questions, so the document path's job queue levels load. Workers at 120 chunks a minute against a 600 limit: **five fill it**, a sixth adds only cost.

## Questions skip the queue
at: The question path uses neither pattern.
A waiting person gets **direct calls**. Only work after the answer, such as saving it for review, can be queued.

## Freshness comes from numbers
at: The freshness promise comes from the numbers.
If an edit must be searchable **within 15 minutes**, the biggest burst allowed is what workers finish in 15 minutes. Beyond that, you need **priorities** or a higher limit.

## Questions for the team
at: What is the largest burst the document path has seen
What is the **largest burst** the document path has seen, and how long did it take to drain? How many workers run today, and **what decides that number**?
