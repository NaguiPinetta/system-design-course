# Key points · 5.4 Denormalization and SQL tuning

## What this lesson covers
at: what makes a database query slow
What makes a query slow, what an **index** is and costs, what a **query plan** is, the common tuning steps, and when **denormalized** data, copied on purpose, is worth it.

## A book with no index
at: You need every page of a 900-page manual
Without an index you read all 900 pages; with one you turn to three. A database without help reads every row: a **full table scan**. With ten million rows, it's the most common reason a database is slow.

## What an index is
at: is a separate, sorted list that the database keeps
An **index** is a separate, sorted list of column values with pointers to their rows. One on (source, status) answers "wiki and failed" directly, like a phone book sorted by surname, then first name.

## Indexes are not free
at: A table with six indexes does seven pieces of work
**Every write updates every index**: six indexes mean seven pieces of work per row. Indexes take space, and help only **matching questions**: (source, status) doesn't help "status is failed" alone. Index what frequent questions filter or sort by.

## The query plan
at: You tell a SQL database *what* you want, not *how*
The **query planner** decides how to get what you asked for; that decision is the **query plan** (shown by EXPLAIN). A developer looks for a scan on a big table, row estimates far off, or a join with no index.

## Find and fix slow questions
at: Most databases can log every query slower than a set limit.
Log slow queries and fix those both **slow and frequent**. Add the missing index. **Ask for less**: only needed columns, a page of twenty, not ten thousand.

## Loops, statistics, types
at: Avoid one-at-a-time loops.
Avoid **"N plus one"**: one question per document instead of one join. Keep **statistics fresh** for the planner. Store dates as dates and numbers as numbers.

## Normalized data
at: every fact is stored in exactly one place
**Normalized**: every fact lives in one place. Renaming a source is one update, and data never disagrees with itself. The cost is **joins**.

## Denormalizing and its costs
at: means copying a fact into more places on purpose
**Denormalizing** copies a fact into more places so a frequent question needs no join. Costs: **every copy must be kept in step**, writes do more work, and someone must **own the refresh rule**.

## Materialized views, and order
at: A middle way is a **materialized view**
A **materialized view** is a stored query result that gets refreshed; the normalized tables stay the truth. **Tune first, denormalize second**: many problems disappear with the right index.

## Cheaper than a new machine
at: Most database slowness is a missing index
Most slowness is a **missing index or a wasteful question**, cheaper to fix than any new machine. Every month tuning buys is a month **without sharding**.

## Copies and trade-offs
at: Copies are a consistency decision.
Denormalized copies can be **stale or wrong**, like replicas; say how fresh each must be. Indexes **trade write speed for read speed**, so choose which earn their cost.

## Indexes for frequent questions
at: (the administrator's dashboard, opened often)
- **Failed documents per source:** index on (source, status).
- **Fingerprint seen?** Index it, or use key-value.
- **Last 50 jobs:** index on start time, fetch 50.
- **Job history inserts:** keep indexes **few**.

## Copy the access group
at: is a good case for denormalization
Each chunk carries a copy of its **access group**, so the check needs no join. When a source's access changes, every chunk must update **quickly**: a stale copy is a leak.

## Counts and team questions
at: Document counts per source
Per-source counts come from a **materialized view** refreshed every few minutes. Ask: which queries are slowest, which tables are written constantly, and **who keeps copies correct**?
