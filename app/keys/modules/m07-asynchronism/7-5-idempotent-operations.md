# Key points · 7.5 Idempotent operations

## What this lesson covers
at: why reliable queues deliver some messages more than once
Why reliable queues deliver some messages twice, what **idempotent** means, and four tools that make repeats harmless: idempotency keys, upserts, content hashes, and writing "done" last.

## Lift button, vending machine
at: A lift call button is idempotent.
Press a lift button five times and the lift comes once. Press "buy" twice on a vending machine and you get two cans and pay twice.

## Same effect, once or ten times
at: An operation is **idempotent** when doing it twice
**Idempotent**: doing it twice has the same effect as once. "Save chunk 3 under the name 42-3" is idempotent. "Add chunk 3 as a new row" is not: the index holds the passage twice.

## Three delivery promises
at: each message is delivered once or not at all
- **At most once:** changes go missing.
- **At least once:** nothing lost, some messages processed twice.
- **Exactly once:** cannot be guaranteed in general across machines and networks.

## Effectively once
at: at-least-once delivery plus idempotent processing
The practical answer is **at-least-once delivery plus idempotent processing**. The queue may deliver twice; the worker makes the second time change nothing. From outside it looks like exactly-once.

## Duplicates are normal
at: Duplicates come from more places than crashes
Duplicates also come from producer resends, re-sent webhooks, overlapping scans, double clicks and re-run batches. **Design for duplicates** as the normal case.

## Idempotency keys
at: Give each piece of work a unique name
An **idempotency key** is a unique name per piece of work. Seen it? Skip and return the earlier result. New? Do it and record the name. Payment systems use this to avoid charging twice.

## Upserts
at: Write with a stable key, so that writing again replaces
An **upsert** writes with a stable key, so writing again replaces. Key chunks as `42-3`: write five times, hold one. Store the version too, and refuse older writes so old text can't overwrite newer.

## Content hashes
at: is a short fingerprint computed from content
A **hash** is a fingerprint of the content; one letter changes it. Same hash as stored? Skip chunking and embedding. Repeats become cheap, and touched-but-unedited files are filtered out.

## Write "done" last
at: Keep a **processed record**: one row per document
Write the **processed record** only after all chunks are in. Crash before it: the next try redoes the work safely. Written first, a crash would leave a half-indexed document marked "done".

## Deletes are naturally idempotent
at: A side note on deletes
Removing a document is naturally idempotent: deleting something already gone changes nothing. That holds as long as **"not found" counts as success**, not as an error.

## Why it matters
at: Duplicates are guaranteed, not unlikely.
- Reliable delivery **guarantees** repeats.
- Duplicate chunks push other passages out of the top results.
- Idempotency makes "**just run it again**" safe.
- Skipping unchanged documents saves embedding money.

## The ingestion worker's steps
at: The ingestion worker can use all four tools at once.
Hash the cleaned text; same hash in the processed record? Acknowledge and stop. Otherwise chunk, embed, **upsert** with version, remove leftover chunks, write the record, then acknowledge. Any crash ends with each passage **exactly once**.

## Questions for the team
at: The processed record also answers questions for people
The processed record also tells people when a document was last indexed. Ask: would a double run duplicate chunks? Is a chunk's key **stable** or random? Does anything skip unchanged documents?
