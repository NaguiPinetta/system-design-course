# Key points · 6.2 Cache-aside

## What this lesson covers
at: the cache-aside pattern (also called lazy loading)
The **cache-aside** pattern step by step, its strengths and weaknesses, **invalidating** entries, the rush of misses after a restart, and how it fits retrieval results, answers and embeddings.

## The librarian fills as she goes
at: She never fills the desk in advance.
She checks the desk first; if the card isn't there, she fetches the answer and writes a card on the way back. In **cache-aside** the cache sits to one side; the **application is in charge**.

![The application asks the cache; on a hit it uses the copy; on a miss it does the work and stores the result](../../.gitbook/assets/diagrams/m06-cache-aside.png)

## Three steps
at: for the result, using a key
1. **Ask the cache** with a key.
2. **On a hit**, use the copy.
3. **On a miss**, do the slow work and **store a copy** with a TTL.

Nothing is cached until needed: **lazy loading**.

## What it does well
at: The cache fills with what people actually ask
It caches **only what's requested**, so a small cache goes far. **A broken cache isn't a broken system**: every request is a miss, slower but correct. It's simple and general.

## Misses, waits and staleness
at: A miss means a trip to the cache, then the full work
A miss is a little slower than **no cache**; with a low hit rate it makes things worse. The **first person always waits**. Entries go **stale** until the TTL runs out or something invalidates them.

## Cache stampede
at: After a restart, or after the cache has been cleared
After a restart every request misses, and many may do the same slow work at once: a **cache stampede**. Let only the **first request** for a key do the work while others wait.

## Delete, don't update
at: the safe move is usually to **delete** the cached entry
On change, **delete** the entry; the next request fetches fresh. Updating risks a **race** leaving the older value. The hard part is knowing **which** entries to delete.

## TTL as safety net
at: The TTL is your safety net
The **TTL** catches what invalidation misses. Set it from "how stale may this be?" If changes must show within **30 minutes**, no answer lives longer than that.

## Default, fails safe on availability
at: When someone says "we added a cache"
"We added a cache" usually means cache-aside. Losing it costs **speed and money, not correctness**, so it's a low-risk first cache.

## Freshness and hit rate
at: It does not fail safe on freshness.
Without invalidation, an entry is as **stale as its TTL** allows; someone must pick that number. If questions rarely repeat, nothing is saved. **Measure before you build.**

## Embeddings
at: Before sending a chunk to the embedding service
Key: a **fingerprint** of the chunk text plus the **model name**. No TTL needed. Switching models changes the key, so every chunk misses once, as it should.

## Retrieval results and index version
at: The question service looks up the chunks found for a question.
Key: tidied question, **permission scope** and **index version**. Each indexer batch bumps the version, so old entries become **unreachable** and expire, at the price of discarding still-correct ones.

## Whole answers
at: plus the name of the model and the instructions used
Add the **model** and **instructions** to the key. Many teams store each answer's **cited documents** and delete answers when one changes, keeping more entries alive.

## Permission scope in the key
at: It does not have to be the person.
Use the **sorted list of the asker's groups**. More varied groups mean a lower hit rate. That's the right trade: **a lower hit rate is a cost, a leak is an incident**.

## Deletes and tighter permissions
at: When a document is deleted or its permissions tighten,
Waiting for the TTL **isn't acceptable**: permissions need strong, or close to strong, consistency. Invalidate at once, or **check permissions again** on every cache hit.

## Questions for the team
at: What should the TTL for answers be
What TTL fits the freshness number from Module 3? Do we record which documents each answer cited? How varied are people's permission groups?
