# Lesson 10.7 · Sharding, materialized view and index table

**Covers:** three patterns that shape data around the questions people ask: sharding (a short recap of Lesson 5.3), the materialized view (a prepared answer to a frequent, expensive question) and the index table (a second table for lookups by another field). For each: the problem, the solution, when to use it, when not to, and how to spot it on a diagram. **Does not cover:** shard keys, hot keys and rebalancing in detail (Lesson [5.3](../m05-databases/5-3-sharding-and-federation.md)), ordinary database indexes and denormalization (Lesson [5.4](../m05-databases/5-4-denormalization-and-sql-tuning.md)), or how the search index itself works (Lesson [5.8](../m05-databases/5-8-search-indexes.md)).

## 1 · The idea

A large library shelves its books by catalogue number. Readers ask other questions: "what do you have by this author?", "how many books came in this month?" So the library keeps a card file sorted by author, each card pointing to a number, and a noticeboard of monthly totals, updated every evening. When one building fills up, books move to a second, split by number. Split the shelves, keep a prepared summary, keep a second way to look things up.

**Sharding.**

- *The problem:* one store can no longer hold all the data, or keep up with the writes or reads, on one machine.
- *The solution:* split one kind of data by rows over several stores, the **shards**, using one field of each record, the **shard key**, to decide where it lives. Lesson [5.3](../m05-databases/5-3-sharding-and-federation.md) covered this in depth.
- *When to use it:* only when one machine truly is not enough after tuning, caching and read copies.
- *When not to:* before then. Every question that does not include the shard key must ask every shard (**scatter-gather**); joins and transactions across shards get hard; the shard key is very hard to change later.
- *How to recognise it on a diagram:* several identical store boxes, often stacked, with a router or "shard by …" label in front.

Sharding makes the shard key fast and almost everything else slower. The next two patterns are the usual answers.

**Materialized view.**

- *The problem:* some questions are asked often, but answering them means reading and combining a lot of data: counting, grouping, joining across tables or across shards. Computing the answer fresh on every request is slow and loads the store for everyone.
- *The solution:* compute the answer in advance and store it, shaped exactly like the question, in a **materialized view**. The view is not the truth; the original records are. The view is a copy that a rule keeps up to date: either a scheduled job rebuilds it (say every five minutes), or each change to the original data also updates the view, usually through a message (Lesson [10.2](10-2-publisher-subscriber-and-priority-queue.md)). Lesson [5.4](../m05-databases/5-4-denormalization-and-sql-tuning.md) met the idea inside one database; as a pattern, the view can live in any store.
- *When to use it:* a frequent, expensive question whose answer can be a little out of date, especially over data spread across shards or stores.
- *When not to:* when the answer must be exactly current (a permission check, for example), or when the question is cheap enough to answer directly, perhaps with a good index. Costs: more storage; a refresh job to run and watch; the view can be stale, and people must know by how much (show "updated 3 minutes ago"); and if the refresh fails silently, the view goes on looking fine while drifting from the truth. A view can always be rebuilt from the original data, which makes mistakes recoverable.
- *How to recognise it on a diagram:* a store or table labelled "view", "summary" or "read model", fed by a refresh job or a stream of change messages, and read by a dashboard or a screen. No one writes to it directly except the refresh.

![A materialized view: a refresh job turns many document records into one small summary that the dashboard reads](../../.gitbook/assets/diagrams/m10-materialized-view.png)

*The dashboard reads a small, prepared answer instead of counting every record on every visit. The truth stays in the metadata store; the view can always be rebuilt from it. Numbers are examples.*

**Index table.**

- *The problem:* records are stored and found by one key, but people often need to find them by another field. Many stores, especially key-value stores (Lesson [5.5](../m05-databases/5-5-key-value-and-document-stores.md)) and sharded databases, can only look up quickly by the main key. Finding "all documents owned by the finance team" then means reading everything, on every shard.
- *The solution:* keep a second table whose key *is* that other field, and whose entries point to the main keys. Look up the owner in the index table, get the list of document ids, then fetch those documents by id. The index table can also carry a few copied fields (title, last updated) so that a list screen needs no second step at all.
- *When to use it:* frequent lookups by a field the store cannot index itself, or a sharded store where the field is not the shard key.
- *When not to:* when the store can already index the field (a relational database usually can: just add an index, Lesson [5.4](../m05-databases/5-4-denormalization-and-sql-tuning.md)). Costs: every write now updates two places, and if one write fails, the index table points at the wrong place or misses a record; a background check that compares the two is wise. Copied fields go stale. And an index key with very many entries (one team owning half the documents) becomes a hot spot of its own.
- *How to recognise it on a diagram:* a small table labelled "by owner" or "lookup", with an arrow from the service to it first, then a second arrow to the main store.

## 2 · Why it matters

- **Data is stored for writing and read for questions.** The shape that makes writes simple is rarely the one that makes questions fast.
- **Each one trades freshness or effort for speed.** A view can be minutes behind; an index table must be kept in step. The design should say how stale each copy may be and who repairs it.
- **They often arrive together.** Sharding makes other questions slow; index tables and materialized views are how you get them back.

## 3 · In our pipeline

**Sharding.** As Lesson 5.3 suggested, if processed-document records ever outgrow one database, shard them by hashing the document id, with chunks on the same shard as their document. Say we have done that, across four shards. Looking up one document is fast. Two other questions now hurt.

**Index table: lookups by owner.** Each document has an owner (a team or person responsible for it). The administrator screen "everything the support team owns" and the clean-up job "documents whose owner has left" both look up by owner, which would ask all four shards. An index table keyed by owner, with entries like "support team → document 812, title, last updated", answers the list in one read. The rule to write down: the document record is the truth; the index table is updated in the same step as each document write, and a nightly check compares the two and fixes differences. Note that this index is for administration, not for answering questions: deciding what a person may *read* still uses the access check at retrieval time, never a copy that might be stale.

**Materialized view: documents per source and freshness.** The operations dashboard shows, for each source, how many documents are indexed, how many failed, and when the oldest document was last refreshed. Instead of counting every record on every shard per visit, a refresh job runs every five minutes, computes one row per source ("wiki: 48,210 documents, 12 failed, oldest refreshed 26 hours ago"), and writes it to a small view. The dashboard reads the view and shows "updated 2 minutes ago". If the refresh job stops, the dashboard says "updated 3 hours ago" instead of silently showing old numbers, and the monitoring plan (Module 9) alerts on it.

Questions to bring to the team:

- Which screens or reports count or group many records each time they open?
- Which lookups use a field other than the main key, and how fast are they today?
- For every copy of data we keep, who refreshes it, how often, and what checks it?

## 4 · Try it

For each need, choose **sharding**, **materialized view**, **index table** or **none of these**. Ten minutes.

1. A dashboard shows the number of failed jobs per source, opened by twenty people every morning.
2. Find every document a given person owns, in a store sharded by document id.
3. The metadata store is small and on one machine; it answers in milliseconds.
4. A weekly report of questions asked per team, from millions of question logs.
5. Decide whether a person may read a chunk, right before showing it.
6. Find the document whose content hash is 3f9a…, in a key-value store keyed by document id.

**What you should see:** (1) Materialized view: frequent, expensive, and fine a few minutes old. (2) Index table keyed by owner. (3) None: it is not too big, so do not shard. (4) A materialized view, rebuilt weekly, or simply a scheduled report. (5) None: a permission decision must use the current truth, not a prepared copy. (6) Index table keyed by hash (or, in a relational store, an ordinary index). If you chose a materialized view for (5), a person removed from a group could keep reading until the next refresh.

## 5 · Check yourself

1. What does sharding make slower? **Every question that does not include the shard key, because it must ask every shard; joins and transactions across shards also get harder.**
2. What is a materialized view? **A stored, prepared answer to a frequent question, kept up to date from the original data by a refresh rule; the original stays the truth.**
3. When is a materialized view the wrong choice? **When the answer must be exactly current, such as a permission check, or when the question is cheap to answer directly.**
4. What does an index table store? **Entries keyed by a second field (such as owner) that point to the records' main keys, sometimes with a few copied fields.**
5. What is the main cost of an index table? **Every write must update two places, which can drift apart if one fails, so it needs a rule and a check to keep them in step.**

## 6 · Design note

In section 6 of your design document (deep dives), list every copy of data the pipeline keeps or plans (views, summaries, lookup tables, denormalized fields). For each, write what it is a copy of, how it is refreshed, how stale it may be, and what checks it.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Sharding pattern", "Materialized View pattern" and "Index Table pattern".
- Martin Kleppmann, *Designing Data-Intensive Applications* (2017): chapters on partitioning, secondary indexes and derived data.
- Lessons [5.3](../m05-databases/5-3-sharding-and-federation.md) and [5.4](../m05-databases/5-4-denormalization-and-sql-tuning.md) of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A big library keeps its books on shelves in order of a catalogue number. That's perfect when you know the number. But readers ask other things. What do you have by this author? How many books did we add this month, per subject?

So the library keeps a card file sorted by author, each card pointing to a catalogue number. It keeps a noticeboard with this month's totals, updated every evening. And when one building fills up, books move to a second building, split by number.

Split the shelves. Keep a prepared summary. Keep a second way to look things up. Those are today's three patterns.

[ pause ]

The first is sharding. We met it in lesson five point three, so just a recap.

The problem: one store can't hold all the data, or keep up, on one machine. The solution: split the records over several stores, called shards, using one field, the shard key, to decide where each lives.

Use it only when one machine truly isn't enough, after tuning, caching and read copies. Because here's the catch. Sharding makes the shard key fast, and almost everything else slower. Any question without the shard key has to ask every shard. Joins get hard. And the key is very hard to change later.

On a diagram, look for a stack of identical store boxes with a router in front.

The next two patterns are the usual answers to what sharding breaks.

[ pause ]

The second is the materialized view.

The problem: some questions are asked often, but answering them means counting, grouping or combining a lot of data. Do that fresh on every request, and it's slow, and it loads the store for everyone.

The solution: work out the answer in advance and store it, shaped exactly like the question. That's the view. The view isn't the truth. The original records are. The view is a copy, kept up to date by a rule. Either a job rebuilds it on a schedule, or every change also updates the view, through a message.

Use it for frequent, expensive questions where an answer a few minutes old is fine.

Don't use it when the answer must be exactly current. A permission check, for example. And know the costs. More storage. A refresh job to run and watch. And the view can be stale. If the refresh fails quietly, the view goes on looking fine while it drifts away from the truth. So show people how old it is.

The good news: a view can always be rebuilt from the original data. Mistakes are recoverable.

On a diagram, it's a box labelled view or summary, fed by a refresh job, read by a dashboard. Nobody writes to it except the refresh.

[ pause ]

The third is the index table.

The problem: records are stored by one key, but people need to find them by another field. Many stores can only look up fast by the main key. So finding everything one team owns means reading everything, on every shard.

The solution: a second table, keyed by that other field, pointing to the main keys. Look up the owner, get a list of document ids, fetch those documents. It can even carry a few copied fields, like the title, so a list screen needs only one read.

Don't build one if your database can just index the field. A relational database usually can. And know the cost. Every write now updates two places. If one fails, they drift apart. So keep a check that compares them.

On a diagram, look for a small table labelled "by owner" or "lookup", read first, before the main store.

[ pause ]

In our pipeline, say we've sharded document records by document id, over four shards. Looking up one document is fast. But the admin screen "show me everything the support team owns" now asks all four shards. So we add an index table keyed by owner. One read gives the list. The document record stays the truth, the index is updated with each write, and a nightly check fixes any differences. And one firm rule. What a person may read is still decided at retrieval time, from the truth, never from a copy.

Then the operations dashboard. For each source, how many documents, how many failed, and how stale is the oldest. Counting that on every visit means reading every record on every shard. So a job runs every five minutes and writes one row per source into a small view. The dashboard reads it and shows "updated two minutes ago". If the job stops, the dashboard says "updated three hours ago", and monitoring raises an alert.

For your design document, list every copy of data you keep. What it copies, how it's refreshed, how stale it may be, and what checks it.

Next: the two biggest patterns in the module, and the most expensive. Event sourcing and CQRS.

</details>
