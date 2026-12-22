# Lesson 7.5 · Idempotent operations

**Covers:** why reliable queues deliver some messages more than once (at-least-once delivery), what an idempotent operation is, and four tools that make repeated work harmless: idempotency keys, upserts, content hashes and writing the "done" mark last. **Does not cover:** retries with waits, the dead-letter queue and poison messages (Lesson 7.6), or consistency between copies of a database (Module 3).

## 1 · The idea

A lift call button is idempotent. Press it once and the lift comes. Press it five more times, impatiently, and the lift still comes once. Compare a vending machine: press "buy" twice and you get two cans and pay twice.

An operation is **idempotent** when doing it twice (or ten times) has the same effect as doing it once. "Set the document's status to indexed" is idempotent. "Add one to the count of indexed documents" is not. "Save chunk 3 of document 42 under the name 42-3" is idempotent. "Add chunk 3 of document 42 to the index as a new row" is not: run it twice, and the index holds the same passage twice.

Why does this matter so much? Because of what a reliable queue can promise. There are three possible promises:

- **At most once:** each message is delivered once or not at all. If something fails, the message is lost. Simple, but changes go missing.
- **At least once:** each message is delivered until someone acknowledges it (Lesson 7.1). Nothing is lost, but if a worker crashes after doing the work and before acknowledging, or its acknowledgement gets lost on the network, the message is delivered again. Some messages are processed twice.
- **Exactly once:** each message is processed once, no more, no less. Across separate machines and networks this cannot be guaranteed in general: a worker that crashes at the wrong moment cannot know whether its last write landed.

Most queues offer at-least-once. The practical answer, used almost everywhere, is **at-least-once delivery plus idempotent processing**: the queue may deliver twice, and the worker makes sure the second time changes nothing. The result looks like exactly-once from the outside. People sometimes call it "effectively once".

Duplicates come from more places than crashes: a producer that times out and sends the message again, a webhook re-sent by a source (Lesson 7.4), two overlapping scheduled scans, a person who clicks "re-index" twice, a team member who re-runs a whole batch "to be safe". Design for duplicates as the normal case, not the exception.

**Four tools make repeated work harmless.**

1. **Idempotency keys.** Give each piece of work a unique name, such as a request id the caller sends, and keep a list of names already handled. When work arrives, check the list first: seen it, skip it (and return the earlier result); new, do it and add the name. Payment systems use this so a retried "pay" request does not charge twice. The list must be written in the same step as the work, or safely after it (tool 4).
2. **Upserts.** Write with a stable key, so that writing again replaces instead of adding. "Upsert" is short for "update or insert": if a row with this key exists, replace it; if not, add it. In our pipeline the natural key for a chunk is document id plus chunk number, such as `42-3`. Write chunk 42-3 five times and the index holds one chunk 42-3. Upserts also handle order: store the document's version with each chunk, and refuse a write whose version is older than what is stored, so a delayed old message cannot overwrite newer text.
3. **Content hashes.** A **hash** is a short fingerprint computed from content: the same text always gives the same fingerprint, and any change, even one letter, gives a different one. Store the hash of each document when it is processed. When a message says "document 42 changed", compute the hash of its current text: if it matches the stored one, nothing really changed, and the expensive work (chunking, embedding) can be skipped. This makes repeats cheap as well as harmless, and it filters out "changes" that are not, such as a file touched without being edited.
4. **Write the "done" mark last.** Keep a **processed record**: one row per document saying "this document, with this hash, is fully processed". Write it only after all the chunks are in. If the worker crashes before the record is written, the next try sees no record and does the work again, safely, thanks to upserts. If the record were written first and the worker crashed afterwards, the next try would see "done" and skip a document that is only half indexed.

A side note on deletes: removing a document is naturally idempotent (deleting something already gone changes nothing), as long as "not found" is treated as success rather than an error.

## 2 · Why it matters

- **Duplicates are guaranteed, not unlikely.** Reliable delivery means repeats. A design that assumes each message arrives once will, sooner or later, double-count or double-write.
- **Duplicate chunks hurt search directly.** If a passage is in the index twice, a search returns it twice and pushes another relevant passage out of the top results. The answer model sees less variety and may repeat itself.
- **Idempotency makes retries safe.** Every recovery tool in this module (redelivery after a crash, retries, re-running a batch, the nightly scan) is only safe if repeating work does no harm. Idempotency is what lets the team say "just run it again".
- **Content hashes save money.** Embedding costs money and uses the shared limit. Skipping unchanged documents can turn a scheduled full scan from a large bill into a small one.

## 3 · In our pipeline

The ingestion worker can use all four tools at once. For each "document changed" message:

1. Fetch the document and compute the hash of its cleaned text.
2. Look in the processed record (in the metadata store). Same document, same hash? Acknowledge the message and stop.
3. Otherwise, chunk and embed. Write each chunk with an upsert keyed on document id and chunk number, carrying the version.
4. Remove any chunks of this document with a higher number than the new version has (the document got shorter), so no old passages are left behind.
5. Write the processed record: document id, hash, version, time.
6. Acknowledge the message.

A crash anywhere before step 5 means the message comes back and the steps run again, overwriting rather than adding. A crash between 5 and 6 means the message comes back and step 2 skips it. Either way, the index ends with each passage exactly once.

The processed record also answers questions for people: when was this document last indexed, and from which version?

Questions to bring to the team:

- If an ingestion run were started twice by mistake today, would the index end up with duplicate chunks?
- What is the key of a chunk in the index today: something stable, or a new random id on each write?
- Does anything skip unchanged documents, or is every document re-embedded on every scan?

## 4 · Try it

Open Lab 12 (the [run it twice lab](lab-12-run-it-twice.md)). About 15 minutes.

1. Keep the defaults (idempotency **Off**, retry **On**, planned crash midway through document 4). Press **Skip to the end**. Read the counters.
2. Press **Send the whole batch again**, then **Skip to the end**. Read the counters again.
3. Press **Start again (empty index)**, set idempotency to **On**, and repeat steps 1 and 2. Watch the processed record and the log.
4. Set duplicate deliveries to **Yes**, press **Send the whole batch again** and **Skip to the end**.

**What you should see:** with idempotency off, the crash leaves 2 duplicate chunks (document 4's first two chunks were written, then written again on the retry), and sending the batch again adds a second copy of every chunk: 23 duplicates in all. With idempotency on, the retry overwrites document 4's first two chunks instead of adding them, the processed record fills with one row per document, and the second batch is skipped document by document ("already in the processed record"). Duplicate deliveries are skipped the same way. The index stays at 21 chunks, 0 duplicates.

## 5 · Check yourself

1. Give one idempotent and one non-idempotent operation from a pipeline. **"Save chunk 42-3" (replaces) is idempotent; "add a new row for chunk 3 of document 42" (adds) is not.**
2. Why do most queues deliver at least once rather than exactly once? **A worker that crashes after working but before acknowledging cannot be told apart from one that never worked, so the queue redelivers to avoid losing work.**
3. What is an upsert, and why does it stop duplicate chunks? **Update or insert by a stable key: writing the same key again replaces the row instead of adding one.**
4. What does a content hash let the worker skip? **Documents whose text has not changed since they were last processed, so no chunking or embedding is repeated.**
5. Why must the processed record be written after the chunks, not before? **If the worker crashes in between, a record written first would make the retry skip a half-indexed document.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), write how ingestion stays correct when a message arrives twice: the key used for chunks in the index, what is stored in the processed record, when the record is written, and how a delayed old version is stopped from overwriting a newer one.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Idempotent Operations" node.
- Donne Martin, *The System Design Primer*: "Asynchronism".
- Microsoft Azure Architecture Center: "Competing Consumers" pattern (handling duplicate and poison messages) and the guidance on idempotent message processing in its messaging and background jobs pages.

All text and examples in this lesson are original. Document numbers and counts are examples.

</details>

<details>

<summary>Video script</summary>

A lift call button is idempotent. Press it once, the lift comes. Press it five more times, impatiently, and the lift still comes once.

A vending machine is not. Press "buy" twice, you get two cans, and you pay twice.

An operation is idempotent when doing it twice has the same effect as doing it once. "Set this document's status to indexed": idempotent. "Add one to the count of indexed documents": not. "Save chunk three of document forty-two under the name forty-two dash three": idempotent. "Add chunk three as a new row": not. Do it twice, and the index holds the same passage twice.

[ pause ]

Why does this matter so much? Because of what a reliable queue can promise.

There are three possible promises. At most once: delivered once, or not at all. If something fails, the message is lost. At least once: delivered until somebody says done. Nothing is lost, but if a worker crashes after the work and before saying done, the message comes back. Some messages get processed twice. And exactly once: processed once, no more, no less. Across separate machines and networks, that can't be guaranteed in general. A worker that crashes at the wrong moment can't know whether its last write landed.

So most queues offer at least once. And the answer used almost everywhere is: at least once delivery, plus idempotent processing. The queue may deliver twice. The worker makes sure the second time changes nothing. From the outside, it looks like exactly once.

And duplicates don't only come from crashes. A producer times out and sends again. A source re-sends a webhook. Two scans overlap. Somebody clicks "re-index" twice. Somebody re-runs the whole batch, just to be safe. Treat duplicates as normal.

[ pause ]

Four tools make repeated work harmless.

One: idempotency keys. Give each piece of work a unique name, and keep a list of names you've handled. Seen it? Skip it. New? Do it, and add the name. Payment systems do this, so a retried payment doesn't charge you twice.

Two: upserts. Short for update or insert. Write with a stable key, so writing again replaces instead of adding. For a chunk, the natural key is the document plus the chunk number. Write chunk forty-two dash three five times, and the index holds one. Store the version too, and refuse any write older than what's there. Then a delayed old message can't overwrite newer text.

Three: content hashes. A hash is a short fingerprint of some text. Same text, same fingerprint. Change one letter, and the fingerprint changes. Store the hash when you process a document. Next time a message says it changed, compute the hash again. Same as before? Nothing really changed. Skip the chunking and the embedding. That makes repeats cheap, not just harmless.

Four: write the "done" mark last. Keep a processed record: this document, with this hash, is fully done. Write it only after all the chunks are in. If the worker crashes before that, the next try sees no record and does the work again, safely, because of the upserts. Write it first, crash, and the next try sees "done" and skips a document that's only half in the index.

[ pause ]

Why care? Because duplicate chunks hurt search directly. A passage that's in the index twice comes back twice, and pushes another useful passage out of the results. The model sees less variety.

And because idempotency is what makes every recovery tool safe. Redelivery, retries, re-running a batch, the nightly scan. They all repeat work. Idempotency is what lets the team say: just run it again.

[ pause ]

In our pipeline, the worker can use all four at once. Fetch the document, compute its hash. Check the processed record. Same hash? Say done and stop. Otherwise chunk, embed, and upsert each chunk by document and chunk number. Remove any chunks the new version no longer has. Write the processed record. Then say done. Crash anywhere, and the retry overwrites instead of adding, or skips because it's already finished.

And one small bonus. Deleting is naturally idempotent. Deleting something that's already gone changes nothing. As long as "not found" counts as success, not as an error.

In lab twelve, try it both ways. With idempotency off, one crash leaves two duplicate chunks, and running the batch again doubles everything. Turn it on, and the index stays at exactly one copy of each chunk, no matter how often you run it.

Next, we put the whole module together: ingestion as a queue of jobs that can safely run twice, with retries, backoff, and a place for the jobs that never work.

</details>
