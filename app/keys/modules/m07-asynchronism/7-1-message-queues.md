# Key points · 7.1 Message queues

## What this lesson covers
at: what a message queue is, producers and consumers
What a **message queue** is, producers and consumers, acknowledging, absorbing bursts, several workers sharing one queue, and what a queue promises about order.

## The order rail
at: Think of the order rail in a busy restaurant kitchen
Waiters clip tickets to the rail and go back to their tables. Cooks take the next ticket when they have a free hand. Nobody waits for anybody; the rail sits between them.

## Producer, message, consumer
at: A **message queue** is that rail for software
A **producer** puts a short **message** in the queue: "document 42 changed". A **consumer** takes messages out one at a time. The queue stores them in between, usually on disk.

![A change detector sends messages to a job queue; several embedding workers each take the next one and write chunks to the index](../../.gitbook/assets/diagrams/m07-queue-workers.png)

## Hand over, don't wait
at: The producer's job ends when the queue says
A queue is the most common way to build an **asynchronous** call. The producer's job ends when the queue says "stored". It does not wait for the work, or even know who will do it.

## Taken is not finished
at: Taking a message is not the same as finishing it.
A taken message is hidden for a while, the **visibility timeout** (say 5 minutes). Only when the consumer **acknowledges** it does the queue delete it. A crash loses nothing, but a message can be handled twice.

## Workers share one queue
at: Start three workers on the same queue
Each worker takes the next free message, so the work spreads itself. This is **competing consumers**. No load balancer needed. More work? Start more workers. Save money? Stop some.

## Order fades with more consumers
at: With several consumers, that promise fades
With several consumers, message 2 may finish before message 1. Ask whether **order** really matters. For document changes it matters only per document: an old version must never overwrite a newer one.

## One consumer per message
at: Once a message is acknowledged, it is gone.
An acknowledged message is gone, and each message goes to only one consumer. If several parts each need every change, you want **publish-subscribe**, covered in Module 10.

## Four things it separates
at: Producers can create work faster than consumers
- **Speeds:** the queue is a buffer that levels spiky arrivals.
- **Failures:** if workers are down, changes wait.
- **Parts:** either side can change alone.
- **Waiting:** queue length and oldest message age show if workers keep up.

## The costs
at: The costs are real too.
A queue is one more part to run and watch. Work is no longer done "now", so something must tell people when it is finished. And reliable delivery brings **duplicates**.

## Document path, not question path
at: The document path is the natural home for a queue.
One message per changed document goes into the **job queue**; embedding workers fetch, chunk, embed and write to the index. A person asking a question is waiting, so the question path calls directly.

## A steady pace under limits
at: With a queue, a big change, such as 10,000 documents
The embedding service has a limit per minute. A queue turns 10,000 moved documents into a **steady line** of work, not 10,000 calls at once that slow answers for everyone.

## Keep messages small
at: Document 42 at source wiki, version 7" is enough.
"Document 42 at source wiki, version 7" is enough; the worker fetches the rest. Ask the team: what puts work on the document path, and where would changes wait if workers stopped for an hour?
