# Lesson 5.4 · Denormalization and SQL tuning

**Covers:** what makes a database query slow, what an index is and what it costs, what a query plan is (in plain words), the most common tuning steps, normalized versus denormalized data, and when copying data on purpose is worth it. **Does not cover:** writing SQL (not needed for this course), caching query results (Module 6), splitting data across machines (Lesson 5.3), or search and vector indexes (Lessons 5.7 and 5.8), which are different kinds of index.

## 1 · The idea

You need every page of a 900-page manual that mentions "refunds". With no index at the back, you read all 900 pages. With an index, you look up "refunds", read "pages 112, 340, 341", and turn to those three pages. Same book, same answer; one way takes an afternoon, the other a minute.

A database works the same way. When you ask "which documents from the wiki failed?", the database must find the matching rows. Without help, it reads every row in the table and checks each one. That is called a **full table scan**. With a hundred rows it does not matter. With ten million rows, read thousands of times a day, it is the most common reason a database is slow.

**An index** is a separate, sorted list that the database keeps alongside a table: the values of one or more columns, each with a pointer to the rows that hold them. An index on the "source" column lets the database jump straight to the wiki's rows instead of scanning all of them. An index can cover several columns in order; an index on (source, status) answers "wiki and failed" directly, the way a phone book sorted by surname then first name finds "Smith, Anna" at once.

**Indexes are not free.**

- **Every write updates every index.** A table with six indexes does seven pieces of work for each new row. On a table that is written constantly, such as job history, too many indexes slow down the writes.
- **They take space,** sometimes as much as the table itself.
- **They only help questions that match them.** An index on (source, status) helps "source is wiki and status is failed", and helps "source is wiki", but does not help "status is failed" alone, just as a phone book sorted by surname does not help you find everyone called Anna.

So the rule of thumb: index the columns your frequent questions filter or sort by, and not much else.

**The query plan.** You tell a SQL database *what* you want, not *how* to get it. A part of the database called the **query planner** decides how: which index to use, which table to read first, how to match rows from two tables. That decision is the **query plan**. Most databases will show it if you ask (the command is usually called EXPLAIN). You do not need to read one yourself, but you should know what a developer is looking for in it:

- **"Scan" on a big table** where you expected an index: the index is missing, or the question is phrased so it cannot be used.
- **Estimated rows far from the real number:** the planner's statistics about the data are out of date, so it chose badly.
- **A join that reads one table again for every row of another:** the link column has no index.

**Common tuning steps,** roughly in the order teams try them:

1. **Find the slow questions first.** Most databases can log every query slower than a set limit. Fix the ones that are both slow and frequent; ignore the rest.
2. **Add the missing index** for those questions.
3. **Ask for less.** Fetch only the columns needed, not every column; fetch a page of twenty results, not all ten thousand.
4. **Avoid one-at-a-time loops.** Fetching a list of documents and then asking separately for each document's source is one question plus one per document. Asking once, with a join, is far faster. (Developers call the slow pattern "N plus one".)
5. **Keep statistics fresh,** so the planner has an accurate picture of the data.
6. **Use the right column types.** Dates stored as dates, numbers as numbers: comparisons are faster and indexes smaller.

**Normalized and denormalized data.** A relational database is usually designed **normalized**: every fact is stored in exactly one place. The source's name lives only in the sources table; each document stores only the source's id. Changing a source's name is one update, and the data can never disagree with itself. The cost is joins: to show documents with their source names, the database must combine two tables.

**Denormalizing** means copying a fact into more places on purpose, so that a frequent question needs no join. Each document row also stores the source name and its access group. Reads become simpler and faster. The costs:

- **Every copy must be kept in step.** Rename a source, and every one of its documents must be updated too. Miss one, and the data disagrees with itself.
- **Writes do more work,** and the database takes more space.
- **Someone must own the rule** that says when copies are refreshed.

A middle way is a **materialized view**: a stored result of a query that the database (or a scheduled job) refreshes. You keep the normalized tables as the truth and read from the prepared result. It is denormalization with the refresh written down in one place.

The order matters: **tune first, denormalize second.** Many "we need to denormalize" problems disappear with the right index. Denormalize when a frequent, important read still needs an expensive join after tuning, and when you can say who keeps the copies correct.

## 2 · Why it matters

- **Most database slowness is a missing index or a wasteful question,** not a database that is too small. Fixing them is cheaper than any new machine or new store.
- **Tuning delays the hard steps.** Every month that tuning buys is a month without sharding (Lesson 5.3).
- **Copies are a consistency decision.** Denormalized data can be stale or wrong, the same way a replica can (Lesson 5.2). The design should say how fresh each copy must be.
- **Indexes trade write speed for read speed.** A pipeline with heavy writes and heavy reads must choose which indexes earn their cost.

## 3 · In our pipeline

Some example questions the metadata store answers, and what helps each:

- **"Show the failed documents for this source"** (the administrator's dashboard, opened often): an index on (source, status). Without it, every page load scans every document.
- **"Has this content fingerprint been processed?"** (asked for every document on every run): an index on the fingerprint column, or a key-value store (Lesson 5.5).
- **"Show the last 50 jobs"** (the operations page): an index on job start time, and fetch only 50.
- **Job history inserts** (constant writes): keep indexes on this table few, so writes stay cheap. Old job rows can be moved to an archive.
- **The access filter at question time** is a good case for denormalization. When retrieval returns chunks, each chunk must be checked against what the person may read. If each chunk record (and each entry in the search index) carries a copy of its document's access group, the check needs no join back to the documents and sources tables. The cost: when a source's access changes, every chunk of that source must be updated, quickly, because a stale copy here is a leak (Lesson 5.2 made the same point about replicas).
- **Document counts per source** for a summary page: a materialized view refreshed every few minutes, instead of counting millions of rows on every view.

Questions to bring to the team:

- Which queries are slowest today, and how often do they run?
- Which of our tables are written constantly, and how many indexes do they carry?
- Where is data already copied, such as access groups or source names on chunks, and who keeps the copies correct?

## 4 · Try it

Ten minutes, on paper. An example "documents" table has 5 million rows, with columns: id, source, status, owner team, updated at, fingerprint, title. These questions are asked, with example frequencies:

1. Documents of one source with a given status: 2,000 times a day.
2. Is there a document with this fingerprint?: 400,000 times a day.
3. Documents updated in the last hour: 300 times a day.
4. All documents owned by a team, any status: 20 times a day.
5. Documents whose title contains a word: 5 times a day.

Pick at most three indexes. For each question, say whether it is helped.

**What you should see:** a strong answer is (fingerprint), (source, status) and (updated at). The fingerprint index matters most: it serves by far the most frequent question. (source, status) serves question 1, and also any question by source alone. (updated at) serves question 3. Question 4 runs rarely; a scan 20 times a day may be acceptable, or a fourth index if writes are light. Question 5 is not helped by an ordinary index, because "contains a word" cannot use a sorted list: that is a job for a search index (Lesson 5.8). Three indexes also means every new or changed document updates three lists: a reasonable price here.

## 5 · Check yourself

1. What is a full table scan? **Reading every row of a table to find the matching ones, because no index helps the question.**
2. Why not index every column? **Every index must be updated on every write and takes space, so unneeded indexes slow writes and cost storage.**
3. What is a query plan? **The database's chosen way of answering a question: which indexes to use, which tables to read first, and how to match rows.**
4. What does denormalizing mean, and what does it cost? **Copying a fact into more places so frequent reads need no join; every copy must be kept in step, and writes do more work.**
5. What should you try before denormalizing? **Finding the slow, frequent queries and tuning them: adding the right index, fetching less, and avoiding one-at-a-time loops.**

## 6 · Design note

In section 5 of your design document, list the three most frequent questions the metadata store answers, and the index that serves each. In section 7, record any data you copy on purpose (for example, access groups on chunks): where the truth lives, where the copies live, and how quickly copies must follow a change.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Denormalization" and "SQL Tuning" nodes in the "Databases" section.
- Donne Martin, *The System Design Primer*: "Denormalization" and "SQL tuning" under "Relational database management system".
- Microsoft Azure Architecture Center: "Materialized View pattern" and "Index Table pattern".
- Markus Winand, *Use The Index, Luke* (use-the-index-luke.com), a free guide to indexes for developers.

All text and examples in this lesson are original. Row counts and frequencies are examples.

</details>

<details>

<summary>Video script</summary>

You need every page of a nine-hundred-page manual that mentions refunds.

If the manual has no index at the back, you read all nine hundred pages. If it has one, you look up refunds, it says pages one hundred and twelve, three hundred and forty, and three hundred and forty-one, and you turn straight to them. Same book, same answer. One way takes an afternoon. The other takes a minute.

A database works exactly the same way.

[ pause ]

When you ask a database something like, which documents from the wiki failed, it has to find the matching rows. Without help, it reads every row in the table and checks each one. That's called a full table scan. With a hundred rows, nobody cares. With ten million rows, asked thousands of times a day, it's the most common reason a database feels slow.

An index is a separate, sorted list the database keeps next to the table. The values of a column, each with a pointer to the rows that hold it. An index on the source column lets the database jump straight to the wiki's rows.

An index can also cover two columns in order, like source, then status. Think of a phone book sorted by surname and then first name. It finds Anna Smith instantly. But notice: it's useless for finding everyone called Anna. An index helps only the questions that match its order.

[ pause ]

So why not index everything? Because indexes aren't free. Every time a row is written, every index on that table has to be updated too. Six indexes means seven pieces of work for every new row. On a table that's written all day, like job history, too many indexes make the writes slow. They take space as well.

The rule of thumb: index the columns your frequent questions filter or sort by. And not much else.

[ pause ]

Here's a word you'll hear from developers: the query plan. With a SQL database, you say what you want, not how to get it. A part of the database called the planner decides how. Which index to use, which table to read first. That decision is the plan, and you can ask the database to show it.

You don't need to read one. But know what a developer looks for. A scan on a big table where an index was expected. Estimates that are way off, which means the database has an out-of-date picture of its data. Or a join that rereads one table for every row of another.

[ pause ]

Tuning usually goes in this order. First, find the slow questions. Most databases can log every query slower than a set limit. Fix the ones that are slow and frequent, and ignore the rest. Add the missing index. Ask for less: only the columns you need, and a page of twenty results, not ten thousand. And avoid asking one at a time. Fetching a list of documents and then asking separately about each one is slow. Asking once is fast.

[ pause ]

Now the second half of the title. Denormalization.

A relational database is normally designed so every fact lives in exactly one place. The source's name lives only in the sources table. That's called normalized. Change the name once, and it's changed everywhere, and the data can never disagree with itself. The cost is joins. To show documents with their source names, the database combines two tables.

Denormalizing means copying a fact into more places, on purpose, so a frequent question needs no join. Reads get simpler and faster. But every copy must be kept in step. Rename a source, and every one of its documents must change too. Miss one, and your data disagrees with itself.

A middle way is a materialized view. A stored result of a question that gets refreshed on a schedule. The truth stays in one place, and you read from the prepared answer.

And the order matters. Tune first, denormalize second. Many we-need-to-denormalize problems disappear with one good index.

[ pause ]

In our pipeline, here's a strong case for copying on purpose. When retrieval returns chunks, each one must be checked against what the person may read. If every chunk carries a copy of its access group, that check needs no join. But when a source's access changes, every chunk must be updated, fast. A stale copy here is a leak.

For your design document, list the three most frequent questions the metadata store answers, and the index for each. Then record any data you copy on purpose, where the truth lives, and how fast the copies must follow.

Next, we look at the simplest stores of all. Key-value and document stores, and what they're perfect for in our pipeline.

</details>
