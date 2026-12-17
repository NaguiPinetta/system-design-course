# Key points · 6.6 Designing with AI: deciding what to cache

## The capsule
at: how to get a caching plan from an AI assistant
A caching plan from an AI assistant should say, per item, the **key**, how long it lives, what **removes it** when the original changes, and what happens if it's stale.

## Confident but unsafe
at: and you will get a confident list
"How should we add caching?" gets a confident list that leaves out **what goes in each key** and **what removes an entry**. That's a plan for serving wrong answers quickly.

## What to give it
at: the question log summary if you have one
Give repetition from the **question log**, how access works (*answers differ by who is asking*), the **freshness requirement**, the costs, and one row per cached item with numbers traced or labelled.

## What it must not do
at: propose any cache without saying what happens when the original changes
Forbid two things: any cache without saying what happens **when the original changes**, and any key for an answer **without the permission scope**.

## A worked prompt
at: Propose a caching policy for our knowledge pipeline
Inputs: **3,000 questions a day**, top 20 about 25%, 3 permission groups, one document in five readable by one group, 80 changes a day, 4 s model calls, **30-minute** freshness.

## The reply to check
at: hash of the chunk text + embedding model name
The reply caches embeddings, whole answers, retrieval results and permission lookups. **Retrieval results** are right: question, groups and **index version**. Three flaws hide in the others.

## Flaw 1: answers ignore permissions
at: the answer key ignores permissions.
Keyed by question alone, a **Finance-only** answer goes to the next asker, whatever their access. Add the **permission scope**. The assistant got retrieval right and answers wrong: **check every row**.

## Flaw 2: TTL breaks freshness
at: a 24-hour TTL breaks the freshness requirement.
A **24-hour** TTL with no invalidation breaks the 30-minute requirement. Use 30 minutes or less, or **invalidation on change**, ideally both. The 25% hit rate is too generous.

## Flaw 3 and the best row
at: write-behind for permission changes.
**Write-behind** for permissions: a lost change silently leaves access. Use write-through or read fresh. The **embeddings** row is best: its key changes with content and it names its assumption.

## The checklist
at: for every cached item, does the key include everything
- **Keys** hold everything that changes the result, including **permission scope**.
- TTLs within freshness; invalidation triggers.
- Permission changes take effect **at once**.
- Pattern fits; hit rate argued from numbers.

## Misses, refreshes and the Finance test
at: does each row say what happens on a miss
Each row says what happens on a miss or outage, with **stampede** protection. Refresh costs are counted. Remove rows that can't earn their place. Then walk the **Finance-only document** scenario.

## The caching policy
at: one row per cached item: what is cached, where
The **caching policy**: one row per cached item with key and permission scope, TTL, invalidation, pattern, hit rate, miss behaviour and **stale risk**. Have an assistant fill it, then check it.
