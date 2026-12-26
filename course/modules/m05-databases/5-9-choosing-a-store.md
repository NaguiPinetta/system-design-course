# Lesson 5.9 · Choosing a store

**Covers:** a four-question method for choosing where a piece of data lives (access pattern, consistency need, size, query shape), the extra costs every new store brings, and a worked placement for each kind of data in our pipeline: source files, cleaned text, chunk text, embeddings, metadata and records, the job queue and the answer logs. **Does not cover:** the stores themselves (Lessons 5.1 to 5.8), caching policy (Module 6) or how queues behave (Module 7).

## 1 · The idea

A kitchen has a fridge, a freezer, a spice rack, a bread bin and a cupboard. Nobody argues about which one is "best". You ask about each food: how often do I reach for it, how long must it keep, how much of it is there, and how do I look for it? Milk goes in the fridge door because you grab it daily. Flour goes in the cupboard because it keeps and you take it in big scoops. The answer comes from the food, not from the furniture.

Choosing a data store works the same way. The previous lessons described the furniture: relational, key-value, document, wide-column, graph, vector and search. This lesson is the method for deciding what goes where. It starts from the data, never from the product.

### The four questions

For each kind of data, answer four questions, in writing.

1. **Access pattern: how is it written and how is it read?** Written once and never changed, or updated often? Appended in a stream? Read by its id, by a range (all of last week), by exact words, by meaning, or "give me the next one"? How often, at the busy hour? This is usually the deciding question.
2. **Consistency need: what happens if a reader sees old data, or a write is lost?** For permissions, a reader seeing old data can mean a leak, so it needs strong consistency and transactions (Lesson 3.3, Lesson 5.1). For a usage dashboard, a minute of delay is fine. For a job, being handed to two workers at once may waste money or cause duplicates.
3. **Size and growth: how much, and how fast does it grow?** Take the numbers from the [estimation sheet](../../kit/estimation-sheet.md): bytes, rows, writes per second, growth per year. A few gigabytes fit almost anywhere; hundreds of terabytes narrow the choice fast.
4. **Query shape: what kind of question will you ask of it?** Joins across several kinds of records? Filters and counts? Nearest neighbours? Full-text relevance? Only "fetch by key"? A store is fast at the query shapes it was built for and slow or unable at the rest.

Then look at the answers and match them to the families you know:

| If the answers say… | A good fit is usually… |
|---|---|
| Large files, written once, read whole, by name | Object storage (files in buckets, cheap and durable) |
| Records with relationships, strict rules, joins, transactions | Relational database |
| Whole records with nested parts, read and written as one, shape varies | Document store |
| Fetch by one key, very fast, often with an expiry | Key-value store |
| A huge stream of events, read by key and time range | Wide-column or log store |
| Following links several steps deep | Graph database |
| Nearest by meaning | Vector index |
| Best match for words, exact terms | Search index |
| Work to hand out, one taker each | Queue |

### The fifth question: what does one more store cost?

Every store you add is something the team must run, learn, monitor, secure, back up, restore and pay for, and one more place where permissions must be right. Using several kinds of store, each for what it does best, is called **polyglot persistence**. It is normal, and a knowledge pipeline needs at least a few. But **fewer is better** when the fit is close. A relational database can act as a small queue, hold vectors through an extension, or store an event log, and for modest sizes that may beat running another system. Add a specialised store when an access pattern clearly needs it, and write down why in the decision log.

### Two more things to decide per kind of data

- **Source of truth or copy?** Some stores hold the original (the only place it lives); others hold a copy that can be rebuilt. If the search index is lost, you can rebuild it from the chunks. If the permission records are lost, you cannot. Back up the sources of truth carefully; plan to rebuild the copies.
- **Owner and retention.** Who is responsible for each kind of data, and how long is it kept? Question logs contain personal data and need a deletion rule.

## 2 · Why it matters

- **Most performance problems are placement problems.** A store asked to do a query shape it was not built for gets slow, whatever hardware you add.
- **Most painful migrations are placement mistakes.** Moving data between stores later is slow and risky; a written placement avoids the obvious ones.
- **It makes the trade-offs visible.** A written table lets the team argue about one row at a time, instead of about "which database we like".

## 3 · In our pipeline

![Each kind of pipeline data, its main access pattern, and a reasonable store](../../.gitbook/assets/diagrams/m05-store-map.png)

*One reasonable placement for the generic pipeline. Other answers can be right too; the reasons matter more than the boxes.*

A worked placement, using the estimation sheet's example numbers (50,000 documents, 400,000 chunks, 6,000 questions a day):

| Data | Access pattern | Consistency need | Size (example) | Store | Why |
|---|---|---|---|---|---|
| Source files | Written once per version, read whole when re-cleaning | Low; versions must not be lost | Tens to hundreds of GB | Object storage | Cheap, durable, holds any file type; keep versions so you can re-clean without re-fetching |
| Cleaned text | Written per document version, read whole when re-chunking | Low | A few GB | Object storage (or document store) | Lets you re-chunk without re-cleaning; one file per document version |
| Chunk text | Written in batches, read by id and by words | Medium; must match the vectors | About 0.64 GB | Search index, plus a copy next to the vectors | Keyword search needs the text; the answer step fetches it by id |
| Embeddings | Written in batches, read by meaning, filtered | Medium; deletes must take effect | About 1.6 GB | Vector index | Only a vector index searches by meaning at speed |
| Document metadata and permissions | Updated when sources change, read on every question as a filter | **High**: an old permission is a leak | Small (MBs) | Relational database | Transactions, joins between documents and groups, strict consistency |
| Processing records | Updated per document per stage, read by document id and by status | High: drives "what to redo" | Small | Relational database | Same database as metadata; one transaction updates both |
| Job queue | Add a job, take the next, mark done | Each job taken once (or safely twice) | Small, bursty | Queue | Built for handing out work; retries and back pressure (Module 7) |
| Question and answer logs | Appended per question, read by time and by person | Low; a short delay is fine | About 2 million rows a year | Relational table now; wide-column or log store if it grows | Fits easily today; switch when volume demands (Lesson 5.6) |
| Cached answers | Get by key, expire | Low, but must respect permissions | Small | Key-value store | Fast lookups with expiry (Module 6) |

Notice what the table shows. Only three rows are sources of truth that cannot be rebuilt: source files (unless every source keeps history), metadata and permissions, and processing records. The indexes, the cache and even the cleaned text can be rebuilt from them, at a cost in time and money. That decides where backups matter most.

Questions to bring to the team:

- Which stores do we already run and know well? Could one of them cover a row in this table?
- Which data is our source of truth, and when did anyone last test restoring it?
- Who owns each kind of data, and how long do we keep question logs?

## 4 · Try it

Open [Lab 8 · Pick a store](lab-08-pick-a-store.md). About 15 minutes.

1. Place each of the nine data cards in a store, without looking at this lesson's table.
2. For at least three cards, write one line of justification using the four questions.
3. Press **Show worked answer** and compare.
4. For every card marked **rethink**, find which of the four questions you skipped.

**What you should see:** most placements match or are marked as also fine, because several stores can be reasonable for the same data. The ones that do not usually skipped the consistency question (permissions in a store that may return old data) or the query shape (embeddings in a store that cannot search by meaning).

## 5 · Check yourself

1. Name the four questions. **Access pattern, consistency need, size and growth, and query shape.**
2. Why is the access pattern usually the deciding question? **Each store is fast at a few ways of writing and reading; matching how the data is used to what the store does well matters more than anything else.**
3. Why do permissions belong in a store with strong consistency? **A reader that sees an old permission may show someone a document they no longer may see.**
4. What is polyglot persistence, and what does it cost? **Using several kinds of store, each for what it does best; every extra store must be run, secured, backed up and paid for.**
5. Which data in our pipeline can be rebuilt if lost? **The vector and search indexes, the cache, and the cleaned text, from the source files, metadata and records.**

## 6 · Design note

In section 6 of your design document, paste the [data placement list](../../kit/data-placement.md) and fill one row per kind of data. For each row, mark it **source of truth** or **can be rebuilt**, and add one entry to the decision log for any store you chose that the team does not already run.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Databases", "SQL vs NoSQL" and the NoSQL store nodes.
- Donne Martin, *The System Design Primer*: "SQL or NoSQL", including the lists of reasons for each.
- Microsoft Azure Architecture Center: "Understand data store models" and "Select an Azure data store for your application" (the criteria approach; this lesson stays vendor-neutral), and "Data partitioning guidance".

All text and examples in this lesson are original. Sizes are examples from the estimation sheet.

</details>

<details>

<summary>Video script</summary>

Think about a kitchen. There's a fridge, a freezer, a spice rack, a bread bin and a cupboard. Nobody argues about which one is the best. You ask questions about each food instead.

How often do I reach for it? How long must it keep? How much of it is there? How do I look for it?

Milk goes in the fridge door, because you grab it every day. Flour goes in the cupboard, because it keeps, and you take it in big scoops. The answer comes from the food, not from the furniture.

[ pause ]

Choosing a data store works the same way. We've now seen all the furniture. Relational, key-value, document, wide-column, graph, vector and search. This lesson is the method for deciding what goes where. And it always starts from the data, never from the product.

For each kind of data, you answer four questions, in writing.

First, the access pattern. How is it written, and how is it read? Written once, or updated all the time? Read by its id? By a date range? By exact words? By meaning? Or "give me the next one"? This is usually the question that decides.

Second, the consistency need. What happens if someone reads old data, or a write gets lost? For permissions, old data can mean a leak, so it needs strong guarantees. For a usage dashboard, a minute of delay is fine.

Third, size and growth. Take the numbers from the estimation sheet. A few gigabytes fit almost anywhere. Hundreds of terabytes narrow the choice very fast.

Fourth, the query shape. Do you need joins? Counts? Nearest neighbours? The best match for some words? Or only fetch by key? Every store is fast at the shapes it was built for, and slow at the rest.

[ pause ]

And then there's a fifth question, which people forget. What does one more store cost?

Every store you add is something the team has to run, learn, monitor, secure, back up and pay for. And it's one more place where permissions must be right. Using several kinds of store, each for what it does best, is normal. A knowledge pipeline needs a few. But when the fit is close, fewer is better. A relational database can be a small queue, or hold a log, and for modest sizes that can beat running another system.

[ pause ]

Let's place our own data, using the example numbers.

Source files go in object storage. They're big, written once, read whole. Keep the versions, so you can clean them again without fetching them again.

Cleaned text goes there too. One file per document version, so you can re-chunk without re-cleaning.

Chunk text goes in the search index, because keyword search needs the words. And a copy sits next to the vectors, so the answer step can fetch it by id.

Embeddings go in the vector index. Nothing else searches by meaning at speed.

Document metadata and permissions go in a relational database. This is the row with the highest consistency need. Old permissions are a leak. We want transactions and strict rules.

Processing records go in the same database. One transaction can update a record and its metadata together.

Jobs go in a queue, which is built for handing out work. We'll see why in module seven.

Question and answer logs? About two million rows a year in our example. A relational table is fine for now. A wide-column store, if it grows a lot.

And cached answers go in a key-value store with an expiry. Module six covers the rules.

[ pause ]

Now look at that list again, and ask: which of these can we rebuild if we lose it? The indexes, yes. The cache, yes. Even the cleaned text. But the permissions, the processing records, and possibly the source files, no. Those are our sources of truth. That tells you exactly where backups matter most.

In lab eight, you'll do this placement yourself, before looking at the answer. You'll find that several stores can be fine for the same data. The ones marked "rethink" almost always skipped one of the four questions. Usually consistency, or the query shape.

For your design document, fill in the data placement list, one row for each kind of data. Mark each row as a source of truth, or something we can rebuild. And for any store the team doesn't already run, add an entry to the decision log saying why.

Next, in the capsule, we ask an AI assistant to place the data for us, and see how to check what it says.

</details>
