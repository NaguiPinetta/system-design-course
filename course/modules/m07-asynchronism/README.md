# Module 7 · Asynchronism

What happens to work that nobody waits for: how changed documents become jobs in a queue, how workers share
them, what to do when work arrives faster than it is done, how jobs start and report back, and how to make the
whole document path safe to run twice when workers crash and messages arrive more than once.

| | Page | Time |
|---|---|---|
| 7.1 | [Message queues](7-1-message-queues.md) | 25 min |
| 7.2 | [Task queues](7-2-task-queues.md) | 30 min |
| 7.3 | [Back pressure](7-3-back-pressure.md) | 30 min |
| 7.4 | [Background jobs: event-driven, schedule-driven, returning results](7-4-background-jobs.md) | 30 min |
| 7.5 | [Idempotent operations](7-5-idempotent-operations.md) | 30 min |
| 7.6 | [Putting it together: ingestion as a queue of jobs that can safely run twice](7-6-putting-it-together.md) | 35 min |
| 7.7 | [Designing with AI: describing a background job](7-7-designing-with-ai-describing-a-background-job.md) | 15 min |
| Lab 11 | [Queue and back pressure](lab-11-queue-and-back-pressure.md) | 40 min |
| Lab 12 | [Run it twice](lab-12-run-it-twice.md) | 40 min (plus 20 min optional agent build) |

**By the end of this module** you can explain what a queue between producers and consumers buys and costs, size
how many tasks may run at once against a shared limit, choose a back pressure policy for a burst of changes,
say what starts each background job and how its result gets back, explain why reliable queues deliver some
messages twice, and describe an ingestion job that can safely run twice, with retries, backoff and a dead-letter
queue.

**Adds to the design kit:** the [job and queue template](../../kit/job-template.md).

**Design review (optional, about an hour):** fill in one job template card together for the main "process a
changed document" job. Agree on its trigger and safety-net scan, the idempotency key and when the processed
record is written, the retry limit and backoff, the concurrency limit and the outside limit that sets it, and who
looks at the dead-letter queue and how often. Then play one bad day forward: a burst of 10,000 changes, a worker
crash halfway through a document, and one document that fails every time.
