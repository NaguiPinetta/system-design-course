# Lesson 10.1 · Queue-based load leveling and competing consumers

**Covers:** what a design pattern is; queue-based load leveling (a queue that turns bursts into a steady stream) and competing consumers (identical workers sharing one queue), each with its problem, solution, uses, costs and diagram signs; how the two work together. **Does not cover:** how a queue, acknowledgements and the visibility timeout work (Lesson [7.1](../m07-asynchronism/7-1-message-queues.md)), what to do when the queue keeps growing (Lesson [7.3](../m07-asynchronism/7-3-back-pressure.md)), duplicates (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)), or keeping messages in order (Lesson [10.3](10-3-pipes-and-filters-and-sequential-convoy.md)).

## 1 · The idea

A river below the mountains floods after every storm. Build a dam, and the storms fill the lake behind it while the river below flows steadily. The town downstream copes with the steady flow, not the worst storm. The rain did not change; only where it waits.

A **design pattern** is a named, tested answer to a problem that keeps coming back. It is not a product or code; it is vocabulary. Module 7 built the tools (queues, back pressure, background jobs, idempotency). This module names the shapes those tools make, so you can spot them on a diagram and write them into a design. Every pattern gets five questions: the problem, the solution, when to use it, when not to, and how to recognise it.

This lesson's two patterns are the reservoir and the people who draw water from it.

**Queue-based load leveling**

- *The problem.* Work arrives in bursts, but something downstream can only handle a fixed amount: an outside service with a limit per minute, or a database that slows sharply when crowded. Send the burst straight in and the receiver refuses calls or times out, and every other user of it suffers too.
- *The solution.* Put a queue between the part that creates the work and the part that does it. The sender drops a message and moves on; workers take messages at the pace the receiver can sustain. The burst waits in the queue instead of landing on the receiver.
- *What is new here.* Lesson 7.1 showed that a queue absorbs bursts. The pattern adds a sizing rule: **size the receiver for the average, not the peak**, and let the queue hold the difference. That turns a capacity question into a waiting question: with, say, a limit of 600 calls a minute and a burst of 12,000 changes, the last change waits about 20 minutes. Whether that is acceptable is the real decision.
- *When to use it.* Arrivals are spiky, the work can wait a while, and the receiver has a hard ceiling or is expensive to size for the peak.
- *When not to.* When the sender needs the answer now: a person asking a question is waiting, and a queue only adds delay. When arrivals exceed capacity on average, not just in bursts: the queue grows forever (Lesson 7.3). When the caller needs a result back, add a way to report it (Lesson [10.5](10-5-claim-check-and-asynchronous-request-reply.md)). The costs: one more part to run and watch, and a delay that someone must agree to.
- *How to recognise it on a diagram.* A queue drawn just in front of a box that carries a limit ("600 a minute", "max 20 connections"). If the box after the queue has a limit written on it, that queue is doing load leveling.

**Competing consumers**

- *The problem.* One worker cannot keep up, or the work must survive a worker crashing. You need many workers, without two doing the same job and without a coordinator handing out work.
- *The solution.* Run several identical consumers on the same queue. Each takes the next free message; the queue gives each message to only one consumer at a time. Add consumers to go faster, remove some to save money. No load balancer is needed (Lesson [4.2](../m04-handling-traffic/4-2-load-balancers.md)).
- *What is new here.* Lesson 7.1 introduced the arrangement. The pattern spells out what it demands:
  - **Any consumer must handle any message.** Nothing a job needs may live only on one worker; it comes from the message or from shared storage.
  - **Each message can arrive twice,** so the work must be safe to repeat (Lesson 7.5).
  - **Order across messages is gone.** If order matters for some messages, Lesson 10.3 shows how to keep it.
  - **A message that always fails must not circle forever:** a retry limit and a dead-letter queue (Lesson [7.6](../m07-asynchronism/7-6-putting-it-together.md)).
  - **The number of consumers needs a rule,** for example: add a worker when the oldest message is older than 10 minutes, remove one when the queue is empty, never exceed a set maximum.
- *When to use it.* Jobs are independent, the amount of work varies, and a crashed worker should cost only a short delay.
- *When not to.* When order matters across the whole queue. When jobs must be combined ("mark the source done when all 3,000 documents are finished"), which needs something to keep count (Lesson [10.4](10-4-choreography-and-scheduler-agent-supervisor.md)). When the bottleneck is downstream: more consumers in front of a limited service only collect more refusals. The costs: stateless, idempotent workers, and jobs that are harder to trace across machines.
- *How to recognise it on a diagram.* One queue with several identical boxes reading from it, often a stack marked "×4". If the boxes differ from each other, it may be publish-subscribe instead (Lesson [10.2](10-2-publisher-subscriber-and-priority-queue.md)).

**Together.** The two are nearly always drawn together. Load leveling decides *where the burst waits*. Competing consumers decides *how fast the wait drains*. The downstream limit decides *how fast it can possibly drain*. Read those three numbers off a diagram and you can say how long work will wait.

![Without a queue a burst of 12,000 calls is refused by an embedding service limited to 600 a minute; with a queue, three competing workers keep calls under the limit and spread the work over about 20 minutes](../../.gitbook/assets/diagrams/m10-load-leveling.png)

*Top: the burst lands on the limited service and is refused. Bottom: the same burst waits in the queue, and competing workers feed the service at a pace it accepts. All numbers are examples.*

## 2 · Why it matters

- **It is cheaper.** Sizing for the average instead of the peak can cut the capacity you pay for several times over.
- **It protects neighbours.** A burst waiting in a queue does not slow the other users of a shared service (Module 8 called the opposite a noisy neighbor).
- **The words travel.** "Load leveling with competing consumers in front of the embedding service" is a sentence a team can check against a diagram.

## 3 · In our pipeline

- **The embedding service is the reservoir's reason to exist.** It has a limit per minute and is shared with the question path, which embeds every question. The job queue on the document path is load leveling: a source reorganised overnight becomes a long line of work instead of a flood of calls.
- **The embedding workers are competing consumers.** Say each handles 120 chunks a minute and the limit is 600: five workers fill the limit, and a sixth adds only cost. The useful maximum is the limit divided by one worker's speed, minus a share kept for questions.
- **The question path uses neither pattern.** A waiting person gets direct calls. Work that can happen after the answer, such as saving it for quality review, can go through a queue.
- **The freshness promise comes from the numbers.** If an edit must appear in search within 15 minutes, the largest burst the queue may hold is roughly what the workers finish in 15 minutes. Beyond that, the promise needs priorities (Lesson 10.2) or a higher limit.

Questions to bring to the team:

- What is the largest burst the document path has seen, and how long did it take to drain?
- How many workers run today, and what decides that number?

## 4 · Try it

Example numbers: the embedding service accepts 900 chunks a minute; each worker handles 150 chunks a minute; an average document makes 30 chunks. On Monday morning a team uploads 1,500 documents within ten minutes. Ten minutes.

1. How many chunks does the upload create?
2. How long does it take to embed them all at the service's limit?
3. How many workers are useful? What happens with ten?
4. The team wants the upload searchable within 20 minutes. Name three ways to get closer, and what each costs.
5. Which number would you watch to know, during the morning, whether the queue is draining?

**What you should see:** (1) 1,500 × 30 = 45,000 chunks. (2) 45,000 ÷ 900 = 50 minutes, however many workers you add. (3) 900 ÷ 150 = 6 workers. With ten, the extra four only collect "too many requests" answers, and the upload still takes 50 minutes. If questions share the limit, keep fewer than six so questions keep their share. (4) Raise the limit (a conversation with the provider, and a bill); skip documents whose content has not changed (Lesson 7.5); or let urgent work go first and accept a slower bulk (Lesson 10.2). Faster workers do not help: the limit is the ceiling. (5) The age of the oldest message, or the queue length against chunks finished per minute.

## 5 · Check yourself

1. What problem does queue-based load leveling solve? **A burst of work arriving faster than a downstream part with a fixed capacity can handle; the queue holds the burst so the receiver works at a steady pace.**
2. What does the pattern let you size the receiver for, and what is the price? **The average instead of the peak; the price is a delay someone must accept.**
3. Name two things competing consumers require of the work. **Any consumer must be able to handle any message, and each job must be safe to run twice.**
4. When does adding consumers stop helping? **When a shared limit downstream, such as the embedding service's calls per minute, is reached; more workers then only add refused calls and cost.**
5. How do you recognise the two patterns on a diagram? **A queue in front of a box marked with a limit is load leveling; several identical boxes reading from one queue are competing consumers.**

## 6 · Design note

In section 5 of your design document, list every queue on the document path. For each, write the burst it absorbs (an example size), the limit it protects, how many consumers read it and the rule that changes that number, and the longest wait you accept before someone is told.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Queue-Based Load Leveling pattern" and "Competing Consumers pattern".
- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns* (Addison-Wesley, 2003): "Competing Consumers" and "Point-to-Point Channel".
- Lessons 7.1 to 7.6 of this course, for the queue mechanics these patterns rely on.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Picture a river below the mountains. After every storm it floods. In dry weeks it runs low. Now build a dam, and a lake behind it. The storms fill the lake, and the river below flows steadily. The town downstream only has to cope with the steady flow, not the worst storm.

The rain didn't change. Only where it waits.

[ pause ]

This module is about design patterns. A design pattern is a named, tested answer to a problem that keeps coming back. It isn't a product, and it isn't code. It's vocabulary. Saying "put a queue in front of it for load leveling" says in a few words what would otherwise take a whiteboard.

In module seven we built the tools. Queues, task queues, back pressure, background jobs, work that's safe to repeat. Now we name the shapes those tools make. For every pattern, we ask the same five things. What's the problem? What's the solution? When should you use it? When shouldn't you? And how do you spot it on a diagram?

Today, two patterns. The reservoir, and the people who draw water from it.

[ pause ]

The first is queue-based load leveling.

The problem: work arrives in bursts, but something downstream can only handle a fixed amount. An outside service with a limit per minute. A database that slows down badly when it's crowded. Send the burst straight in, and the receiver refuses calls, or times out. And everyone else who shares it suffers too.

The solution: put a queue in between. The sender drops a message and moves on. The workers take messages at a pace the receiver can sustain. The burst waits in the queue, not on the receiver.

Here's what the pattern adds to what we saw in module seven. You size the receiver for the average, not the peak. That's cheaper. But it turns a capacity question into a waiting question. Say the embedding service takes six hundred calls a minute, and twelve thousand changes arrive at once. The last one waits about twenty minutes. Is twenty minutes fine? That's the real decision.

When not to use it? When someone needs the answer now. A person asking a question is waiting, and a queue only adds delay. And when work arrives faster than you can do it on average, not just in bursts. Then the queue grows forever. That's back pressure, lesson seven point three.

On a diagram, look for a queue sitting right in front of one box with a limit written on it. That's load leveling.

[ pause ]

The second pattern is competing consumers.

The problem: one worker can't keep up. Or you want the work to survive when a worker crashes. So you need many workers, without two doing the same job, and without a boss handing out tasks.

The solution: several identical workers read the same queue. Each takes the next free message. The queue gives each message to only one of them at a time. Need more speed? Add workers. Want to save money? Remove some.

But the pattern asks things of you. Any worker must be able to handle any message, so nothing important can live only on one machine. Every message might arrive twice, so the work must be safe to repeat. Order between messages is gone. And a message that always fails needs a retry limit and a dead-letter queue, or it circles forever.

When not to use it? When order matters across the whole queue. When jobs have to be combined at the end. And when the bottleneck is downstream. Ten workers in front of a service that accepts six workers' worth of calls just collect refusals.

On a diagram: one queue, several identical boxes reading from it. Often a stack, or a little "times four".

[ pause ]

The two go together, and they answer different questions. Load leveling decides where the burst waits. Competing consumers decides how fast the wait drains. And the downstream limit decides how fast it can possibly drain.

In our pipeline, the embedding service is the reason for the reservoir. It has a limit, and the question path shares it, because every question is embedded too. The job queue on the document path is load leveling. The embedding workers are competing consumers. If each handles a hundred and twenty chunks a minute and the limit is six hundred, five workers fill the limit. A sixth only costs money. And you'd keep fewer than five, so questions keep their share.

The question path uses neither. A person is waiting.

For your design document, list every queue on the document path. The burst it absorbs, the limit it protects, how many workers read it, and the longest wait you'll accept.

Next: what to do when one event matters to many parts, and when some work matters more than the rest.

</details>
