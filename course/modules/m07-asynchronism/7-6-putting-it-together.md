# Lesson 7.6 · Putting it together: ingestion as a queue of jobs that can safely run twice

**Covers:** the whole document path as one design: a change detected, a job message, a worker that can safely repeat its work, and a processed record; retries with exponential backoff and jitter; the dead-letter queue; poison messages; and the few numbers that show whether it is healthy. **Does not cover:** the building blocks one by one (Lessons 7.1 to 7.5), the full monitoring plan (Module 9), or the wider set of reliability patterns such as circuit breakers (Module 12).

## 1 · The idea

Each lesson in this module added one piece. Together they describe a document path that keeps working when things go wrong. Follow one document through it.

![A changed document becomes a job message; the worker skips it if already done with this hash, otherwise chunks, embeds, upserts and writes the record last; a crash puts the message back, and after too many tries it is set aside](../../.gitbook/assets/diagrams/m07-idempotent-ingestion.png)

*The normal path runs along the top and right; the failure path runs along the bottom left. The orange check is what makes every repeat safe.*

**1 · A change is detected.** A wiki sends a notification that the page "Holiday policy" was edited (event-driven), or the nightly scan finds that its hash no longer matches the processed record (schedule-driven, Lesson 7.4). Either way, the detector does one thing: it puts a message in the job queue.

**2 · The job message.** The message is small: the document id, the source, the version or content hash when known, and the time of the change; not the document itself (Lesson 7.1). Sending the same change twice is harmless (Lesson 7.5).

**3 · A worker takes the job.** One of several competing workers takes it (Lesson 7.1). The queue hides the message until the worker acknowledges it or the visibility timeout ends; the task's own timeout is shorter (Lesson 7.2).

**4 · Check, then work.** The worker fetches the document, computes the hash of its cleaned text and looks in the processed record. Same hash already done? Acknowledge and stop. Otherwise: chunk, embed, upsert each chunk under document id plus chunk number, remove chunks the new version no longer has, write the processed record last, then acknowledge (Lesson 7.5).

**5 · The processed record.** One row per document: id, hash, version, when it was processed and by which attempt. It is what step 4 checks, what the nightly scan compares against, and what a person reads to answer "is my edit in search yet?".

That is the normal path. Now the failures.

**Retries with exponential backoff.** Most failures are temporary: the embedding service answers 429 or 503, the source is briefly down, the network drops. The job goes back to the queue, but not straight away: retrying at once makes an overload worse, and every worker doing the same turns a wobble into a pile-up (Module 8 calls it a retry storm). So each retry waits longer than the last: for example 30 seconds, then 1 minute, 2, 4, 8. That doubling is called **exponential backoff**. A little randomness is added to each wait, called **jitter**, so that a hundred jobs that failed at the same moment do not all retry at the same moment too. When a service says how long to wait (an HTTP "Retry-After" header with a 429), the worker should respect it.

**Not every failure deserves a retry.** A document that was deleted at the source (404) will not come back by waiting; that is a "remove this document" job, not a retry. A document the worker is not allowed to read (403) needs a person, not a loop. Retry what can heal; route the rest.

**The dead-letter queue.** After a set number of tries, say 5, the job stops being retried and is moved to a separate queue called the **dead-letter queue**. Nothing processes it automatically. It is a holding area for a person to look at: why did this fail five times? Once the cause is fixed, the jobs can be sent back to the main queue, and because processing is idempotent, that is safe. Without one, a job that never succeeds either retries forever or disappears silently.

**Poison messages.** Some jobs fail not because of the weather but because of what they are: a 900-page scanned file that runs out of memory, a document in a format the cleaner cannot read, text that makes the chunker crash. This is a **poison message**: every worker that takes it fails. Without limits, it can do real damage: it crashes a worker, comes back after the visibility timeout, crashes the next worker, and so on, while other jobs wait. If strict ordering is on, it blocks everything behind it. The defences are the ones above: a timeout per task, a retry limit counted per message, and the dead-letter queue to take it out of circulation. Logging the reason for each failure turns "it keeps crashing" into "documents over 50 MB crash the cleaner".

**What to watch** (Module 9 builds the full plan):

- **Queue length** and, more telling, **the age of the oldest message**: how stale search is right now.
- **Jobs finished per minute**, against changes arriving per minute (Lesson 7.3).
- **Retries per minute**: a sudden rise usually means a shared service is struggling.
- **Messages in the dead-letter queue**: anything above zero needs a person.

## 2 · Why it matters

- **Failures are routine.** Crashes, timeouts, limits and odd documents are a normal week for ingestion. Handling them by default means nobody has to babysit it.
- **"Just run it again" becomes true.** Because every step is idempotent, re-sending a batch, replaying dead letters or running an extra scan is safe.
- **Failures become visible.** Dead letters and the oldest message's age turn silent problems into numbers someone can see and act on.
- **Bad documents stop hurting good ones.** Timeouts, retry limits and the dead-letter queue keep one poison document from blocking thousands of healthy ones.

## 3 · In our pipeline

Pulling the module together for our document path, with example values:

| Decision | Example choice | Lesson |
|---|---|---|
| What starts a job | Source notifications where available; nightly reconciliation scan for all sources | 7.4 |
| Message contents | Document id, source, version or hash, time of change | 7.1, 7.6 |
| Lanes | Fast lane for single changes; bulk lane for rebuilds and scans | 7.2 |
| Tasks in progress | At most 12 in total, set by the embedding service limit | 7.2, 7.3 |
| Task timeout / visibility timeout | 3 minutes / 5 minutes | 7.2 |
| Back pressure | Queue absorbs bursts; workers added up to the limit; scanner paused above 20,000 waiting | 7.3 |
| Idempotency | Content hash check; upsert by document id and chunk number with version; processed record written last | 7.5 |
| Retries | Up to 5 tries in all, waits doubling from 30 seconds, with jitter; respect Retry-After; no retry on 404 or 403 | 7.6 |
| Dead-letter queue | Reviewed every working day; replayed after a fix | 7.6 |
| Signals | Oldest message age, dead letters above zero, retries per minute | 7.6 |

The kit piece for this module, the [job template](../../kit/job-template.md), asks these questions for each job and queue.

Questions to bring to the team:

- If a document crashed the worker every time, how would anyone find out, and how long would it take?
- After fixing such a problem, could the failed jobs be replayed safely?
- Who looks at failed ingestion jobs today, and how often?

## 4 · Try it

Part one in Lab 12 (the [run it twice lab](lab-12-run-it-twice.md)), part two on paper. About 15 minutes.

1. In Lab 12, set idempotency **On**, retry **Off**, and keep the planned crash. Press **Skip to the end**. Read the counters and look at document 4.
2. Press **Start again**, set retry **On**, and press **Skip to the end** again.
3. Press **Edit document 3**, then **Skip to the end**. Look at document 3's row and the processed record.
4. On paper, trace a poison message: a document that crashes the worker every time. With the example settings in section 3, list each try and the wait before it, and say where the message ends up and who notices.

**What you should see:** with retry off, document 4 is only half in the index (2 missing chunks): idempotency alone does not finish the work, it only makes repeating it safe. With retry on, the index is complete with no duplicates: you need both. After the edit, document 3 shows 4 current chunks, no leftovers from version 1, and a new hash in its record. On paper, the poison message is tried 5 times, with waits of about 30 seconds, 1, 2 and 4 minutes between tries (plus jitter), roughly 8 minutes in all, then moves to the dead-letter queue; the "dead letters above zero" signal is how a person finds out.

## 5 · Check yourself

1. What does the job message carry, and what does it leave out? **The document id, source, version or hash and time; not the document itself, which the worker fetches.**
2. Why does each retry wait longer than the last, with some randomness? **To give a struggling service time to recover, and to stop many failed jobs from all retrying at the same moment.**
3. What is a dead-letter queue for? **Holding jobs that failed too many times, out of the way, for a person to examine and replay once the cause is fixed.**
4. What makes a message "poison", and what stops it from blocking everything? **It fails every time because of its content; a task timeout, a retry limit per message and the dead-letter queue take it out of circulation.**
5. Why do retries and idempotency need each other? **Retries make sure the work gets finished; idempotency makes sure finishing it again does no harm.**

## 6 · Design note

In section 6 of your design document (deep dives), write the ingestion design as a filled-in [job template](../../kit/job-template.md) for the main "process a changed document" job. Then answer in two lines: what happens to a document that fails five times, and who finds out, how and how quickly.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Asynchronism", "Message Queues", "Task Queues", "Back Pressure", "Background Jobs" and "Idempotent Operations" nodes.
- Donne Martin, *The System Design Primer*: "Asynchronism".
- Microsoft Azure Architecture Center: "Queue-Based Load Leveling", "Competing Consumers" and "Retry" patterns, and the "Background jobs" guidance; its messaging guidance describes dead-letter queues and poison messages.

All text and examples in this lesson are original. Settings, sizes and times are examples.

</details>

<details>

<summary>Video script</summary>

Every lesson in this module added one piece. Now let's put them together, and follow one document through a path that keeps working when things go wrong. Because they will.

[ pause ]

Step one. A change is detected. Maybe the wiki sends a notification that the holiday policy page was edited. Maybe the nightly scan notices its fingerprint no longer matches. Either way, the detector does one thing. It puts a message in the job queue.

Step two. The message is small. The document's id, the source, and, if it knows them, the version or the fingerprint. Not the document itself. And because duplicates are normal, the detector doesn't need to worry whether it already sent this one. Sending twice is harmless.

Step three. One of several workers takes the job. The queue hides it until the worker says done.

Step four. Check, then work. The worker fetches the document and computes its fingerprint. Already done with this exact text? Say done, stop. Otherwise chunk it, embed it, and upsert each chunk under its document and number. Remove chunks the new version doesn't have. Write the processed record last. Then say done.

Step five. That processed record, one row per document, is what the check reads, what the nightly scan compares against, and what a person reads to answer: is my edit in search yet?

That's the happy path. Now the failures.

[ pause ]

Most failures are temporary. The embedding service says "too many requests". The source blinks. So the job goes back to be tried again. But not straight away. If a service is overloaded, retrying at once makes it worse. And if every worker does that, a wobble becomes a pile-up.

So each retry waits longer than the last. Thirty seconds, then a minute, two, four, eight. That doubling is called exponential backoff. And we add a little randomness to each wait, called jitter, so that a hundred jobs that failed together don't all come back together. If the service says how long to wait, listen to it.

But not every failure deserves a retry. A document deleted at the source won't come back by waiting. That's a "remove this document" job. A document we're not allowed to read needs a person, not a loop. Retry what can heal. Route the rest.

[ pause ]

After a set number of tries, say five, the job stops retrying. It moves to a separate queue, the dead-letter queue. Nothing processes it automatically. It's a holding area for a person. Why did this fail five times? Once the cause is fixed, the jobs go back to the main queue. And because every step is idempotent, that's safe.

Without a dead-letter queue, a job that never works either retries forever, or quietly disappears.

Some jobs fail because of what they are. A nine-hundred-page scanned file that runs out of memory. A format the cleaner can't read. That's a poison message. Every worker that takes it, fails. Left alone, it crashes a worker, comes back, crashes the next one, and so on, while healthy jobs wait. The defences are the same: a timeout per task, a retry limit per message, and the dead-letter queue to take it out of circulation. And log the reason each time, so "it keeps crashing" becomes "big scanned files crash the cleaner".

[ pause ]

How do you know it's healthy? Watch a few numbers. The age of the oldest message in the queue: that's how stale search is right now. Jobs finished, against changes arriving. Retries per minute: a sudden jump usually means a shared service is struggling. And the dead-letter queue. Anything above zero needs a person.

And think about who looks. A dead-letter queue nobody checks is just a slower way of losing work. Name a person, and how often they look.

Put together, this design gives the people who run it one big gift. "Just run it again" becomes true. Re-send a batch, replay the dead letters, run an extra scan. Nothing doubles, nothing breaks.

[ pause ]

In lab twelve, turn idempotency on but retry off, and crash the worker. Document four stays half indexed. Idempotency alone doesn't finish the work. It only makes repeating it safe. Turn retry on, and it's complete, with no duplicates. You need both.

For your design document, fill in the job template for the main job, and write down what happens to a document that fails five times, and who finds out.

Writing all that down is a lot of detail, and an AI assistant can help. Next, in the capsule, we describe a background job with an assistant, and check what comes back for the gaps this module taught us to look for.

</details>
