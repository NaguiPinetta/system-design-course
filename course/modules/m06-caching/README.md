# Module 6 · Caching

Which answers and embeddings can be reused, and for how long: where caches can sit, the four common ways to fill
and update one, and how a knowledge pipeline can save time and model calls without serving stale answers or
showing people what they may not see.

| | Page | Time |
|---|---|---|
| 6.1 | [Where caches live](6-1-where-caches-live.md) | 30 min |
| 6.2 | [Cache-aside](6-2-cache-aside.md) | 30 min |
| 6.3 | [Write-through](6-3-write-through.md) | 25 min |
| 6.4 | [Write-behind](6-4-write-behind.md) | 25 min |
| 6.5 | [Refresh-ahead](6-5-refresh-ahead.md) | 25 min |
| 6.6 | [Designing with AI: deciding what to cache](6-6-designing-with-ai-deciding-what-to-cache.md) | 15 min |
| Lab 10 | [Cache hit rate, expiry and stale answers](lab-10-cache-hit-rate.md) | 40 min |

**By the end of this module** you can explain hits, misses, the hit rate, expiry and eviction; say which layer can
cache what and why answers can only be cached inside our own system; choose between cache-aside, write-through,
write-behind and refresh-ahead for each piece of data; design a cache key that includes the permission scope;
say what removes a cached answer when a document changes; and judge which data can never accept lost writes.

**Adds to the design kit:** the [caching policy](../../kit/caching-policy.md).

**Design review (optional, about an hour):** fill the caching policy together, one row per cached item. Agree
on the full key for answers (with the permission scope), the TTL and the freshness requirement it comes from,
what happens when a document is changed, deleted or restricted, and which data must never use write-behind.
Check the expected hit rates against the question log, if there is one.
