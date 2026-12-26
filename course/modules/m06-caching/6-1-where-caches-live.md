# Lesson 6.1 · Where caches live

**Covers:** what a cache is, hits, misses and the hit rate, the five places a cache can sit (client, CDN, web server, database, application), expiry with a time to live, eviction rules such as "least recently used", and what our pipeline could reuse. **Does not cover:** the HTTP headers that control browser caching (Lesson 1.3), how a CDN works (Lesson 4.1), or the patterns for filling and updating a cache (Lessons 6.2 to 6.5).

## 1 · The idea

Picture a reference librarian who gets the same few questions all day: "Where is the holiday policy?" After the third time, she writes the answers on cards and keeps them on her desk. Common questions now take a glance instead of a walk to the shelves; rare ones still need the walk.

That desk of cards is a **cache**: a small, fast store that keeps copies of results that are slow or costly to produce, so the next request for the same thing can reuse them. A cache never holds the only copy: the original lives elsewhere (the shelves, the database, the model).

Three words come with every cache:

- **Hit:** the result is in the cache, so it comes back at once.
- **Miss:** it is not there, so the system does the slow work and, usually, keeps a copy for next time.
- **Hit rate:** the share of requests that are hits. If 100 questions arrive and 40 are answered from the cache, the hit rate is 40%.

The hit rate decides whether a cache is worth having: at 2% it is mostly extra machinery; at 60% it removes more than half of the slow work.

**Why a cache cannot keep everything.** Fast storage (memory) is expensive and limited, so a cache has a size limit. When it is full and a new result arrives, something must go. The rule that picks what goes is the **eviction policy**. The common ones, in plain words:

- **Least recently used (LRU):** throw out the card nobody has looked at for the longest time. This is the usual default, because what was used recently tends to be used again soon.
- **Least frequently used (LFU):** throw out the card used the fewest times.
- **First in, first out (FIFO):** throw out the oldest card, however popular.

**Why a cache cannot keep anything forever.** The original can change. If the holiday policy is updated, the librarian's card is now wrong. A card that no longer matches the original is called **stale**. The simplest protection is an expiry time on every entry, its **time to live (TTL)**: after, say, one hour, the entry is thrown out and the next request fetches a fresh copy. Lesson 4.1 met the same trade-off at the edge: a long TTL means more hits and more staleness; a short TTL means fresher results and more misses. The other protection is **invalidation**: deleting an entry the moment its original changes. It is more precise and harder: something must notice the change and know which entries depend on it.

**Where caches live.** A single question can pass several caches on its way through a system. Each sits at a different distance from the person.

![A request passes the browser, a CDN, a reverse proxy, the application and the database, each of which can cache](../../.gitbook/assets/diagrams/m06-cache-layers.png)

*Every layer can keep copies, but only the application knows who is asking and what they may see.*

1. **Client.** The browser keeps files it has already downloaded (the chat app's scripts, styles and images), for as long as the HTTP headers allow (Lesson 1.3). Nothing is faster than not asking at all.
2. **CDN.** Edge servers near the person keep files that are the same for everyone (Lesson 4.1).
3. **Web server.** A reverse proxy at our front door (Lesson 4.3) can keep whole responses, but only those identical for every caller.
4. **Database.** Databases keep recently used data in memory on their own. You tune this rather than design it.
5. **Application.** Our own code decides what to keep: a search result, an answer, an embedding. Usually this lives in a separate in-memory store (a key-value store, which Module 5 introduces) that all copies of a service share. This is the cache we design in this module.

The pattern across the five: **the closer a cache is to the person, the faster a hit, and the less it knows**. A browser or a CDN cannot check permissions. The application can. That is why, for a knowledge pipeline, anything that depends on who is asking can only be cached in the application layer.

Inside the application you can keep raw lookup results (the chunks a search found) or finished objects built from several lookups (an answer with its sources). Finished objects save more per hit and are harder to keep correct, because they depend on more originals.

## 2 · Why it matters

- **Speed.** A hit from memory takes milliseconds or less. The work it replaces, a search plus a model call, can take seconds.
- **Cost.** Model and embedding calls are often billed per use. Every hit is a call not paid for.
- **Limits.** The model provider's limit does not grow with copies (Lesson 4.5); hits do not count against it.
- **Correctness.** A cache is a second copy, and copies drift. Every cache is a small eventual consistency decision (Lesson 3.3): how stale may this be, and for how long? A fast wrong answer is worse than no cache.

## 3 · In our pipeline

Three things in a knowledge pipeline are worth considering, from safest to riskiest.

- **Embeddings of unchanged chunks.** When a document is re-collected, most chunks are often unchanged, and embedding them again costs money for the same numbers. If the cache key is a fingerprint of the chunk's exact text plus the name of the embedding model, an unchanged chunk is a hit, and a changed chunk has a new fingerprint, so it is a miss. This cache cannot go stale: when the content changes, the key changes. It is the safest cache in the pipeline.
- **Retrieval results.** The chunks found for a question: reusable when many ask the same thing, stale when a document changes, and different for each person's access.
- **Whole answers.** The biggest saving per hit (no search, no model call) and the biggest risk. An answer is built from specific documents, filtered by permissions, at a specific moment. Serve it to the wrong person and it is a leak. Serve it after the document changed and it is wrong.

The rule that follows: **a cache key must include everything that changes the result.** For an answer, that means the question, the permission scope of the person asking (for example their access groups), and something that changes when the underlying documents change (a version number). Leave the permission scope out and the cache becomes a way around access control. The question text alone is never a safe key for an answer.

Questions to bring to the team:

- How often do people ask the same question in the same words? Has anyone looked at the question log?
- How many permission groups are there, and do most people share a few of them?
- How often do the most-asked-about documents change?

## 4 · Try it

Work out a hit rate by hand. About 10 minutes, with paper.

Here are 16 example questions, in the order they arrive, using letters for different questions:

`A B A C A D B A E A B F A C G A`

1. **Unlimited cache, no expiry.** The first time a letter appears it is a miss; every repeat is a hit. Count the hits and work out the hit rate.
2. **A cache that holds only 2 answers, least recently used.** Write the two cache slots after each question. On a miss with the cache full, throw out the letter used least recently. Count the hits again. Then repeat with room for 3.
3. **Look at the letters.** How many different questions were there, and how many appeared only once?

**What you should see:** with an unlimited cache, 9 of 16 are hits (56%): seven different questions, so seven misses. With room for only 2, the hits drop to 3 (19%), all of them on A: even the most popular question is thrown out whenever two other questions arrive in a row. With room for 3, the hits jump to 7 (44%), close to the unlimited cache. A cache that is too small for the questions people repeat loses most of its value; one just big enough for them gets most of it. Four questions (D, E, F, G) were asked once: no cache of any size helps them. That is the shape of real question traffic: a few popular questions and a long tail of one-offs.

## 5 · Check yourself

1. What is a hit rate? **The share of requests answered from the cache; 40 hits out of 100 requests is a 40% hit rate.**
2. What does a "least recently used" eviction policy throw out? **The entry that has gone unused for the longest time when the cache is full and a new entry needs room.**
3. What is the difference between expiry and invalidation? **Expiry throws an entry out after a set time (its TTL), whether or not it changed; invalidation deletes it when its original changes.**
4. Why can only the application layer cache answers in our pipeline? **Only the application knows who is asking and what they may see; the browser, CDN and reverse proxy cannot check permissions.**
5. Why can an embedding cache keyed by a fingerprint of the chunk text not go stale? **When the text changes, the fingerprint changes, so the old entry is simply never asked for again.**

## 6 · Design note

In section 6 of your design document, list every result the pipeline could reuse (embeddings, search results, answers, anything else), and for each write the layer where it would be cached and what its cache key must contain. Mark any item whose key would need the permission scope.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Caching" and its nodes "Client Caching", "CDN Caching", "Web Server Caching", "Database Caching" and "Application Caching".
- Donne Martin, *The System Design Primer*: "Cache", including client, CDN, web server, database and application caching, and caching at the query and object level.
- Microsoft Azure Architecture Center: "Cache-Aside pattern" and the best-practice guidance on caching.

All text and examples in this lesson are original. The hit rates in the exercise come from the example sequence.

</details>

<details>

<summary>Video script</summary>

Picture a reference librarian who gets the same few questions all day long. Where is the holiday policy? How do I reset my password?

After the third time, she writes the answers on cards and keeps them on her desk. Now the common questions take a glance instead of a walk to the shelves. The rare ones still need the walk.

That desk of cards is a cache. A small, fast store that keeps copies of results that are slow or costly to make, so the next request for the same thing can reuse them. And notice: a cache never holds the only copy. The original is still on the shelves.

[ pause ]

Three words come with every cache. A hit means the answer is on the desk, so it comes back at once. A miss means it isn't, so we do the slow work, and usually keep a copy for next time. And the hit rate is the share of requests that are hits. Forty out of a hundred is a forty percent hit rate.

The hit rate decides whether a cache is worth it. At two percent, it's mostly extra machinery. At sixty percent, more than half the slow work disappears.

Two limits shape every cache. First, it can't keep everything. Fast memory is expensive, so the cache has a size limit. When it's full, something has to go. The usual rule is least recently used: throw out the card nobody has looked at for the longest time. What was used recently tends to be used again.

Second, it can't keep anything forever. The original can change. If the holiday policy is updated, the card on the desk is now wrong. We call that stale. The simple protection is a time to live: after, say, an hour, the card is thrown away and the next request fetches a fresh one. The more precise protection is invalidation: throw the card away the moment the original changes. More precise, but harder, because something has to notice the change.

[ pause ]

Now, where do caches live? One question can pass several of them.

The browser keeps files it has already downloaded. The server tells it how long, with the headers from lesson one point three.

A CDN keeps files that are the same for everyone, near the people. That was lesson four point one.

The web server at our front door can keep whole responses, but only ones that are identical for every caller.

The database keeps popular data in memory on its own. You tune that more than you design it.

And then there's the application: our own code, deciding what to keep. A search result, an answer, an embedding. Usually in a separate in-memory store that all copies of the service share. That's the cache this module is about.

Here's the pattern across all five. The closer a cache is to the person, the faster a hit, and the less it knows. A browser or a CDN can't check who is allowed to see what. The application can. So for our pipeline, anything that depends on who is asking can only be cached in the application.

[ pause ]

What could our pipeline reuse? Three things, from safest to riskiest.

Embeddings of unchanged chunks. When a document is collected again, most of its chunks are often exactly the same. Embedding them again gives the same numbers and costs money. If the key is a fingerprint of the chunk's text, plus the model's name, an unchanged chunk is a hit. A changed chunk gets a new fingerprint. So this cache can't go stale.

Search results. Reusable when many people ask the same thing. But they go stale when documents change, and they differ by who is asking.

And whole answers. The biggest saving, and the biggest risk. Serve one to the wrong person and it's a leak. Serve it after the document changed, and it's wrong.

So here is the rule to remember. A cache key must include everything that changes the result. For an answer, that's the question, the permission scope of the person asking, and a version that changes when the documents change. The question text alone is never a safe key.

Try the exercise on the page: sixteen questions, once with an unlimited cache, then with room for only two answers, then three. You'll see the shape of real traffic: a few popular questions, and a long tail no cache can help.

For your design document, list everything the pipeline could reuse. Embeddings, search results, answers, anything else. For each one, write the layer where it would live, and what its key must contain. Then mark every item whose key needs the permission scope. That list is the start of this module's kit piece.

Next, we look at the most common way to fill a cache: cache-aside.

</details>
