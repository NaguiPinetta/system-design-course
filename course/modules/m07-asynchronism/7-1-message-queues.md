# Lesson 7.1 · Message queues

**Covers:** what a message queue is, producers and consumers, acknowledging a message, how a queue separates the part that creates work from the part that does it, how it absorbs bursts, several workers sharing one queue, and what a queue does and does not promise about order. **Does not cover:** queues built for units of work with retries and schedules (Lesson 7.2), what to do when the queue keeps growing (Lesson 7.3), or duplicate messages and how to make them harmless (Lesson 7.5).

## 1 · The idea

Think of the order rail in a busy restaurant kitchen. Waiters clip order tickets to the rail and go straight back to their tables. Cooks take the next ticket when they have a free hand. A waiter never stands at the stove waiting for a dish, and a cook never runs into the dining room asking what to make. The rail sits between them. On a quiet evening it is nearly empty; when a coach party arrives, it fills up, and the cooks work through it.

A **message queue** is that rail for software. One part of a system, the **producer**, puts a short note called a **message** into the queue: "document 42 changed". Another part, the **consumer**, takes messages out, one at a time, and acts on them. The queue stores the messages safely in between, usually on disk, so they survive a restart.

![A change detector sends messages to a job queue; several embedding workers each take the next one and write chunks to the index](../../.gitbook/assets/diagrams/m07-queue-workers.png)

*One queue between the part that notices work and the parts that do it. Each message goes to one free worker; a message that keeps failing is set aside.*

Lesson 1.2 introduced asynchronous calls: hand over the work, get a receipt now, the result later. A message queue is the most common way to build that. The producer's job ends when the queue says "stored". It does not wait for the work to be done, and it does not even need to know who will do it.

**Taking a message is not the same as finishing it.** When a consumer takes a message, the queue does not delete it straight away. It hides it from other consumers for a while (often called the **visibility timeout**, say 5 minutes). When the consumer has finished the work, it tells the queue "done", which is called **acknowledging** the message, and only then does the queue delete it. If the consumer crashes and never acknowledges, the hidden message becomes visible again when the timeout ends, and another consumer takes it. This is what makes queues reliable: a crash does not lose work. It also means that the same message can be handled twice, which Lesson 7.5 deals with.

**Several consumers can share one queue.** Start three workers on the same queue and each takes the next free message. The work spreads itself: a worker that is busy with a big document simply takes nothing new until it is done, and a fast worker takes more. This arrangement is called **competing consumers**. It needs no load balancer (Lesson 4.2): the queue does the spreading. To handle more work, start more workers; to save money, stop some.

**Order is weaker than it looks.** A single queue with a single consumer usually hands messages out in the order they arrived. With several consumers, that promise fades: message 2 may finish before message 1 because message 1 was a long document, or because the worker handling it crashed and it had to be retried. Some queues offer strict ordering, usually within a group (for example, all messages about the same document), at the cost of less spreading. A good design asks: does the order actually matter here? For "document changed" messages, it usually matters only per document: an old version must never overwrite a newer one. Lesson 7.5 shows a way to guarantee that without strict ordering.

**A queue is not a log of everything.** Once a message is acknowledged, it is gone. If several different parts each need to hear about every change (the indexer, an audit trail, a notification service), a plain queue is the wrong shape: each message goes to only one consumer. The shape where every interested party gets its own copy is called **publish-subscribe**, and Module 10 covers it.

## 2 · Why it matters

- **It separates speeds.** Producers can create work faster than consumers do it, for a while, without anything breaking. The queue is a buffer. The Azure Architecture Center calls this use **queue-based load leveling**: the queue turns spiky arrivals into a steady stream of work.
- **It separates failures.** If the embedding workers are down for ten minutes, changes keep arriving and wait in the queue. When the workers come back, they catch up. Without a queue, the producer would get errors and would need its own plan for retrying.
- **It separates parts.** The producer does not know how many consumers there are, where they run or what language they are written in. Either side can change, restart or grow without the other noticing. Module 4 called this the difference between parts that call each other and parts that only share a contract.
- **It makes waiting visible.** The length of the queue, and the age of its oldest message, tell you at a glance whether the workers are keeping up. Few numbers in a system are as useful (Module 9).

The costs are real too. A queue is one more part to run and watch. Work is no longer done "now", so something must tell people when it is finished (Lesson 7.4). And reliable delivery brings duplicates, which every consumer must be ready for (Lesson 7.5).

## 3 · In our pipeline

- **The document path is the natural home for a queue.** Whatever notices changes (a webhook from a wiki, a nightly scan of a file share) puts one message per changed document into a job queue. Embedding workers take messages, fetch and clean the document, chunk it, embed the chunks and write them to the index. This is the "job queue" in the running case from Lesson 0.4.
- **The question path usually does not use one.** A person asking a question is waiting for an answer, so the question service calls retrieval and the model directly (synchronously). A queue would add waiting time and nothing else. The exception is work that can happen after the answer, such as logging a question for later quality review.
- **The queue protects shared limits.** The embedding service has a limit per minute (Lesson 4.5). With a queue, a big change, such as 10,000 documents moved to a new folder, becomes a long line of work done at a steady pace, instead of 10,000 calls at once that would hit the limit and slow down answers for everyone.
- **A message should be small.** "Document 42 at source wiki, version 7" is enough. The worker fetches the document itself. Putting whole documents in messages makes the queue slow and expensive, and many queues limit message size.

Questions to bring to the team:

- What puts work on the document path today: a schedule, a notification from the source, a person pressing a button?
- If the embedding workers stopped for an hour, where would the changes wait, and would any be lost?
- Does anything in the pipeline depend on documents being processed in a particular order?

## 4 · Try it

Open Lab 11 (the [queue and back pressure lab](lab-11-queue-and-back-pressure.md)). About 10 minutes.

1. Keep the defaults (5 changed documents a second, 4 workers, each doing 2 documents a second; strategy **Do nothing**). Press **Skip 1 min**. Note the queue length and the average wait.
2. Press **10,000 documents change at once**, then **Skip 10 min** twice. Note the queue length, the oldest waiting time and the "done per second".
3. Keep pressing **Skip 10 min** until the queue is back near zero. Note how long that took in total.
4. Press **Start again**, set **Embedding workers at the start** to 8, and repeat steps 1 to 3.

**What you should see:** before the burst the queue stays near zero and documents wait well under a second. After the burst, the four workers keep finishing about 8 documents a second, no faster and no slower: the queue drains at about 3 a second (8 done minus 5 still arriving), so it takes close to an hour, and the oldest waiting change gets about 20 minutes old. Nothing is lost and nothing crashes; search is simply stale for a while. With 8 workers, the queue drains in roughly a quarter of the time.

## 5 · Check yourself

1. What are a producer, a consumer and a message? **The producer puts work into the queue, the consumer takes it out and does it, and the message is the short note describing the work, such as "document 42 changed".**
2. Why does the queue hide a message instead of deleting it when a consumer takes it? **So that if the consumer crashes before acknowledging, the message reappears and another consumer can do the work; nothing is lost.**
3. How do several workers share one queue without a load balancer? **Each takes the next free message when it is ready, so busy workers take less and free workers take more (competing consumers).**
4. Why is order not guaranteed with several consumers? **Messages take different times and some are retried, so a later message can finish before an earlier one.**
5. Why does the question path usually not use a queue? **A person is waiting for the answer, so a queue only adds delay; queues suit work nobody is waiting on.**

## 6 · Design note

In section 5 of your design document, draw the job queue on the document path, with what puts messages in and what takes them out. Under it, write three lines: what one message contains, what happens to a message if a worker crashes halfway, and whether order matters anywhere (and if so, per document or overall).

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Asynchronism" and "Message Queues" nodes.
- Donne Martin, *The System Design Primer*: "Asynchronism", section on message queues.
- Microsoft Azure Architecture Center: "Queue-Based Load Leveling" pattern and "Competing Consumers" pattern.

All text and examples in this lesson are original. Rates, timeouts and counts are examples.

</details>

<details>

<summary>Video script</summary>

Picture the order rail in a busy restaurant kitchen. Waiters clip tickets to the rail and walk straight back to their tables. Cooks take the next ticket whenever they have a free hand.

A waiter never stands at the stove waiting for a dish. A cook never runs into the dining room asking what to make. The rail sits between them. On a quiet night it's almost empty. When a coach party walks in, it fills up, and the cooks just work through it.

That rail is a message queue.

[ pause ]

In software, one part, the producer, puts a short note into the queue. That note is called a message. Something like: document forty-two changed. Another part, the consumer, takes messages out, one at a time, and does the work. The queue keeps the messages safe in between, usually on disk, so they survive a restart.

Back in lesson one point two, we met asynchronous calls. Hand over the work, get a receipt now, get the result later. A message queue is the most common way to build exactly that. The producer's job ends when the queue says "stored". It doesn't wait. It doesn't even need to know who'll do the work.

[ pause ]

Here's a detail that matters a lot. Taking a message is not the same as finishing it.

When a consumer takes a message, the queue doesn't delete it. It hides it from everyone else for a while. Say five minutes. When the consumer is done, it tells the queue: done. That's called acknowledging. Only then does the queue delete the message.

And if the consumer crashes before it says done? The timeout runs out, the message becomes visible again, and another consumer picks it up. Nothing is lost. That's why queues are reliable.

But notice the flip side. The same message can now be handled twice. Keep that in your pocket. Lesson seven point five is all about it.

[ pause ]

Next: several consumers can share one queue. Start three workers on the same queue, and each one simply takes the next free message. A worker stuck on a big document takes nothing new until it's done. A fast worker takes more. The work spreads itself. No load balancer needed. This is called competing consumers. Need more capacity? Start more workers. Want to save money? Stop some.

One honest warning about order. With one consumer, messages usually come out in the order they went in. With several, that promise fades. Message two can finish before message one, because message one was a long document, or because its worker crashed and it had to be retried. So always ask: does order actually matter here? For our pipeline, it usually matters per document. An old version must never overwrite a newer one. We'll see how to guarantee that later, without forcing strict order.

[ pause ]

Why bother with all this? Because a queue separates things.

It separates speeds. Producers can briefly create work faster than consumers can do it, and nothing breaks. The queue soaks it up. Microsoft's architecture guidance calls this queue-based load leveling.

It separates failures. If the workers are down for ten minutes, changes just wait. When the workers come back, they catch up.

And it separates parts. The producer doesn't know how many workers there are, or where they run. Either side can change without the other noticing.

There's a cost, of course. It's one more part to run and watch. And work is no longer done "now", so somebody has to tell people when it's finished.

[ pause ]

In our pipeline, the document path is the natural home for a queue. Whatever notices changes puts one small message per changed document into the job queue. Embedding workers take them, fetch the document, chunk it, embed it, and write to the index.

The question path usually doesn't use one. Somebody's waiting for that answer. A queue would only add delay.

And the queue protects shared limits. Ten thousand documents moved to a new folder become a long, steady line of work, instead of ten thousand calls at once that hammer the embedding service and slow down answers for everyone.

And a message should be small. Document forty-two, from the wiki, version seven. That's enough. The worker fetches the document itself. Stuff whole documents into messages, and the queue gets slow and expensive.

In lab eleven, you'll see this happen. Press the burst button, and watch four workers calmly chew through ten thousand documents. Nothing breaks. Search is just stale for a while.

Next, we look at a close cousin of the message queue: the task queue, where each message is a piece of work with its own rules for retries and timing.

</details>
