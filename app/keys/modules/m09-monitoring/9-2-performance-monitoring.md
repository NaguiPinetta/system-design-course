# Key points · 9.2 Performance monitoring

## What this lesson covers
at: the four golden signals (latency, traffic, errors and saturation)
The **four golden signals**, latency as percentiles in production, timing each step of the question path, throughput and saturation on the document path, **freshness lag**, and the **cache hit rate** as a signal.

## Four gauges on a dashboard
at: A driver glances at a car's dashboard
A driver reads four gauges, not forty: speed, distance, faults and strain. Services have the same four: the **four golden signals**. If you can measure only four things, measure these.

## Latency and traffic
at: how long requests take. Measured as percentiles
- **Latency:** how long requests take, as **percentiles** (p50, p95, p99), never only the average. Time failed requests separately.
- **Traffic:** how much is asked, in its own unit: questions per minute, documents per hour, tokens per minute.

## Errors, loud and quiet
at: the share of requests that fail
**Errors** include obvious failures (an error message, a timeout) and **quiet ones**: an answer taking 40 seconds when people give up after 15, or an empty reply that looked like success.

## Saturation warns first
at: how full the system is. Every part has a resource
**Saturation** is how close you are to the resource that runs out first: workers, memory, connections, tokens per minute, queue length. It warns **before** latency and errors climb. At 95% of workers, the next small rise hurts.

## Throughput is finished traffic
at: is traffic that has been completed
**Throughput** is completed work: questions answered per minute, documents processed per hour. On the question path it should match traffic. On the document path, where work waits in a queue, **the gap** is the story.

## Watch the oldest job
at: how long the job at the front has been waiting
**Queue length** alone is hard to read: 5,000 jobs is fine after a weekly import, alarming on a Tuesday morning. The **age of the oldest job** is closer to what people feel: three hours old means three-hour-stale search.

## Freshness lag, step by step
at: is the document path's version of latency
**Freshness lag**: from a document changing to it being searchable. Break it into steps (noticed, queued, started, embedded, indexed) so you know **where time goes** when it grows.

## Cache hit rate
at: belongs here too. If a cache sits in front
If a cache sits in front of search or the embedding service, its **hit rate** is a performance signal. When it drops, the work behind it rises, and latency and cost follow.

## Why it matters
at: Slow is the new down.
- **Slow is the new down:** people quietly stop using it.
- **Saturation buys time** to add workers.
- **One total hides the culprit:** time each step.
- **The document path fails silently:** without queue age and freshness lag, search goes stale for days.

## Time each step of a question
at: time each step inside one question
Example healthy p95: access check 50 ms, embed 150 ms, search 200 ms, fetch chunks 50 ms, model **first words 2 s**, whole answer 7 s. Examples, not targets.

## First words and the model's allowance
at: matters because answers usually appear word by word
People judge speed by **when words start**, not when they stop. The model is nearly always slowest: **tokens per minute used against allowed** is the question path's main saturation signal.

## Split the errors
at: counted separately so you can tell them apart
Count question-path errors apart, so you can tell them apart: our own errors, timeouts, the provider refusing with "**too many requests**" because the allowance is used up, and permission errors.

## The document path's signals
at: Its golden signals look different
- **Throughput:** jobs finished against jobs arriving. If arrivals stay higher, the queue grows without end.
- **Errors:** failed jobs, retries, and the **dead-letter queue**; above zero needs a person.
- **Saturation:** oldest job's age, busy workers, embedding allowance.

## Busy versus stuck
at: On Monday at 9:00, a source publishes
40,000 changed pages arrive. At 400 jobs a minute, the queue empties in about 100 minutes. If at 11:00 the oldest job is 2 hours old and finishes fell to 50, it is stuck. **Length said "busy"; age and throughput said "stuck".**

## Questions for the team
at: do we know p95 for the question path today, per step?
Do we know p95 for the question path, per step? Can we see time to first words? How old is the **oldest job** right now, and what is too old?
