# Job and queue template

One card per background job and the queue it reads from. It answers: **what happens to this work when it is
late, repeated or broken?** Copy a card into section 6 of your design document for each job on the document path
(and any other background work), and answer each line in a sentence or a number, marking each answer as
**decided**, **guess (?)** or **open**. Method and reasoning: [Module 7](../modules/m07-asynchronism/README.md).
Simulators: [Lab 11](../modules/m07-asynchronism/lab-11-queue-and-back-pressure.md) for back pressure,
[Lab 12](../modules/m07-asynchronism/lab-12-run-it-twice.md) for idempotency.

## The card

**Job name:** (a verb and an object, such as "Process a changed document")

| Line | Answer | Decided, guess or open |
|---|---|---|
| **Trigger** (Lesson 7.4): event, schedule or both? Which event, which schedule? | | |
| **Queue and lane** (Lessons 7.1, 7.2): which queue does it read from; fast or bulk lane? | | |
| **Input message** (Lesson 7.1): the fields in one message (ids and versions, not whole documents) | | |
| **What it does** (Lesson 7.2): the steps, in order, in one to five lines | | |
| **Output** (Lesson 7.4): what it writes, where, and how the result gets back (status record, polling address, callback) | | |
| **Idempotency key** (Lesson 7.5): what makes a repeat harmless (key for upserts, content hash, processed record, request id) | | |
| **When the "done" mark is written** (Lesson 7.5): after all the work, before the acknowledgement? | | |
| **Retries and backoff** (Lesson 7.6): how many tries in all; first wait; how the wait grows; jitter; respect Retry-After? | | |
| **Which failures are not retried** (Lesson 7.6): such as 404 (gone) or 403 (not allowed), and where they go instead | | |
| **Timeout** (Lesson 7.2): how long one try may run; is it shorter than the queue's visibility timeout? | | |
| **Dead-letter handling** (Lesson 7.6): where failed jobs go, who looks, how often, and how they are replayed | | |
| **Concurrency limit** (Lessons 7.2, 7.3): most tries in progress at once, and the outside limit that sets it | | |
| **Ordering needs** (Lesson 7.1): none, per item (such as per document), or overall? How is an old version stopped from overwriting a newer one? | | |
| **Back pressure** (Lesson 7.3): largest burst planned for; what happens when the queue passes a set length | | |
| **Overlaps** (Lesson 7.4, scheduled jobs only): what happens if the last run is still going when the next is due? | | |
| **Monitoring signal** (Lesson 7.6, Module 9): oldest message age, dead letters above zero, retries per minute; the threshold for each and who is alerted | | |
| **Owner:** the person or team who answers for this job and its dead letters | | |

## A filled-in example

For the main ingestion job, with example values (replace them with yours):

| Line | Example answer |
|---|---|
| Trigger | Event: a source notification on save. Schedule: a nightly reconciliation scan queues anything whose hash differs from the processed record. |
| Queue and lane | Job queue, fast lane for single changes; bulk lane for scans and rebuilds. |
| Input message | Document id, source, version (if known), time of change. |
| What it does | Fetch and clean; compute hash; skip if the processed record has it; chunk; embed; upsert chunks; remove extra old chunks; write the processed record; acknowledge. |
| Output | Chunks in the vector and keyword index; one processed-record row per document in the metadata store. |
| Idempotency key | Content hash per document; chunk key = document id + chunk number, with version. |
| When the "done" mark is written | After all chunks are written, before the acknowledgement. |
| Retries and backoff | 5 tries in all; waits of 30 s, 1, 2, 4 min, with up to 20% jitter; respect Retry-After. |
| Which failures are not retried | 404: queue a "remove document" job. 403: straight to the dead-letter queue with the reason. |
| Timeout | 3 minutes per try; visibility timeout 5 minutes. |
| Dead-letter handling | Reviewed each working day by the owner; replayed to the fast lane after a fix. |
| Concurrency limit | 12 tries in progress in total, from the embedding service limit (example: 24 documents a second, about 2 each). |
| Ordering needs | Per document only; a write with an older version than the stored one is refused. |
| Back pressure | Plan for 10,000 changes at once; add workers up to the concurrency limit; pause the nightly scan above 20,000 waiting. |
| Overlaps | The scan takes a lock; if the last scan is still running, tonight's run is skipped and logged. |
| Monitoring signal | Oldest message older than 30 min: alert. Dead letters above zero: daily review. Retries above 50 a minute: alert. |
| Owner | (a named person or team) |

## Checks before a review

1. Every job has a trigger, and every event-driven job has a scheduled safety net or a reason why it does not need one.
2. Running any job twice on the same input leaves the same result: the idempotency key line says why.
3. The "done" mark is written after the work, never before.
4. Every retry policy has a limit, a growing wait and jitter, and every job has a dead-letter destination with a named person who looks.
5. Each job's timeout is shorter than its queue's visibility timeout.
6. The sum of all concurrency limits that share an outside service stays under that service's limit, with room left for the question path.
7. Every queue has an "oldest message" signal with a threshold and someone who is alerted.
