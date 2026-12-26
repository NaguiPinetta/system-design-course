# 6.6 · Designing with AI: deciding what to cache

**Capsule.** Short and practical: how to get a caching plan from an AI assistant that says, for each cached item, what the key is, how long it lives, what removes it when the original changes, and what happens if it is stale. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "how should we add caching to our knowledge pipeline?" and you will get a confident list: cache embeddings, cache search results, cache answers, use an in-memory store, set a TTL of an hour. Most of it sounds right. What it usually leaves out is the part that makes caching safe: what goes into each key, and what removes an entry when the original changes. A list without those is a plan for serving wrong answers quickly.

To get a plan you can use, give it what this module's questions need:

- **What the pipeline produces and how often it repeats**: the question log summary if you have one (how many questions a day, what share the top 20 make up), and how often documents change.
- **How access works**: permission groups, how many, how varied, and that answers are filtered by what the asker may read. Say it plainly: *answers differ by who is asking.*
- **The freshness requirement from Module 3**: for example, "a changed document is reflected in answers within 30 minutes for 95 changes out of 100".
- **The costs**: example time and cost of a model call, of a search, of an embedding call.
- **The format you want back**: one row per cached item with the caching policy's columns (what, where, key including permission scope, TTL, invalidation trigger, pattern, expected hit rate, what happens on a miss, risk if stale), every number traced to an input or labelled as an assumption.
- **What it must not do**: propose any cache without saying what happens when the original changes, or any key for an answer without the permission scope.

## A worked conversation

A shortened example. The prompt:

> Propose a caching policy for our knowledge pipeline, one row per cached item, using the attached
> caching policy columns. Inputs (examples): 3,000 questions a day; the top 20 questions are about 25%
> of them; 3 permission groups, and about one document in five is readable by one group only; documents
> change about 80 times a day; a model call takes about 4 s; answers must reflect a changed document
> within 30 minutes. Label every assumption.

An excerpt of the kind of reply to expect, with notes:

> **1 · Embeddings.** Key: hash of the chunk text + embedding model name. No TTL. Invalidation: not
> needed, a changed chunk gets a new key. Pattern: cache-aside on the document path. Expected hit rate:
> high on re-collection (assumption: most chunks are unchanged between collections).
> **2 · Whole answers.** Key: the normalized question text. TTL: 24 hours to maximise the hit rate.
> Pattern: cache-aside. Expected hit rate: about 25%, since the top 20 questions are 25% of traffic.
> *(Flaw 1, Flaw 2)*
> **3 · Retrieval results.** Key: question + permission groups + index version. TTL 30 minutes.
> Invalidation: the index version changes after each indexing batch. *(Good)*
> **4 · Permission lookups.** Write-behind cache for group changes, to keep writes fast. *(Flaw 3)*

What to notice:

- **Flaw 1: the answer key ignores permissions.** Keyed by question text alone, an answer written for someone in Finance, citing a Finance-only document, will be served to the next person who asks the same words, whatever their access. With one document in five restricted, this is not a rare case. The key must include the permission scope (Lesson 6.2), and the hit rate estimate must drop accordingly. Notice that the assistant got it right for retrieval results and wrong for answers: check every row, not just the first.
- **Flaw 2: a 24-hour TTL breaks the freshness requirement.** The input said 30 minutes. With no invalidation trigger, a changed document can stay wrong in answers for a day. Either the TTL is 30 minutes or less, or there is invalidation on document change, ideally both. The "about 25%" hit rate is also too generous: the same 20 questions are split across groups, and a short TTL means more misses. Lab 10 lets you see how much.
- **Flaw 3: write-behind for permission changes.** Lesson 6.4: a lost permission change is silent and leaves access in place. Speed is not a reason here. Write-through, or read permissions fresh every time.
- **The best row is the embeddings.** The key changes when the content changes, so it cannot go stale, and it names its assumption. That is the shape every row should have.

## How to check what comes back

A checklist built from this module. Run it on every AI-made caching plan:

1. **Keys:** for every cached item, does the key include everything that changes the result? For anything filtered by access, is the **permission scope** in the key? For answers, also the model, the instructions and a version of the documents or index?
2. **Freshness:** is every TTL at or below the freshness requirement from Module 3? Is there an invalidation trigger for changed, deleted and newly restricted documents?
3. **Permissions are strong:** do permission changes and document deletions take effect at once (invalidation, write-through, or no cache), never after a TTL and never through write-behind?
4. **Pattern fits:** cache-aside for results produced by reading, write-through for data that is written then read often, write-behind only where losing a few seconds is acceptable, refresh-ahead only for a measured short list.
5. **Hit rate:** is the expected hit rate argued from your numbers, and does it account for the key being split by group and by version?
6. **Miss and failure:** does each row say what happens on a miss and if the cache is down? Is there protection against a stampede for popular items?
7. **Cost of refreshes:** if anything is refreshed ahead, is the number of model calls a day worked out?
8. **Every cache earns its place:** remove any row whose hit rate cannot be argued or whose stale risk is not acceptable.

**A useful trick:** ask the assistant to play out one scenario: "A Finance-only document changes at 10:00. At 10:05 someone in Support and someone in Finance ask the question it answers. What does each person see, from which cache, and why?" Weak plans fall apart on that single walk-through.

## Toolkit card

Module 6 adds one piece to the design kit:

- **[Caching policy](../../kit/caching-policy.md):** one row per cached item: what is cached, where, the key (with its permission scope), the TTL, what invalidates it, the pattern, the expected hit rate, what happens on a miss, and the risk if it is stale. Paste it into an assistant's instructions and ask it to fill every column with your numbers; then check the result with the list above.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to state its assumptions).
- roadmap.sh, System Design roadmap, and Donne Martin, *The System Design Primer*, for the caching strategies the checklist refers to (credited on each lesson).
- Microsoft Azure Architecture Center: "Cache-Aside pattern", for keys, expiry and invalidation.

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant how to add caching to your knowledge pipeline, and you'll get a confident list. Cache the embeddings. Cache the search results. Cache the answers. Use an in-memory store. Set a time to live of an hour.

Most of it sounds right. What it usually leaves out is the part that makes caching safe. What goes into each key. And what removes an entry when the original changes. Without those, it's a plan for serving wrong answers quickly.

[ pause ]

So start with what you give it. How often questions repeat, and how often documents change. How access works: how many permission groups, and the plain fact that answers differ by who is asking. The freshness number from module three. The cost of a model call. And the format you want back: one row per cached item, with the caching policy's columns, and every assumption labelled.

Plus one rule. No cache without saying what happens when the original changes. And no key for an answer without the permission scope.

[ pause ]

Here's a reply to that kind of prompt.

Embeddings: the key is a fingerprint of the chunk text plus the model's name. No time to live, because a changed chunk gets a new key. That's the best row. It can't go stale, and it names its assumption.

Then whole answers. The key is the question text. Time to live, twenty-four hours, to maximise the hit rate.

Stop there. Two problems. First, the key ignores permissions. An answer written for someone in Finance, citing a Finance-only document, gets served to the next person who types the same words. Whatever their access. With one document in five restricted, that's not rare. That's a leak built into the design.

And notice: the same reply put the permission groups into the key for search results. It got it right in one row and wrong in the next. So check every row.

Second, twenty-four hours breaks our freshness number, which was thirty minutes. And there's no invalidation at all. A changed document could stay wrong in answers for a whole day.

Then, permission lookups, with a write-behind cache, to keep writes fast. That's lesson six point four's warning. A lost permission change is silent, and leaves access in place. Speed is no reason here.

[ pause ]

When a plan comes back, run a quick checklist.

Does every key include everything that changes the result? Is the permission scope in it, for anything filtered by access?

Is every time to live within the freshness number? Is there a trigger for changed, deleted, and newly restricted documents?

Do permission changes take effect at once, never through write-behind?

Does each pattern fit the data?

Is the hit rate argued from your numbers, and does it account for keys split by group?

What happens on a miss, and if the cache is down?

If anything is refreshed ahead, how many model calls a day does that cost?

And can every cache justify itself? If not, cross it out.

Here's a trick. Ask the assistant to play out one scenario. A Finance-only document changes at ten o'clock. At five past, someone in Support and someone in Finance ask the question it answers. What does each person see, from which cache, and why? Weak plans fall apart on that one walk-through.

This module adds one piece to the design kit: the caching policy. One row per cached item, with the key, the time to live, what removes it, and the risk if it's stale.

Now go and see the trade-offs move. In lab ten, you'll set the cache size and the time to live, change documents, and switch the permission group out of the key, and watch the leaks appear.

</details>
