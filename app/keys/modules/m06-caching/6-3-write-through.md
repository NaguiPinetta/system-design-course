# Key points · 6.3 Write-through

## What this lesson covers
at: the write-through pattern, step by step
The **write-through** pattern, why it keeps the cache current, its cost on every write, entries nobody reads, and where it fits: document records, permission data, the embedding cache.

## Every change goes through the desk
at: Imagine the librarian's desk again
In cache-aside, edits to the shelves leave the cards wrong. New rule: **every change goes through the desk**, which updates its card and the shelves before saying "done".

## Write-through
at: Every write goes to the cache and to the database
**Write-through**: every write goes to the cache and to the database, the lasting copy, in one operation. It is confirmed only when **both** have it.

![Write-through saves to both before saying OK; write-behind says OK at once and saves later; refresh-ahead reloads popular items before they expire](../../.gitbook/assets/diagrams/m06-write-patterns.png)

## The promise
at: Only when both have it does the application get its "OK".
Write to the cache, save to the database straight away, then OK. Who forwards doesn't matter; the promise does: **after a confirmed write, the cache and the database agree**.

## Fresh, safe, simple
at: The cache is updated as part of the write
Reads after a write are **fresh hits**. If the cache dies, **no data is lost**, only speed. One path, one promise: easy to reason about.

## Slower writes
at: The writer waits for two saves instead of one.
**Every write is slower**: two saves instead of one. Fine for data written rarely, read often; it adds up for data written constantly.

## Unread entries and empty starts
at: Every write lands in the cache, whether or not anyone
Every write fills the cache, even unread ones, so give entries a **TTL**. A restarted cache starts **empty**, so pair it with **cache-aside** for reads.

## Bypassing the path
at: If someone edits the database directly
A fix-up script or other tool editing the database directly is never seen by the cache. Write-through is only as good as the **discipline** of sending every write through it.

## The two saves can disagree
at: If the cache save succeeds and the database save fails
If the cache save works and the database save fails, they **disagree**. A simple rule: **save to the database first**, then update or delete the cache entry.

## Fresh reads, slower writes
at: It answers "will people see my change at once?"
It gives every reader **read-your-own-writes**. It **trades write speed for read freshness**: good for data read far more than written.

## Not alone, not a replacement
at: It does not remove the database.
The database stays the **lasting copy**. Write-through is rarely used alone: real designs pair it with **cache-aside** for reads and a **TTL** for tidying up.

## Document records
at: Each document has a record: its source, its version
Our pipeline caches mostly reads, but **document records** are written by workers and read constantly. Writing through means every read after an update sees the **new version**.

## Permission data
at: The list of groups that may read each document
Permissions are read on every question and **must not lag**. Changes outside the pipeline, like the company directory, still need a **short TTL** or notification. For the most sensitive checks, many teams **don't cache** at all.

## Embeddings, not answers
at: When a worker embeds a new chunk, it can write the result
Writing new embeddings to the index and cache together **warms** the cache. **Whole answers** don't fit: nobody writes them. Changed documents call for **invalidation**.

## Questions for the team
at: Can anything change permissions without going through the pipeline
Which records are read on every question, and are any cached? Can permissions change outside the pipeline? How long may a permission change take to apply?
