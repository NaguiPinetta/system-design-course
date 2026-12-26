# Lesson 6.3 · Write-through

**Covers:** the write-through pattern, step by step; why it keeps the cache current; what it costs on every write; what to do about entries nobody reads; and where it fits in our pipeline (document records, permission data, the embedding cache). **Does not cover:** filling the cache on reads (cache-aside, Lesson 6.2), saving to the database later (write-behind, Lesson 6.4), or how databases themselves store and replicate data (Module 5).

## 1 · The idea

Imagine the librarian's desk again, but now the library also has an editor who changes the answers. In cache-aside, the editor updates the shelves and the cards on the desk stay wrong until they expire or someone throws them away. The librarian finds out about changes only by accident.

So the library agrees a new rule: **every change goes through the desk**. The editor hands the new answer to the librarian, who updates her card *and* walks it to the shelves, and only then says "done". The desk is never behind the shelves, because the desk is how changes reach the shelves.

That is **write-through**. Every write goes to the cache and to the database (the lasting copy) as part of the same operation, and the write is confirmed only when both have it.

![Write-through saves to both before saying OK; write-behind says OK at once and saves later; refresh-ahead reloads popular items before they expire](../../.gitbook/assets/diagrams/m06-write-patterns.png)

*Top row: write-through. The person's wait includes both saves. The next two rows are Lessons 6.4 and 6.5.*

Step by step:

1. The application writes a change (a new value for a key) to the cache.
2. The change is saved to the database straight away, in the same operation.
3. Only when both have it does the application get its "OK".

In some products the cache itself passes the write on to the database; in others the application writes to both, one after the other. For a designer, the important part is the promise, not who does the forwarding: **after a confirmed write, the cache and the database agree.**

**What it does well.**

- **Reads after a write are fresh.** The cache is updated as part of the write, so the next read is a hit with the new value. There is no window where the cache serves the old copy, as long as every change goes through this path.
- **Nothing is lost when the cache fails.** The database already has every confirmed write. If the cache dies, you lose speed, not data.
- **It is easy to reason about.** One path for changes, one promise. Fewer surprises than a mix of patterns.

**What it costs.**

- **Every write is slower.** The writer waits for two saves instead of one. For something written rarely and read often, this does not matter. For something written constantly, it adds up.
- **The cache fills with things nobody reads.** Every write lands in the cache, whether or not anyone will ask for it. A document record updated during a bulk import takes cache space even if nobody ever searches for it. The usual remedy is to give write-through entries a TTL as well, so unread entries fall out over time.
- **A new or restarted cache starts empty.** Write-through only fills the cache on writes. After a restart, entries that have not changed recently are missing. So write-through is almost always combined with cache-aside for reads: on a miss, fetch and fill as usual.
- **Changes that bypass the path break the promise.** If someone edits the database directly (a fix-up script, another tool), the cache never hears about it. Write-through is only as good as the discipline of sending every write through it.
- **The two saves can disagree.** If the cache save succeeds and the database save fails, the application must undo the cache entry or the cache now holds a value the database does not. Robust products handle this for you; if you build it yourself, it is a known source of bugs. A simple rule helps: save to the database first, and only then update (or delete) the cache entry.

## 2 · Why it matters

- **It answers "will people see my change at once?"** In Lesson 3.3 you met read-your-own-writes. Write-through gives every reader that guarantee for data that goes through the cache.
- **It trades write speed for read freshness.** That is a good trade for data that is read far more often than it is written, and a bad one for data written constantly.
- **It does not remove the database.** The database stays the lasting copy. Write-through is about keeping a fast copy honest, not about replacing storage.
- **It is rarely used alone.** Real designs pair it with cache-aside for reads and a TTL for tidying up. Recognising the combination helps you read other people's designs.

## 3 · In our pipeline

Most of what our pipeline caches is *read*, not written: answers and search results are produced by reading, so cache-aside fits them. Write-through fits the places where the pipeline writes something that is then read many times.

- **Document records in the metadata store.** Each document has a record: its source, its version, when it was last collected, who may read it. The question service reads these records constantly (to show sources, to check versions). The ingestion workers write them when something changes. Writing through to a cache means every read after an update sees the new version straight away.
- **Permission data.** The list of groups that may read each document, and the groups each person belongs to, is read on every question. If that data is cached, it must not lag behind: a person removed from a group must lose access now, not in an hour. Write-through keeps the cached copy in step with every change that goes through the pipeline. Two honest cautions: changes made outside the pipeline (in the company's directory, say) do not go through this path, so they still need a short TTL or a notification; and for the most sensitive checks, many teams read permissions from the authoritative source every time and do not cache them at all.
- **The embedding cache, on the document path.** When a worker embeds a new chunk, it can write the result to the index and to the embedding cache together. The next time the same text appears (in another document, or after a re-collection), it is already cached. This is write-through used to warm a cache, combined with cache-aside lookups.

**Where it does not fit:** whole answers. Answers are not written by anyone; they are produced on demand. There is nothing to write through. What changes is the documents behind them, and the right response to that is invalidation (Lesson 6.2), not write-through.

Questions to bring to the team:

- Which records does the question service read on every question? Are any of them cached today?
- Can anything change permissions without going through the pipeline (the company directory, an admin tool)? How would the cache find out?
- How long may a permission change take to apply? Seconds, minutes, an hour?

## 4 · Try it

Decide which pattern fits. About 10 minutes. For each item, choose **cache-aside only**, **write-through plus cache-aside**, or **do not cache**, and write one line of reasoning.

1. The record for each document (version, title, link), read on every answer to show sources, updated when a document changes.
2. The answer to "what is the travel expense limit?" for one permission group.
3. The groups a person belongs to, read on every question, changed by an admin tool that the pipeline controls.
4. A log of every question asked, written once and read only in a monthly report.
5. The embedding of a chunk, written by the document worker, looked up whenever the same text is seen again.

**What you should see:** (1) write-through plus cache-aside: read often, written rarely, and readers must see the new version at once. (2) cache-aside only: nobody writes answers; they are produced by reading, and invalidated when documents change. (3) write-through plus cache-aside, with a short TTL as a backstop, or do not cache at all if your team prefers to read permissions fresh every time: both are defensible. (4) do not cache: it is written once and almost never read, so a cache would only take space. (5) write-through plus cache-aside: the worker writes it once, and later lookups hit.

## 5 · Check yourself

1. When is a write-through write confirmed? **Only after both the cache and the database have saved it.**
2. What is the main cost of write-through? **Every write is slower, because the writer waits for two saves instead of one.**
3. Why is write-through usually combined with cache-aside? **Write-through only fills the cache on writes; after a restart, or for data not changed recently, reads still need to fetch on a miss and fill the cache.**
4. What breaks the write-through promise? **Any change that bypasses the path, such as a script editing the database directly; the cache never hears about it.**
5. Why does write-through not fit whole answers? **Answers are not written by anyone; they are produced on demand by reading, so there is no write to pass through. Document changes call for invalidation instead.**

## 6 · Design note

List the data our pipeline writes and then reads on every question (document records, permission data, anything else). For each, write whether its cache should be write-through, cache-aside, or not cached, and how long a change may take to show. Add it to section 6 of your design document.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Write-through" node under caching strategies.
- Donne Martin, *The System Design Primer*: "Write-through", with its disadvantages (slow writes, unread data in the cache, empty new nodes).
- Microsoft Azure Architecture Center: "Cache-Aside pattern", for the read side that write-through is usually paired with, and the best-practice guidance on caching.

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Back to the librarian's desk. But now the library has an editor who changes the answers.

With cache-aside, the editor updates the shelves, and the cards on the desk stay wrong until they expire, or until someone throws them away. The librarian only finds out about changes by accident.

So the library makes a new rule. Every change goes through the desk. The editor hands the new answer to the librarian. She updates her card, walks it to the shelves, and only then says: done.

The desk is never behind the shelves, because the desk is how changes reach the shelves.

[ pause ]

That's write-through. Every write goes to the cache and to the database together, and it's confirmed only when both have it.

In some products the cache passes the write on by itself. In others, the application writes to both. For a designer, what matters is the promise: after a confirmed write, the cache and the database agree.

What does that buy you? Reads after a write are fresh. The next read is a hit, with the new value. Nothing is lost if the cache dies, because the database already has every confirmed write. And it's easy to reason about. One path for changes, one promise.

[ pause ]

What does it cost? Every write is slower. The writer waits for two saves instead of one. For things written rarely and read often, that doesn't matter. For things written constantly, it adds up.

The cache also fills with things nobody reads. Every write lands in it, whether or not anyone will ask. The usual fix: give these entries a time to live too, so unread ones fall out.

A restarted cache starts empty, because write-through only fills it on writes. So it's almost always paired with cache-aside for reads. On a miss, fetch and fill, as before.

And the promise only holds if every change goes through the path. If someone edits the database directly with a script, the cache never hears about it.

One more trap. The two saves can disagree. If the cache save works and the database save fails, the cache now holds something the database doesn't. A simple rule helps: save to the database first, then update the cache.

[ pause ]

Where does this fit in our pipeline? Most of what we cache is produced by reading. Answers, search results. Nobody writes them. So write-through doesn't fit answers. What changes there is the documents behind them, and the right response to that is invalidation.

Write-through fits where the pipeline writes something that is then read many times.

Document records. Each document has a version, a title, a link, and who may read it. The question service reads these constantly. The workers write them when something changes. Write through, and every read after an update sees the new version.

Permission data. Who belongs to which group, and which groups may read each document. Read on every question. A person removed from a group must lose access now, not in an hour. Write-through keeps the cached copy in step with every change that goes through the pipeline.

Two honest cautions there. Changes made outside the pipeline, in the company directory say, don't go through this path. They still need a short time to live, or a notification. And for the most sensitive checks, many teams don't cache permissions at all. They read them fresh every time.

And the embedding cache. When a worker embeds a chunk, it writes the result to the index and to the cache together. Next time the same text shows up, it's a hit.

Try the exercise on the page. Five pieces of data, three choices. Notice that more than one answer can be defensible, as long as you can say how long a change may take to show.

Let's walk through two of them. The record for each document, read on every answer to show sources, and updated when the document changes. That's write-through plus cache-aside. It's read far more often than it's written, and readers must see the new version at once. A log of every question, written once and read in a monthly report? Don't cache it at all. It would only take space.

For your design document, list the data the pipeline writes and then reads on every question. For each, choose write-through, cache-aside, or no cache. And write down how long a change may take to show.

Next, the risky cousin: write-behind, where the OK comes before the save.

</details>
