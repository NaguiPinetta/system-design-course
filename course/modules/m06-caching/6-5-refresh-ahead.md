# Lesson 6.5 · Refresh-ahead

**Covers:** the refresh-ahead pattern, step by step; why it removes the wait for popular items; what it costs when the guess about what is popular is wrong; warming a cache after a restart or a rebuild; and which parts of our pipeline are worth refreshing ahead. **Does not cover:** filling the cache on a miss (cache-aside, Lesson 6.2), the write patterns (Lessons 6.3 and 6.4), or scheduling background work in general (Module 7).

## 1 · The idea

Back at the librarian's desk. Her cards expire after one hour, so that a changed policy never stays wrong for long. But the holiday policy card is read every few minutes, all day. Every hour, the moment it expires, the next person waits for a walk to the shelves. Then everyone after them gets the card again.

She notices this and changes her habit. For the handful of cards she uses all the time, she checks the clock: when a card is in its last ten minutes, and someone reads it, she reads it out as usual and then, in a quiet moment, fetches a fresh copy from the shelves and replaces the card. The card never expires while people are using it. Nobody waits.

That is **refresh-ahead**. The cache reloads popular entries **before** their time to live runs out, in the background, so the people asking for them never hit a miss.

![Refresh-ahead reloads popular items before their time to live ends](../../.gitbook/assets/diagrams/m06-write-patterns.png)

*Bottom row: refresh-ahead. The fresh copy arrives before the old one expires, so reads keep hitting.*

Step by step:

1. Each entry has a TTL, as in cache-aside.
2. When an entry is read close to the end of its TTL (for example, in the last 20% of it), the read is answered from the cache as usual.
3. In the background, the cache or the application fetches a fresh copy from the source and replaces the entry, with a new TTL.
4. Entries that nobody reads near the end of their life are left to expire normally.

The rule in step 2 is a cheap way to guess "this will be asked again soon": it was just asked, late in its life. Some designs use a fixed list instead: the 50 most popular items, refreshed on a timer.

**What it does well.**

- **Popular items never miss.** The people asking the most common questions always get the fast answer. The hourly "someone waits" moment disappears.
- **Freshness without the wait.** You can keep a short TTL (fresher data) without paying for it in misses on the items that matter most.
- **No stampede at expiry.** In cache-aside, a popular entry expiring can send many requests to the source at once (Lesson 6.2). Refresh-ahead replaces the entry before that moment, with one request.

**What it costs.**

- **Wrong guesses waste work.** Every refresh does the full work at the source. If an item is refreshed and then nobody asks for it, that work was for nothing. With cheap work (reading a database row), nobody cares. With expensive work (a model call), it adds up.
- **More load on the source, at times you do not choose.** Refreshes happen whether or not the source is busy. A background refresh can compete with real requests at the busy hour.
- **Still not perfectly fresh.** A refresh at minute 50 of a 60-minute TTL can still miss a change at minute 51. Refresh-ahead reduces waiting; it does not replace invalidation when correctness matters.
- **More complexity.** Background work, a rule for what to refresh, and monitoring to see how many refreshes are actually used.

**Warming a cache.** A close relative of refresh-ahead is **warming**: filling the cache on purpose before people arrive. After a restart, a deployment, or a rebuild of the index, the cache is empty or has been cleared, and the first wave of people would all miss (and might cause a stampede). Running the most popular requests yourself, before opening the doors, avoids that. It uses the same knowledge: which items are popular enough to be worth doing ahead of time.

## 2 · Why it matters

- **It targets the requests that matter most.** In traffic with a few very popular items (Lesson 6.1's exercise, Lab 10), most of the experience is decided by those few. Refresh-ahead protects them.
- **It lets you choose freshness and speed together**, for a small set of items, at the price of some wasted work.
- **It shows that caching is a guess about the future.** Every cache bets that what was asked will be asked again. Refresh-ahead makes the bet explicit and pays for it up front.
- **It can be expensive in the wrong place.** Refreshing items that cost a model call each must be justified by numbers, not by habit.

## 3 · In our pipeline

The question is always: **what does one refresh cost, and how often will the refreshed item be used?**

- **Cheap and used constantly: refresh ahead.** The permission groups of the most active people, the list of sources and their status, the document records cited in the most common answers. Each refresh is a fast read from the metadata store, and each item is used many times an hour.
- **Search results for the top questions: worth considering.** A search costs some index work but no model call. If the same 20 questions make up a large share of traffic (your question log will say), refreshing their search results per permission group keeps them fast and fresh.
- **Whole answers for the top questions: only with numbers.** Each refresh is a model call. Say (as an example) the top 50 questions, for 5 common permission groups, refreshed every hour over a 10-hour working day: 50 × 5 × 10 = 2,500 model calls a day, used or not. Compare that with the misses it prevents. If those questions are asked thousands of times a day, it pays. If they are asked a few times each, it does not.
- **Refresh on change, not only on time.** For answers, a sharper version is to refresh when a document changes: when the indexer updates a document cited by one of the top answers, it deletes that answer (invalidation, Lesson 6.2) and immediately produces a fresh one. People never see the stale answer and never wait for the new one. This combines precise invalidation with refresh-ahead for the few answers that justify it.
- **Warm after a rebuild.** When the index is rebuilt (a new embedding model, a big re-collection), every cached search result and answer depends on the old index. Clear them, then warm the cache with the top questions before switching people over.

**The long tail is not worth refreshing.** Most questions are asked once or twice. For them, plain cache-aside with a TTL, or no cache at all, is right. A sensible design is refresh-ahead for a short, measured list and cache-aside for everything else.

Questions to bring to the team:

- What share of questions do the top 20 or top 50 questions make up? Has anyone counted?
- Which reads happen on every question and could be refreshed cheaply?
- After an index rebuild today, what do people experience for the first few minutes?

## 4 · Try it

Decide whether to refresh ahead. About 10 minutes. All numbers are examples.

A question is asked 120 times a day by one permission group. Its cached answer has a TTL of 1 hour. A miss takes about 4 seconds and one model call; a hit takes almost nothing. The working day is 10 hours, with questions spread evenly.

1. With plain cache-aside, roughly how many misses does this question cause per day? (Hint: about one per hour.)
2. With refresh-ahead every hour instead, how many model calls a day does it cost? How many misses?
3. Now take a question asked 3 times a day by one group. Answer the same two questions.
4. For which question is refresh-ahead worth it?

**What you should see:** (1) About 10 misses a day, one after each expiry: 10 model calls, and 10 people who wait 4 seconds. (2) About 10 refreshes, so about 10 model calls, and almost no misses (perhaps the first of the day, unless the cache is warmed). Same cost, nobody waits: worth it. (3) With cache-aside, each of the 3 askings is probably a miss (they are hours apart, longer than the TTL): 3 model calls. Refresh-ahead every hour would cost 10 model calls to save 3 short waits: not worth it. (4) The popular one. Refresh-ahead pays when an item is asked much more often than its TTL expires.

## 5 · Check yourself

1. What does refresh-ahead do? **It reloads popular cache entries in the background before their time to live runs out, so people asking for them never get a miss.**
2. What is the main cost of refresh-ahead? **Wasted work when a refreshed item is not asked for again; expensive when each refresh is a model call.**
3. How does refresh-ahead prevent a stampede? **It replaces a popular entry with one background request before it expires, so many requests never miss on it at the same moment.**
4. Does refresh-ahead replace invalidation? **No. A change just after a refresh can still be served stale until the next refresh; where correctness matters, invalidate on change.**
5. What is warming a cache, and when would our pipeline do it? **Filling the cache on purpose before people arrive; for example after a restart or an index rebuild, by running the most popular questions first.**

## 6 · Design note

Name the items in our pipeline that are worth refreshing ahead (if any), with the cost of one refresh and how often each is used. Then write what happens to cached search results and answers when the index is rebuilt, and whether the cache is warmed before people are switched over. Add it to section 6 of your design document.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Refresh-ahead" node under caching strategies.
- Donne Martin, *The System Design Primer*: "Refresh-ahead", including its dependence on predicting which items will be needed.
- Microsoft Azure Architecture Center: "Cache-Aside pattern" and the best-practice guidance on caching (expiry, priming a cache).

All text and examples in this lesson are original. All numbers are examples.

</details>

<details>

<summary>Video script</summary>

Back at the librarian's desk. Her cards expire after an hour, so that a changed policy never stays wrong for long.

But the holiday policy card is read every few minutes, all day. Every hour, the moment it expires, the next person waits for a walk to the shelves. Then everyone after them gets the card again.

So she changes her habit. For the handful of cards she uses all the time, she watches the clock. When a card is in its last ten minutes and someone reads it, she reads it out as usual. Then, in a quiet moment, she fetches a fresh copy and replaces the card. It never expires while people are using it. Nobody waits.

[ pause ]

That's refresh-ahead. The cache reloads popular entries before their time to live runs out, in the background, so the people asking never hit a miss.

A common rule: if an entry is read in the last fifth of its life, answer from the cache, and fetch a fresh copy behind the scenes. Entries nobody reads near the end just expire. Some designs use a fixed list instead: the fifty most popular items, refreshed on a timer.

What does it buy? Popular items never miss. You can keep a short time to live, so data stays fresh, without paying for it in waiting on the items that matter most. And no stampede at expiry, because the entry is replaced before that moment, with one request.

[ pause ]

What does it cost? Wrong guesses waste work. Every refresh does the full work at the source. If nobody asks for the item again, that work was for nothing. Reading a database row? Nobody cares. A model call? That adds up.

Refreshes also load the source at times you don't choose, maybe in the middle of the busy hour.

And it's still not perfectly fresh. A refresh at minute fifty can miss a change at minute fifty-one. Refresh-ahead reduces waiting. It doesn't replace invalidation.

A close relative is warming: filling the cache on purpose before people arrive. After a restart, a deployment, or an index rebuild, run the most popular requests yourself, before opening the doors. No first wave of misses.

[ pause ]

In our pipeline, ask two things. What does one refresh cost? And how often will the item be used?

Cheap and used constantly? Refresh ahead. The groups of the most active people. The list of sources. The records for documents cited in the most common answers.

Search results for the top questions? Worth considering. Some index work, no model call.

Whole answers? Only with numbers. Say the top fifty questions, for five common groups, refreshed every hour over a ten-hour day. That's two thousand five hundred model calls a day, used or not. If those questions are asked thousands of times a day, it pays. If they're asked a few times each, it doesn't.

There's a sharper version for answers: refresh on change. When a document cited by a top answer changes, delete that answer and make a fresh one straight away. Nobody sees the stale answer, and nobody waits for the new one.

And after an index rebuild, every cached result depends on the old index. Clear them, warm the cache with the top questions, then switch people over.

The long tail isn't worth refreshing. Refresh-ahead for a short, measured list. Cache-aside for everything else.

The exercise on the page compares a question asked a hundred and twenty times a day with one asked three times. Same rule, opposite answers.

Here's how it works out. The popular question is asked about twelve times an hour, and its answer expires every hour. With cache-aside, that's about ten misses a day: ten model calls, and ten people who wait. Refresh it every hour instead, and it's still about ten model calls, but nobody waits. Same cost, better experience. The rare question is asked three times a day, hours apart. Cache-aside costs three model calls. Refreshing it every hour would cost ten, to save three short waits. Refresh-ahead pays when an item is asked much more often than it expires.

For your design document, name what's worth refreshing ahead, with the cost of one refresh and how often it's used. And write down what happens to cached results when the index is rebuilt.

That completes the four patterns. Next, the capsule: deciding what to cache with an AI assistant, and catching the flaw it is most likely to make.

</details>
