# Lesson 6.2 · Cache-aside

**Covers:** the cache-aside pattern (also called lazy loading), step by step; what it does well and badly; invalidating an entry when its original changes; the rush of misses after a restart; and how cache-aside fits retrieval results, answers and embeddings in our pipeline. **Does not cover:** patterns that also handle writes (write-through in Lesson 6.3, write-behind in Lesson 6.4), or refreshing popular entries before they expire (Lesson 6.5).

## 1 · The idea

Go back to the librarian with her desk of answer cards. She never fills the desk in advance. When a question comes in, she first glances at the desk. If the card is there, she reads it out. If not, she walks to the shelves, finds the answer, gives it, and on the way back writes a card and puts it on the desk. Next time, it is there.

That is **cache-aside**. The cache sits to one side; it does not talk to the database or the model on its own. The application is in charge, and does three things:

![The application asks the cache; on a hit it uses the copy; on a miss it does the work and stores the result](../../.gitbook/assets/diagrams/m06-cache-aside.png)

*On a hit the slow source is never called. On a miss the application does the work and then fills the cache.*

1. **Ask the cache** for the result, using a key (for example, the question plus the asker's permission scope).
2. **On a hit**, use the cached copy. Done.
3. **On a miss**, do the slow work at the source (search the index, call the model), return the result to the person, and **store a copy** in the cache with a time to live.

Because entries are only added when someone asks for them, it is also called **lazy loading**: nothing is cached until it is needed.

**What it does well.**

- **Only requested results are cached.** The cache fills with what people actually ask, not with everything that might one day be asked. A small cache goes a long way when a few questions are popular.
- **A broken cache is not a broken system.** If the cache is down, every request is a miss: slower and more expensive, but still correct. The application simply goes to the source.
- **It is simple and general.** Any slow, repeatable result can be wrapped this way, without changing the database or the model.

**What it does badly.**

- **Every miss costs extra.** A miss means a trip to the cache, then the full work, then a write to the cache. A miss is a little slower than having no cache at all. With a low hit rate, cache-aside makes things worse.
- **The first person always waits.** Each entry starts with a miss, so the first person to ask a question pays the full time.
- **Entries can go stale.** Nothing updates a cached entry when its original changes. Until the TTL runs out, the cache keeps serving the old copy, unless something invalidates it.
- **A cold start brings a rush.** After a restart, or after the cache has been cleared, every request is a miss at once. If many people ask the same popular question in that moment, the application may do the same slow work dozens of times in parallel, all before the first result is stored. This is called a **cache stampede**. A common protection is to let only the first request for a key do the work, while the others wait a moment for its result.

**Invalidation: delete, don't update.** When the original changes, the safe move is usually to **delete** the cached entry, not to write a new value into it. The next request will be a miss and fetch a fresh copy. Updating the entry yourself risks a race: two changes close together can leave the older value in the cache if their updates arrive in the wrong order. Deleting avoids that. The harder part is knowing *which* entries to delete. That needs a record of what each entry depends on, or a key design that makes old entries unreachable (more on that below).

**Choosing the TTL.** The TTL is your safety net for everything invalidation misses. Set it from the question "how stale may this be?", which Lesson 3.3 taught you to answer with a number. If a changed document must be reflected in answers within 30 minutes, no answer may live in the cache longer than that, whatever else you do.

## 2 · Why it matters

- **It is the default.** When someone says "we added a cache", they usually mean cache-aside. Knowing its shape lets you ask the right questions about it.
- **It fails safe on availability.** Losing the cache costs speed and money, not correctness. That makes it a low-risk first cache.
- **It does not fail safe on freshness.** Without invalidation, a cache-aside entry is exactly as stale as its TTL allows. Someone has to decide that number.
- **Its value depends on the hit rate.** If questions rarely repeat, every request pays the miss penalty and nothing is saved. Measure before you build.

## 3 · In our pipeline

Cache-aside fits all three reusable results from Lesson 6.1, with different keys.

- **Embeddings.** Before sending a chunk to the embedding service, the document worker looks up a fingerprint of the chunk text plus the model name. Hit: reuse the stored numbers. Miss: call the service, store the result. No TTL is needed, because a changed chunk has a different fingerprint. When the team switches embedding models, the model name in the key changes, and every chunk is a miss once, which is exactly what should happen.
- **Retrieval results.** The question service looks up the chunks found for a question. Key: the question (lightly tidied, for example lower case with extra spaces removed), the asker's permission scope, and the **index version**. Every time the indexer finishes a batch of changes, the index version goes up by one; old entries are never asked for again and simply expire. This is the "key design that makes old entries unreachable": no list of dependencies needed, at the price of throwing away entries that were still correct.
- **Whole answers.** The same key, plus the name of the model and the instructions used to write the answer, because changing either changes the answer. Here, many teams prefer precise invalidation: store, with each cached answer, the documents it cited; when one of those documents changes, delete the answers that cited it. That keeps more entries alive than bumping a global version, and costs a record per answer.

**What the permission scope in the key means in practice.** It does not have to be the person. If access is decided by groups, the key can be the sorted list of the asker's groups: everyone with the same groups shares cache entries, and nobody shares with someone who can see more or less. The more varied people's groups are, the fewer cache entries are shared and the lower the hit rate. That is a real trade-off, and it is the right one: a lower hit rate is a cost, a leak is an incident.

**When a document is deleted or its permissions tighten,** waiting for the TTL is not acceptable. Lesson 3.3 said permissions need strong, or close to strong, consistency. Either invalidate at once, or check permissions again on every cache hit before showing the answer.

Questions to bring to the team:

- What should the TTL for answers be, given the freshness number agreed in Module 3?
- Does the pipeline record which documents each answer cited? (It is needed for sources anyway.)
- How varied are people's permission groups? A few common combinations, or almost everyone different?

## 4 · Try it

Trace a cache-aside cache by hand. About 10 minutes. The TTL is 30 minutes. Answers are keyed by question and group. Time is in minutes.

| Time | Event |
|---|---|
| 0 | Group Sales asks Q1 |
| 5 | Group Sales asks Q1 |
| 10 | Group Legal asks Q1 |
| 12 | The document Q1's answer cites is changed |
| 20 | Group Sales asks Q1 |
| 45 | Group Legal asks Q1 |

1. Mark each question as hit or miss, assuming **no invalidation** (only the TTL).
2. Which of the hits served a stale answer?
3. Repeat, assuming the document change at minute 12 **deletes** every cached answer that cites it.

**What you should see:** without invalidation: miss, hit, miss (different group, different key), then a **stale hit** at minute 20 (the Sales entry from minute 0 is still within its 30 minutes, but the document changed at 12), then a miss at 45 (the Legal entry from minute 10 expired at 40). With invalidation, minute 20 becomes a miss that fetches the new answer, and nothing is stale. The price was one extra miss.

## 5 · Check yourself

1. In cache-aside, who puts entries into the cache? **The application, after a miss, once it has done the work at the source.**
2. What happens if the cache stops working? **Every request becomes a miss: slower and more expensive, but still correct.**
3. Why is deleting an entry usually safer than updating it when the original changes? **Two updates arriving in the wrong order can leave an old value in the cache; a delete just forces the next request to fetch a fresh copy.**
4. What is a cache stampede? **Many requests miss on the same key at once, after a restart or an expiry, and all do the same slow work in parallel.**
5. How does putting the index version in the key help? **When the index changes, the version goes up, so old entries are never asked for again and no list of dependencies is needed.**

## 6 · Design note

For answers in our pipeline, write the full cache key (every part, including the permission scope), the TTL with the freshness requirement it comes from, and how a changed or deleted document removes the answers that depend on it. Add it to section 6 of your design document.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Cache-Aside pattern" (lazy loading, invalidation by deleting the entry, choosing an expiry, what happens when the cache is unavailable).
- roadmap.sh, System Design roadmap: "Cache-aside" node under caching strategies.
- Donne Martin, *The System Design Primer*: "Cache-aside", with its disadvantages (miss penalty, stale data, empty new nodes).

All text and examples in this lesson are original. The trace in the exercise is an example.

</details>

<details>

<summary>Video script</summary>

Back to our librarian and her desk of answer cards. She never fills the desk in advance.

When a question comes in, she glances at the desk first. If the card is there, she reads it out. If not, she walks to the shelves, finds the answer, gives it, and on the way back she writes a card and puts it on the desk. Next time, it's there.

That's the cache-aside pattern. The cache sits to one side. It never talks to the database or the model by itself. The application is in charge.

[ pause ]

Three steps. Ask the cache, using a key. On a hit, use the copy, and you're done. On a miss, do the slow work, give the result to the person, and store a copy in the cache, with a time to live.

Because nothing goes in until someone asks, it's also called lazy loading.

What does it do well? Only things people actually ask for get cached, so a small cache goes a long way when a few questions are popular. And if the cache breaks, nothing is wrong. Every request is a miss, slower and more expensive, but still correct.

What does it do badly? Every miss costs a bit extra: a trip to the cache, the full work, then a write. With a low hit rate, it's slower than no cache at all. The first person to ask always waits. And nothing updates an entry when its original changes. It stays stale until its time to live runs out, unless something deletes it.

There's one more trap. After a restart, the cache is empty. If lots of people ask the same popular question in that moment, they all miss, and the application does the same slow work dozens of times at once. That's called a cache stampede. The usual fix: let the first request do the work, and have the others wait a moment for its result.

[ pause ]

When the original changes, the safe move is to delete the entry, not to write a new value into it. If two changes arrive close together and their updates land in the wrong order, the old value can win. A delete avoids that. The next request misses and fetches a fresh copy.

And the time to live is your safety net for everything invalidation misses. Set it from the freshness number you agreed in module three. If changes must show within thirty minutes, nothing lives in the cache longer than that.

[ pause ]

In our pipeline, cache-aside fits all three things we could reuse.

Embeddings: before sending a chunk to the embedding service, look up a fingerprint of its text plus the model's name. No time to live needed. A changed chunk has a new fingerprint.

Search results: the key is the tidied question, the asker's permission scope, and the index version. Every time the index changes, the version goes up, and old entries are simply never asked for again. Simple, at the price of throwing away entries that were still correct.

Whole answers: the same key, plus the model and the instructions used. Here, many teams keep a list of the documents each answer cited. When one changes, they delete the answers that cited it.

Now, the permission scope. It doesn't have to be the person. If access is decided by groups, the key can be the asker's list of groups. People with the same groups share entries. Nobody shares with someone who can see more, or less. The more varied the groups, the lower the hit rate. That's a real cost, and it's the right trade. A lower hit rate is a cost. A leak is an incident.

And when a document is deleted, or its permissions tighten, don't wait for the time to live. Delete at once, or check permissions again on every hit.

Try the trace on the page. Six events, a thirty-minute time to live, and one document change. You'll find exactly one stale answer, and see what it costs to remove it.

Here's how the trace goes. A thirty-minute time to live, answers keyed by question and group. At minute zero, Sales asks. That's a miss. At minute five, Sales asks again. A hit. At minute ten, Legal asks the same question. That's a miss, because a different group means a different key. At minute twelve, the document behind the answer changes. At minute twenty, Sales asks again, and gets a hit. But it's the answer from minute zero, written before the change. That's the stale one. Now add invalidation: the change at minute twelve deletes both entries. Minute twenty becomes a miss, and Sales gets the new answer. One extra miss, and nothing stale.

For your design document, write the full key for answers, every part of it, including the permission scope. Then the time to live, with the freshness number it comes from. And then how a changed or deleted document removes the answers that depend on it.

Next: what if the cache is updated every time we write? That's write-through.

</details>
