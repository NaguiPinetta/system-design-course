# Key points · 6.1 Where caches live

## What this lesson covers
at: what a cache is, hits, misses and the hit rate
What a **cache** is, hits, misses and hit rate, the **five places** a cache can sit, expiry with a TTL, eviction rules like LRU, and what our pipeline could reuse.

## The librarian's cards
at: Picture a reference librarian who gets the same few questions
After the third time, the librarian keeps answer cards on her desk. That desk is a **cache**: a small, fast store of copies of slow results. It **never holds the only copy**.

## Hit, miss, hit rate
at: the result is in the cache, so it comes back at once
A **hit** comes back at once. A **miss** does the slow work and usually keeps a copy. The **hit rate** is the share of hits: 40 of 100 is 40%.

## Hit rate decides its worth
at: The hit rate decides whether a cache is worth having
The hit rate decides if a cache is worth having. At **2%** it is mostly extra machinery; at **60%** it removes more than half the slow work.

## Eviction
at: Fast storage (memory) is expensive and limited
Memory is limited, so the **eviction policy** picks what goes. **LRU**, the usual default, drops the card unused longest. **LFU** drops the least used; **FIFO** the oldest.

## Stale entries, TTL and invalidation
at: The original can change.
A card that no longer matches is **stale**. A **TTL** throws entries out after, say, an hour: longer means more hits and more staleness. **Invalidation** deletes on change: more precise, but harder.

## Many layers on the way
at: A single question can pass several caches
One question can pass several caches on its way through a system: browser, CDN, reverse proxy, application and database. Each sits at a different distance from the person.

![A request passes the browser, a CDN, a reverse proxy, the application and the database, each of which can cache](../../.gitbook/assets/diagrams/m06-cache-layers.png)

## The five places
at: The browser keeps files it has already downloaded
- **Client:** files the browser already has.
- **CDN:** files the same for everyone.
- **Web server:** responses identical for every caller.
- **Database:** memory you tune.
- **Application:** our own choice, in a shared in-memory store.

## Closer is faster, but knows less
at: the closer a cache is to the person, the faster a hit
A browser or CDN **can't check permissions**; the application can. So anything depending on who asks is cached only in the **application layer**.

## Raw results or finished objects
at: Inside the application you can keep raw lookup results
Keep **raw lookup results** (found chunks) or **finished objects** (an answer with sources). Finished objects save more per hit but depend on more originals, so they're harder to keep correct.

## Speed, cost, limits
at: A hit from memory takes milliseconds or less.
A hit takes **milliseconds**; a search plus model call takes seconds. Every hit is a **call not paid for**, and hits don't count against the provider's limit.

## Correctness
at: A cache is a second copy, and copies drift.
A cache is a second copy, and copies drift: a small **eventual consistency** decision. How stale, for how long? **A fast wrong answer is worse than no cache.**

## Embeddings: the safest cache
at: When a document is re-collected, most chunks are often unchanged
Key by a **fingerprint** of the chunk's exact text plus the model name. Unchanged chunks hit; changed ones miss. It **can't go stale**, since changed content changes the key.

## Retrieval results and whole answers
at: The chunks found for a question: reusable when many ask
**Retrieval results** are reusable but go stale and differ by access. **Whole answers** save the most and risk the most: to the wrong person, a **leak**; after a change, **wrong**.

## The key must hold everything
at: a cache key must include everything that changes the result
**A cache key must include everything that changes the result**: the question, the asker's **permission scope**, and a version. Question text alone is never safe.

## Questions for the team
at: How many permission groups are there
How often do people repeat the same question? How many permission groups are there, and do most share a few? How often do the most-asked documents change?
