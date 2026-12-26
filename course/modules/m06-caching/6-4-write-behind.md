# Lesson 6.4 · Write-behind

**Covers:** the write-behind pattern (also called write-back), step by step; why it makes writes fast; how much can be lost when the cache fails before saving; and which data in our pipeline can, and cannot, accept that risk. **Does not cover:** write-through (Lesson 6.3), durable queues and background jobs as a safer way to defer work (Module 7), or how databases protect their own writes (Module 5).

## 1 · The idea

Think of a busy café that takes orders on a notepad at the counter. The cashier says "got it" the moment she writes the order down. Every half hour, someone carries the notepad's pages to the office and types them into the accounts. Customers never wait for the typing. But if the notepad is lost before it reaches the office, those orders vanish from the accounts, even though every customer was told "got it".

That is **write-behind**. The application writes to the cache and gets its "OK" straight away. The cache saves the change to the database **later**, in the background, often in batches.

![Write-behind confirms once the cache has the change and saves to the database later](../../.gitbook/assets/diagrams/m06-write-patterns.png)

*Middle row: write-behind. The dashed orange arrow is the part that can be lost.*

Step by step:

1. The application writes a change to the cache.
2. The cache confirms at once. The writer moves on.
3. Some time later (every few seconds, every few minutes, or when enough changes have gathered), the cache sends the waiting changes to the database together.

Compare this with write-through (Lesson 6.3): there the "OK" waited for both saves. Here it waits for one, the fast one.

**What it does well.**

- **Writes are very fast.** The writer waits only for memory, never for the database.
- **Bursts are absorbed.** If a thousand changes arrive in a second, the cache takes them all and passes them on at a pace the database can handle.
- **Batches are cheaper.** Saving a hundred changes in one go costs the database much less than a hundred separate saves. And if the same value changes ten times before the batch goes out, only the last value needs saving: the other nine writes cost the database nothing.

**What it risks: losing writes.** This is the heart of the lesson. Between step 2 and step 3, the only copy of the change is in the cache, which usually lives in memory. If the cache machine crashes, restarts or is replaced in that window, the changes it was holding are gone, and everyone who wrote them was already told "OK".

How much can be lost is simple arithmetic: **writes per second × seconds between saves**. Say (as an example) 50 writes a second and a save every 30 seconds: up to 1,500 confirmed writes may be in the cache at any moment. A crash at the wrong second loses all of them. Shorter intervals lower the risk and give up some of the batching benefit. Some cache products can also keep a log on disk or a copy on a second machine, which shrinks the risk again at some cost in speed and money. None of these makes the risk zero.

**The other costs.**

- **The database is behind.** Anything that reads the database directly (a report, another service, a person running a query) sees old data until the next save. It is eventual consistency (Lesson 3.3) by design.
- **Order and errors get harder.** If one change in a batch is rejected by the database (a broken value, a rule it breaks), the writer is long gone and cannot be told. Someone must notice and decide what to do. If changes are saved out of order, an older value can overwrite a newer one.
- **More moving parts.** Write-behind needs a background process, retries, monitoring of how much is waiting, and a plan for a crash. It is the most complex of the four patterns in this module.

A related idea you will meet in Module 7 is a **durable queue**: instead of keeping waiting changes in a cache's memory, the application puts them in a queue that stores them safely, and a worker saves them later. It keeps most of the speed and removes most of the risk. When people want "fast writes, saved later", that is often the better tool.

## 2 · Why it matters

- **"OK" is a promise.** With write-behind, "OK" means "the cache has it", not "it is saved". Everyone who relies on that OK must be fine with the difference.
- **The loss is silent.** Nobody gets an error when write-behind loses data. The writes were confirmed and then they were not there. You find out later, if at all.
- **It makes the right data fast.** For high-volume data where losing a few seconds of changes is acceptable, it saves the database a great deal of work.
- **It is a deliberate choice, not a default.** Use it when you can name the data, the window, and why losing that window is acceptable. Otherwise, use write-through or a queue.

## 3 · In our pipeline

The test for every piece of data is one question: **if the last 30 seconds of changes vanished, would anyone be harmed?**

Data that can accept the risk:

- **Usage counters.** How many times each document was cited, how many questions each group asked today. Losing half a minute of counts in a rare crash changes a dashboard by a fraction of a percent.
- **"Last used" times.** When each cached answer or each document was last read, used for tidying up. Losing a few is harmless.
- **Answer feedback, possibly.** Thumbs up or down on answers. Losing a few votes in a crash is usually acceptable for improving quality over weeks. If the feedback is used for something stricter, such as a formal review, treat it like the next list.

Data that must **not** use write-behind:

- **Permission changes.** If "remove this person from Finance" sits in a cache and is lost, the person keeps access, and nobody knows. Permission changes need to be saved before anyone is told "done".
- **Document deletions and takedowns.** A request to remove a document from the index (outdated, wrong, or legally required) must not vanish in a crash.
- **Ingestion progress.** The record of which documents have been collected and at which version. Losing it can mean documents silently skipped, or collected and embedded twice (wasted money).
- **Audit records.** Who asked what, and what they were shown, if the organisation keeps such a log. A log with silent gaps defeats its purpose.

For these, use write-through (Lesson 6.3) or a durable queue (Module 7).

Questions to bring to the team:

- Which data does the pipeline write at high volume? Counters, logs, feedback, anything else?
- For each, how much could be lost without anyone being harmed: none, a few seconds, a few minutes?
- Is anything in the pipeline already confirmed before it is saved, perhaps without anyone having decided it?

## 4 · Try it

Work out the risk window. About 10 minutes. All numbers are examples.

1. The pipeline records a "cited" count each time an answer cites a document. At the busy hour that is 40 writes a second. The write-behind cache saves every 60 seconds. How many writes could a crash lose?
2. The team shortens the save interval to 5 seconds. How many now?
3. Someone proposes using the same cache for permission changes, "because there are only about 20 a day, so the risk is tiny". Is the risk tiny? Write one sentence.
4. Pick one piece of data in our pipeline that you think could use write-behind, and one that must not. Give the reason for each in a line.

**What you should see:** (1) 40 × 60 = 2,400 writes. (2) 40 × 5 = 200 writes. (3) The *chance* of losing one is small, but the *harm* of losing one is high: a person keeps access they should have lost, and nothing reports it. Risk is chance times harm, and here the harm is a security failure, so write-behind is the wrong choice regardless of volume. (4) Answers vary; a good one ties the choice to what happens if the last few seconds vanish.

## 5 · Check yourself

1. When does a write-behind write get its "OK"? **As soon as the cache has it, before the database has saved it.**
2. How do you estimate how much write-behind can lose? **Writes per second multiplied by the seconds between saves to the database.**
3. Name two benefits of write-behind. **Very fast writes, and fewer, cheaper saves to the database because changes are batched (repeated changes to the same value collapse into one).**
4. Why must permission changes not use write-behind? **A lost permission change is silent and leaves someone with access they should not have; the harm is too high whatever the chance.**
5. What safer tool often gives similar speed? **A durable queue that stores waiting changes safely until a worker saves them (Module 7).**

## 6 · Design note

List the data our pipeline writes at high volume. For each item, write how much loss is acceptable (none, seconds, minutes) and therefore whether write-behind is allowed. Name at least one item that must never be confirmed before it is saved. Add it to section 6 of your design document.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Write-behind" node under caching strategies.
- Donne Martin, *The System Design Primer*: "Write-behind (write-back)", with its disadvantages (data loss if the cache goes down first, more complexity).
- Microsoft Azure Architecture Center: "Cache-Aside pattern" and the best-practice guidance on caching, for the read side and for consistency between a cache and its store.

All text and examples in this lesson are original. All numbers are examples.

</details>

<details>

<summary>Video script</summary>

Picture a busy café that takes orders on a notepad at the counter. The cashier says got it, the moment she writes the order down.

Every half hour, someone carries the notepad's pages to the office and types them into the accounts. Customers never wait for the typing.

But if the notepad is lost before it reaches the office, those orders vanish from the accounts. Even though every customer was told: got it.

[ pause ]

That's write-behind, also called write-back. The application writes to the cache and gets its OK straight away. The cache saves the change to the database later, in the background, often in batches.

Compare it with write-through. There, the OK waited for both saves. Here, it waits for one. The fast one.

What does that buy? Writes are very fast, because the writer only waits for memory. Bursts are absorbed: a thousand changes in one second, passed on at a pace the database can handle. And batches are cheaper. A hundred changes in one go cost much less than a hundred separate saves. If the same value changes ten times before the batch goes out, only the last one needs saving.

[ pause ]

Now the heart of this lesson. Between the OK and the save, the only copy of the change is in the cache, usually in memory. If that machine crashes, restarts, or is replaced in that window, the changes are gone. And everyone who wrote them was already told OK.

How much can be lost? It's simple arithmetic. Writes per second, times seconds between saves. Say fifty writes a second, saved every thirty seconds. That's up to one thousand five hundred confirmed writes sitting in the cache at any moment. A crash at the wrong second loses all of them.

Shorter intervals lower the risk, and give up some of the batching. Some products keep a log on disk, or a copy on a second machine. That shrinks the risk again. None of it makes the risk zero.

And the loss is silent. Nobody gets an error. The writes were confirmed, and then they weren't there.

There are other costs. The database is always a little behind, so anything that reads it directly sees old data. If one change in a batch is rejected, the writer is long gone and can't be told. And it's the most complex pattern in this module: background saving, retries, monitoring, and a plan for a crash.

In module seven you'll meet a safer tool for the same wish: a durable queue. Changes wait somewhere that stores them safely, and a worker saves them later. Most of the speed, most of the risk removed.

[ pause ]

So in our pipeline, ask one question of every piece of data. If the last thirty seconds of changes vanished, would anyone be harmed?

Usage counters, like how often each document was cited? No real harm. A dashboard is off by a fraction of a percent.

Last used times, for tidying up? Harmless.

Thumbs up and down on answers? Usually fine, unless they feed something stricter.

But permission changes? If remove this person from Finance sits in a cache and is lost, the person keeps access, and nobody knows. Never write-behind.

Document deletions and takedowns? Never. Ingestion progress, which documents were collected at which version? Losing it means documents silently skipped, or embedded twice. Audit records? A log with silent gaps defeats its purpose.

Remember what OK means here. Not saved. Just: the cache has it. Everyone who relies on that OK has to be fine with the difference. If you can't name the data, the window, and why losing that window is acceptable, use write-through or a queue instead.

[ pause ]

Here's the trap in the exercise on the page. Someone says: there are only twenty permission changes a day, so the risk is tiny. The chance is small. But risk is chance times harm. And here the harm is a security failure.

The arithmetic in the exercise is quick. Forty cited counts a second, saved every sixty seconds. That's two thousand four hundred writes a crash could lose. Shorten the interval to five seconds, and it's two hundred. For a counter, either is fine. For anything that controls access, even one is too many.

For your design document, list the data the pipeline writes at high volume. For each, write how much loss is acceptable. None, a few seconds, or a few minutes. And name at least one thing that must never be confirmed before it's saved.

Next, the last pattern: refresh-ahead, where the cache reloads popular answers before they expire.

</details>
