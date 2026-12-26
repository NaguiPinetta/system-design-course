# Key points · 10.7 Sharding, materialized view and index table

## What this lesson covers
at: three patterns that shape data around the questions people ask
Three patterns that shape data around the questions people ask: **sharding** (a recap), the **materialized view** (a prepared answer) and the **index table** (lookups by another field), each with problem, solution, uses and diagram signs.

## The library's three tricks
at: A large library shelves its books by catalogue number
Books sit by number, but readers ask by author or month. So: a **card file** by author, a **noticeboard** of monthly totals, and a second building when one fills. Split, summarise, look up another way.

## Sharding in brief
at: split one kind of data by rows over several stores
Split rows over several **shards** by a **shard key**. Use it only when one machine truly is not enough after tuning, caching and read copies. Spot it: identical stacked stores behind a router.

## What sharding costs
at: Every question that does not include the shard key must ask every shard
Questions without the shard key ask every shard (**scatter-gather**); cross-shard joins and transactions get hard; the key is hard to change. **The shard key gets fast, almost everything else slower.**

## Expensive, frequent questions
at: some questions are asked often, but answering them means reading
Frequent questions that count, group or join across tables or shards are slow to answer fresh, and **load the store for everyone**.

## A prepared answer
at: compute the answer in advance and store it
A **materialized view** stores the answer shaped like the question. **The view is not the truth**; the records are. A scheduled job rebuilds it (say every five minutes), or each change updates it through a message.

## When a view fits
at: a frequent, expensive question whose answer can be a little out of date
Use it for a **frequent, expensive** question whose answer can be **a little out of date**, especially over data spread across shards or stores.

## When it does not
at: when the answer must be exactly current
Not when the answer must be **exactly current**, like a permission check. Costs: storage, a refresh job, staleness ("updated 3 minutes ago"), and **silent drift** if refresh fails. It can always be rebuilt.

## Spot a view
at: a store or table labelled "view", "summary" or "read model"
A store labelled "view", "summary" or "read model", fed by a refresh job or change messages, read by a screen. **Nobody writes to it except the refresh.**

![A materialized view: a refresh job turns many document records into one small summary that the dashboard reads](../../.gitbook/assets/diagrams/m10-materialized-view.png)

## Lookups by another field
at: records are stored and found by one key
Many stores, especially key-value stores and sharded databases, look up quickly only by the main key. Finding "all documents owned by the finance team" means **reading everything, on every shard**.

## A second table that points
at: keep a second table whose key *is* that other field
An **index table** is keyed by the other field and points to main keys: look up the owner, get document ids, fetch by id. **Copied fields** (title, last updated) can skip the second step.

## When an index table fits
at: frequent lookups by a field the store cannot index itself
Use it for frequent lookups by a field the store **cannot index itself**, or that is **not the shard key**. A relational database usually just needs an index.

## Two writes, and spotting it
at: every write now updates two places
Every write **updates two places**; a failure leaves wrong pointers, so add a background check. Copied fields go stale; a huge key is a hot spot. Spot it: a "by owner" table read first, then the main store.

## Why it matters
at: Data is stored for writing and read for questions.
- **Stored for writing, read for questions.**
- Each **trades freshness or effort for speed**: say how stale and who repairs.
- **They arrive together:** sharding slows questions; views and index tables win them back.

## Sharded by document id
at: if processed-document records ever outgrow one database
Hash the document id across, say, **four shards**, chunks beside their document. One document is fast to find. Two other questions now hurt.

## The owner index
at: Index table: lookups by owner.
"Everything the support team owns" would ask all four shards. An **owner index** answers in one read, updated with each write and **checked nightly**. Permissions still use the live access check, **never a copy**.

## A dashboard view
at: Materialized view: documents per source and freshness.
A job every five minutes writes one row per source ("wiki: 48,210 documents, 12 failed"). The dashboard shows "**updated 2 minutes ago**". If refresh stops, it says "3 hours ago" and monitoring **alerts**.

## Questions for the team
at: Which screens or reports count or group many records
Which screens count or group many records each time? Which lookups use a field other than the main key? For every copy, **who refreshes it**, how often, and **what checks it**?
