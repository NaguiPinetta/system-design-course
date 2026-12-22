# Key points · 6.5 Refresh-ahead

## What this lesson covers
at: the refresh-ahead pattern, step by step
The **refresh-ahead** pattern, why it removes the wait for popular items, the cost of **wrong guesses**, **warming** a cache after a restart or rebuild, and what's worth refreshing in our pipeline.

## The hourly wait
at: Her cards expire after one hour
The holiday policy card is read every few minutes. Every hour, when it expires, **someone waits** for a walk to the shelves.

## Refresh before expiry
at: For the handful of cards she uses all the time
Near the end of its life, she reads a popular card out, then fetches a fresh copy. **Refresh-ahead** reloads popular entries **before** their TTL runs out, so nobody hits a miss.

![Refresh-ahead reloads popular items before their time to live ends](../../.gitbook/assets/diagrams/m06-write-patterns.png)

## Step by step
at: When an entry is read close to the end of its TTL
Read in the **last 20%** of its TTL? Answer from cache, then fetch a fresh copy in the background. Unread entries expire normally. Some designs refresh a **fixed list**, like the top 50, on a timer.

## What it does well
at: The people asking the most common questions always get
**Popular items never miss.** You keep a **short TTL** without misses on items that matter. **No stampede at expiry**: one request replaces the entry first.

## Wrong guesses and extra load
at: Every refresh does the full work at the source.
Refreshing an item nobody asks for **wastes the work**, which adds up for model calls. Refreshes also load the source at **times you don't choose**, even the busy hour.

## Not perfectly fresh
at: A refresh at minute 50 of a 60-minute TTL
A refresh at minute 50 can miss a change at minute 51. It reduces waiting but **doesn't replace invalidation**. It also adds background work and monitoring.

## Warming
at: A close relative of refresh-ahead is **warming**
**Warming** fills the cache on purpose before people arrive. After a restart, deployment or index rebuild, run the **most popular requests** first to avoid misses and a stampede.

## Protect the few that matter
at: It targets the requests that matter most.
With a few very popular items, those few decide **most of the experience**. Refresh-ahead lets you have **freshness and speed together** for them, at the price of some wasted work.

## A bet about the future
at: It shows that caching is a guess about the future.
Every cache bets that what was asked will be asked again; refresh-ahead **pays up front**. Items that cost a model call need **numbers**, not habit.

## Cheap reads and top searches
at: The permission groups of the most active people
Ask: **cost per refresh, and how often used?** Refresh **cheap, constant** reads: active people's groups, sources, cited records. Search results for the **top 20** questions are worth considering: no model call.

## Whole answers need numbers
at: 50 × 5 × 10 = 2,500 model calls a day
Top 50 questions, 5 groups, hourly over 10 hours: **2,500 model calls a day**, used or not. Worth it if they're asked thousands of times; not if a few.

## Refresh on change
at: For answers, a sharper version is to refresh
When a cited document changes, **delete** the answer and produce a fresh one at once. People never see the stale answer nor wait for the new one.

## Rebuilds and the long tail
at: When the index is rebuilt (a new embedding model
After a rebuild, clear old results and **warm** with top questions before switching. The **long tail** isn't worth refreshing: refresh-ahead for a short, measured list, cache-aside for the rest.

## Questions for the team
at: What share of questions do the top 20 or top 50 questions make up?
What share do the top 20 or 50 questions make up? Which reads on every question are cheap to refresh? What do people see just after an index rebuild?
