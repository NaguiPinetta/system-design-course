# Lesson 9.2 · Performance monitoring

**Covers:** the four golden signals (latency, traffic, errors and saturation), measuring latency as percentiles in production, timing each step of the question path, throughput and saturation on the document path (queue length and the age of the oldest job), freshness lag as the document path's speed, and the cache hit rate as a performance signal. **Does not cover:** what percentiles are and why the average lies ([Lesson 2.4](../m02-performance/2-4-percentiles.md)), back pressure itself ([Lesson 7.3](../m07-asynchronism/7-3-back-pressure.md)), how caches work ([Module 6](../m06-caching/README.md)), or how to collect and chart the numbers (Lesson 9.5).

## 1 · The idea

A driver glances at a car's dashboard. Not at forty gauges: at four. How fast am I going? How far have I come? Are any warning lights on? How close is the needle to the red? Speed, distance, faults and strain. Almost every question about how the drive is going can be answered from those four.

Running services have the same four, and they have a name. Google's *Site Reliability Engineering* book calls them the **four golden signals**: if you can measure only four things about a service that people use, measure these.

- **Latency:** how long requests take. Measured as percentiles (p50, p95, p99), never only the average ([Lesson 2.4](../m02-performance/2-4-percentiles.md)). Measure the time of failed requests separately: an error that comes back in 5 milliseconds would make the average look wonderful.
- **Traffic:** how much is being asked of the system, in its own unit: questions per minute for the question service, documents per hour for ingestion, tokens per minute for the model provider.
- **Errors:** the share of requests that fail. That includes the obvious failures (an error message, a timeout) and the quiet ones: an answer that took 40 seconds when people give up after 15, or an empty reply that looked like success.
- **Saturation:** how full the system is. Every part has a resource that runs out first: workers, memory, connections, the provider's allowance of tokens per minute, the length of a queue. Saturation is how close you are to that limit, and it warns *before* latency and errors climb. A service at 95% of its workers is fine right now and in trouble at the next small rise.

**Throughput** is traffic that has been completed: questions answered per minute, documents processed per hour. On the question path, throughput and traffic should match. On the document path, where work waits in a queue, the gap between them is the story.

**Queue length and the oldest job.** [Lesson 7.3](../m07-asynchronism/7-3-back-pressure.md) showed that a queue absorbs bursts and that an unbounded queue hides problems. Two numbers tell you how the document path is doing:

- **Queue length:** how many jobs are waiting. On its own it is hard to read: 5,000 jobs is fine at the end of a weekly import and alarming at 11 a.m. on a Tuesday.
- **Age of the oldest job:** how long the job at the front has been waiting. This is the more telling number, because it is close to what people feel: if the oldest job is three hours old, a document changed three hours ago is still not searchable.

**Freshness lag** is the document path's version of latency: the time from a document changing in a source to it being searchable. Lesson 9.1 measured it end to end with a canary document. Here you break it down into steps (noticed the change, job queued, job started, chunks embedded, index updated), so you know where time is going when it grows.

**Cache hit rate** belongs here too. If a cache sits in front of search or the embedding service, the share of requests it answers ([Module 6](../m06-caching/README.md)) is a performance signal: when it drops, the work behind it rises, and latency and cost follow.

## 2 · Why it matters

- **Slow is the new down.** People rarely see the pipeline crash. They see it get slow, and they quietly stop using it. Latency at p95 is often the first number to say something is wrong.
- **Saturation buys you time.** Latency and errors tell you about pain now. Saturation tells you about pain soon, while there is still time to add workers or ask for a higher allowance.
- **One total hides the culprit.** "Answers take 6 seconds" does not say whether search, the permission check or the model is slow. Time per step does.
- **The document path fails silently.** Nobody sees ingestion. Without queue age and freshness lag, search goes stale for days and the first sign is someone saying "it gave me last month's policy".

## 3 · In our pipeline

**The question path.** Measure the four golden signals for the question service as a whole, and time each step inside one question:

| Step | What to time | Example healthy p95 |
|---|---|---|
| Access check | sign-in and groups | 50 ms |
| Embed the question | call to the embedding service | 150 ms |
| Search | vector and keyword search, allowed documents only | 200 ms |
| Fetch chunk text | metadata store | 50 ms |
| Model: time to first words | until the first words appear | 2 s |
| Model: whole answer | until the answer is complete | 7 s |

The numbers are examples, not targets. Two of them deserve a note. **Time to first words** matters because answers usually appear word by word, and people judge speed by when words start, not when they stop. And the model is nearly always the slowest step, so put its numbers next to the provider's own allowance: tokens per minute used against tokens per minute allowed is the question path's main saturation signal.

Errors on the question path, counted separately so you can tell them apart: our own errors, timeouts, the provider refusing because the allowance is used up ("too many requests"), and permission errors (Lesson 9.3).

**The document path.** Its golden signals look different:

- **Traffic:** changes detected per hour, per source.
- **Throughput:** jobs finished per minute, against jobs arriving per minute (Lesson 7.3). If arrivals stay above finishes, the queue grows without end.
- **Errors:** failed jobs, retries per minute, and messages in the dead-letter queue ([Lesson 7.6](../m07-asynchronism/7-6-putting-it-together.md)). Anything above zero in the dead-letter queue needs a person.
- **Saturation:** the age of the oldest job, workers busy, and the embedding allowance used.
- **Freshness lag:** end to end from the canary, and per step.

A worked example. On Monday at 9:00, a source publishes 40,000 changed pages. The queue jumps from 50 to 40,050. That alone is not a problem: the job is to absorb this. The workers finish 400 jobs a minute (an example), so the queue should be empty in about 100 minutes, and the oldest job should never be much older than that. If at 11:00 the oldest job is 2 hours old and still growing, and jobs finished per minute have fallen to 50, something is wrong with the workers or the embedding service, and the freshness target is about to be missed. Queue length said "busy". Age and throughput said "stuck".

**Questions to bring to the team:** do we know p95 for the question path today, per step? Can we see time to first words? What is the oldest job's age right now, and what would we consider too old?

## 4 · Try it

Ten minutes. For each reading, name the golden signal and say whether it is a sign of trouble now, trouble soon, or nothing.

1. p95 for whole answers went from 7 s to 14 s in the last 20 minutes; p50 barely moved.
2. Tokens per minute used: 88% of the provider's allowance at the busy hour, up from 60% a month ago.
3. Queue length is 30,000 at 2 a.m. on Sunday during the weekly full import; oldest job 25 minutes.
4. Errors on the question path: 0.1%, all "too many requests" from the model provider, all between 9:00 and 9:10.
5. Cache hit rate in front of search fell from 40% to 5% after a release.

**What you should see:** (1) Latency, trouble now. The slow tail doubled while the typical answer did not: some questions, perhaps long ones or one route to the provider, are hurting. (2) Saturation, trouble soon. Nothing is broken yet, but growth will reach the allowance within weeks; ask for more or plan to manage it. (3) Traffic and saturation, nothing: a big queue during the planned import with a young oldest job is the queue doing its job. (4) Errors that are really saturation: the allowance runs out at the busy start of the day. Small now, and a warning. (5) Not one of the four on its own, but a cause that will show up as higher latency and cost: check whether the release changed the cache key.

## 5 · Check yourself

1. What are the four golden signals? **Latency, traffic, errors and saturation.**
2. Why measure the latency of failed requests separately? **Fast failures pull the average and percentiles down and make the service look quicker than it is for people who get answers.**
3. Why is the age of the oldest job more useful than queue length? **It is close to what people feel: how stale search is. A long queue can be healthy; an old job means changes are waiting too long.**
4. What is the main saturation signal on the question path? **Model tokens per minute used against the provider's allowance (with workers busy as a second).**
5. Why time each step of a question, not only the whole? **A total hides which step is slow; per-step times point straight to search, the permission check or the model.**

## 6 · Design note

In section 9 of your design document, write the performance part: for the question path, the steps you will time and a proposed p95 for the whole answer and for time to first words; for the document path, the throughput, queue age and freshness numbers you will watch, and what "too old" means for the oldest job. Mark every number as a proposal.

<details>

<summary>Sources and further reading</summary>

- Google, *Site Reliability Engineering* (the SRE book): the chapter on monitoring distributed systems, which names the four golden signals.
- Microsoft Azure Architecture Center: "Monitoring and diagnostics guidance" (performance monitoring section).
- roadmap.sh, System Design roadmap: "Monitoring" section, "Performance Monitoring" node.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Think about the dashboard of a car. You don't watch forty gauges while you drive. You watch about four. How fast am I going? How far have I come? Is any warning light on? How close is the needle to the red?

Speed, distance, faults, and strain. Almost every question about how the drive is going can be answered from those four.

[ pause ]

Running services have the same four, and they have a name. Google's book on site reliability engineering calls them the four golden signals. If you can only measure four things about a service people use, measure these.

Latency. How long requests take. And we measure it as percentiles, never just the average. We saw why in module two. One more twist here. Measure the time of failed requests separately. An error that comes back in five milliseconds makes the average look wonderful, and tells you nothing about the people who got answers.

Traffic. How much is being asked of the system, in its own unit. Questions per minute. Documents per hour. Tokens per minute to the model.

Errors. The share of requests that fail. That includes the obvious ones, like an error message or a timeout. And the quiet ones. An answer that took forty seconds, when people give up after fifteen. An empty reply that looked like success.

And saturation. How full the system is. Every part has something that runs out first. Workers. Memory. Connections. The provider's allowance of tokens per minute. Saturation is how close you are to that limit. And here's why it matters. It warns you before latency and errors climb. A service using ninety-five percent of its workers is fine right now, and in trouble at the next small rise.

[ pause ]

Two more ideas complete the picture.

Throughput is traffic that's been finished. Questions answered per minute. Documents processed per hour. On the question path, it should match traffic. On the document path, where work waits in a queue, the gap between them is the whole story.

And for queues, there are two numbers to watch. Queue length, which is how many jobs are waiting. And the age of the oldest job, which is how long the one at the front has been sitting there. The age is more telling, because it's close to what people feel. If the oldest job is three hours old, a document that changed three hours ago still isn't searchable.

That's freshness lag. The document path's version of latency.

[ pause ]

Let's put it on our pipeline.

On the question path, measure the four signals for the service as a whole. Then time each step inside one question. The access check. Embedding the question. Search. Fetching chunk text. And the model, timed twice. Once until the first words appear, and once until the answer is complete.

Why twice? Because answers usually appear word by word, and people judge speed by when the words start, not when they stop.

The model is nearly always the slowest step. So put its tokens per minute next to the provider's allowance. That's the main saturation signal on the question path.

Now the document path. Here's an example. Monday, nine o'clock, a source publishes forty thousand changed pages. The queue jumps from fifty to forty thousand and fifty. Is that a problem? No. That's exactly what the queue is for.

Say the workers finish four hundred jobs a minute. Then the queue should be empty in about a hundred minutes, and the oldest job should never get much older than that.

But suppose at eleven o'clock the oldest job is two hours old and still growing. And jobs finished per minute have fallen to fifty. Now something's wrong with the workers, or the embedding service, and the freshness target is about to be missed.

Queue length said busy. Age and throughput said stuck.

[ pause ]

One last signal. If a cache sits in front of search or embedding, its hit rate belongs on the list too. When it drops, the work behind it rises, and latency and cost follow.

Why does all this matter? Because slow is the new down. People rarely see a crash. They see it get slow, and they quietly stop using it. And because the document path fails silently. Without queue age and freshness, search can go stale for days before anyone says, it gave me last month's policy.

For your design document, write the steps you'll time, proposed targets for the whole answer and for first words, and what too old means for the oldest job.

Next: who is signing in, who is being refused, and what looks like misuse.

</details>
