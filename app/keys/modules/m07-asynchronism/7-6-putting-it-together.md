# Key points · 7.6 Putting it together

## What this lesson covers
at: the whole document path as one design
The whole document path as one design, plus **exponential backoff** with jitter, the **dead-letter queue**, poison messages, and the few numbers that show it is healthy.

## A change becomes a message
at: A change is detected.
Follow one document. A wiki notification or the nightly scan's hash mismatch detects a change. Either way, the detector does one thing: puts a message in the **job queue**.

![A changed document becomes a job message; the worker skips it if already done with this hash, otherwise chunks, embeds, upserts and writes the record last; a crash puts the message back, and after too many tries it is set aside](../../.gitbook/assets/diagrams/m07-idempotent-ingestion.png)

## Small message, competing workers
at: The message is small: the document id, the source
The message holds the id, source, version or hash and time, never the document. One of several **competing workers** takes it. The task timeout is shorter than the **visibility timeout**.

## Check, then work
at: The worker fetches the document, computes the hash
Same hash already done? Acknowledge and stop. Otherwise chunk, embed, **upsert** each chunk, remove chunks the new version lacks, write the processed record **last**, then acknowledge.

## The processed record
at: One row per document: id, hash, version
One row per document: id, hash, version, when and which attempt. Step 4 checks it, the nightly scan compares against it, and people read it: "is my edit in search yet?"

## Back off, with jitter
at: Most failures are temporary
Retrying at once makes overload worse, a **retry storm**. Waits double: 30 seconds, 1, 2, 4, 8 minutes. That's **exponential backoff**. **Jitter** adds randomness so jobs don't retry together. Respect Retry-After.

## Retry what can heal
at: Not every failure deserves a retry.
A deleted document (404) won't come back by waiting: it's a "remove" job. A 403 needs a person, not a loop. **Retry what can heal; route the rest.**

## The dead-letter queue
at: After a set number of tries, say 5
After say 5 tries, the job moves to the **dead-letter queue** for a person to look at. Once the cause is fixed, jobs go back safely, thanks to idempotency. Without it, jobs loop forever or vanish.

## Poison messages
at: Some jobs fail not because of the weather
A **poison message** fails every worker: a 900-page scan, an unreadable format. It crashes worker after worker. Defences: a task timeout, a per-message retry limit, the dead-letter queue, and logging each reason.

## What to watch
at: and, more telling, **the age of the oldest message**
- Queue length, and the **age of the oldest message**.
- Jobs finished versus changes arriving per minute.
- Retries per minute: a rise means a struggling service.
- Dead letters: above zero needs a person.

## Why it matters
at: Failures are routine.
Crashes and odd documents are a normal week. Idempotency makes "**just run it again**" true. Dead letters and message age make failures **visible**. Limits stop one poison document blocking thousands.

## Our choices, part one
at: Source notifications where available
Notifications plus a nightly scan; small messages; fast and bulk lanes. At most **12 tasks** in progress, set by the embedding limit. Timeouts 3 and 5 minutes. Scanner paused above 20,000 waiting.

## Our choices, part two
at: Content hash check; upsert by document id and chunk number
Hash check, upsert with version, record last. Up to **5 tries**, waits doubling from 30 seconds, with jitter; no retry on 404 or 403. Dead letters reviewed every working day. Watch oldest message age.

## Questions for the team
at: If a document crashed the worker every time
The **job template** asks these questions per job. Ask: if a document crashed the worker every time, who would find out? Could failed jobs be replayed safely? Who looks at them?
