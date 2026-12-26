# Lesson 5.5 · Key-value and document stores

**Covers:** what a key-value store is and what it is good and bad at, how to design keys, expiry, in-memory versus durable stores, what a document store is, flexible records and their costs, and where each fits in a knowledge pipeline. **Does not cover:** wide-column and graph databases (Lesson 5.6), vector databases (Lesson 5.7), using a key-value store as a cache (Module 6), or choosing between all the stores (Lesson 5.9).

## 1 · The idea

A coat check at a theatre. You hand over your coat and get a ticket: number 214. At the end of the evening you give back 214 and get your coat. The attendant never asks what colour it is, never searches the racks, never needs to know anything about coats. Ticket in, coat out, in seconds. But ask "which coats are red?" and the only way to answer is to walk every rack.

That is a **key-value store**. Every item is a **key** (the ticket) and a **value** (the coat). It does three things:

- **Put:** store this value under this key.
- **Get:** give me the value for this key.
- **Delete:** remove this key.

The store does not look inside the value. The value can be a word, a number, a whole page of text, or a list of numbers; to the store it is just a parcel. Because it only ever finds things by key, it can be extremely fast, often answering in well under a millisecond, and it spreads easily over many machines: the key itself decides which machine holds the item, the hashing of Lesson 5.3.

**What it cannot do** follows from the same simplicity. No questions about what is inside the values ("all items where status is failed"), no joins, and usually no transactions across several keys. If you need those, you either keep a second structure yourself or use a different store.

**Keys are the design.** Since the key is the only way in, choosing keys is most of the work. A common habit is to build keys from parts, separated by a colon: `doc:d-101:status`, `chunk:c-7:text`, `fingerprint:9f3a…`. A good key:

- can be built from what you already know at the moment you need the value;
- is unique, so two different things never share a key;
- spreads well, so no single key gets most of the traffic (the hot key of Lesson 5.3).

**Expiry.** Many key-value stores let you give a key a **time to live** (TTL): after, say, 24 hours, the key disappears by itself. That is ideal for anything that should not live forever: a lock that says "a worker is processing this document", a temporary result, a person's session.

**In memory or on disk.** Some key-value stores keep everything in memory, which is why they are so fast; they may save copies to disk now and then, so a crash can lose the last few changes. Others write everything to disk first and are slower but durable. Before trusting a key-value store with data you cannot rebuild, find out which kind it is and how it is configured.

**A document store** is the next step up. It still stores each item under a key, but the value is a **document**: a self-contained record with named fields, usually written in **JSON**, a plain-text format of field names and values that can hold lists and nested parts. (Lesson 5.1 showed one, a document with its chunks inside.) Unlike a key-value store, a document store *can* look inside: "find documents where source is wiki and status is failed" works, and the fields can be indexed (Lesson 5.4).

What makes document stores attractive:

- **Flexible shape.** Two records in the same collection can have different fields. A ticket has a requester and a priority; a wiki page has a space and labels. No schema change is needed to add a field.
- **One read, whole record.** Things that belong together live together. Reading a document with its chunks is one fetch, not a join.
- **Matches how code thinks.** Programs already work with records shaped like this, so there is less translation.

What they cost:

- **Weak links between records.** Joins are limited or missing. If two kinds of record point at each other a lot, you end up doing the joins in your own code, or copying data (the denormalization of Lesson 5.4).
- **Flexible means unchecked.** If nothing enforces the shape, records drift: one writer saves `status`, another `Status`, a third forgets it. The structure still exists, but now it lives in every program that reads the data. This is sometimes called **schema on read**: the reader, not the database, decides what the fields mean.
- **Big documents get expensive.** A document that keeps growing (every chunk, every version, every comment) becomes slow to read and update. Keep documents to things that are read together and bounded in size.
- **Transactions vary.** Changes inside one document are usually all-or-nothing; changes across several documents may or may not be, depending on the product.

**The family resemblance.** A key-value store is a document store that never looks inside; a document store is a key-value store that does. Choose the key-value store when you only ever fetch by key and want maximum speed and simplicity. Choose the document store when records have a varied shape and you also need to find them by their fields.

## 2 · Why it matters

- **Many pipeline questions are lookups.** "Have we seen this content before?", "what is the text of chunk c-7?", "is a worker already processing this?" All are one key, one answer. A key-value store answers them faster and more cheaply than anything else.
- **Real-world records are uneven.** Sources provide different fields. A document store takes them as they come, without forcing everything into one rigid table.
- **The simplicity is the limit.** A key-value store cannot answer a question nobody designed a key for. Choosing one means accepting that some future questions will need another store.
- **Durability is not a given.** Some of these stores trade safety for speed by default. That must be a conscious choice, not a surprise after a crash.

## 3 · In our pipeline

Example uses, not a description of any real system:

- **Seen-before check (key-value).** Key: a **content fingerprint**, a hash of the cleaned text. Value: the document id and when it was processed. Before chunking and embedding a document, ingestion asks "is this fingerprint already here?" If yes, the expensive steps are skipped. Asked for every document on every run, this is a perfect key-value job.
- **Chunk text (key-value).** Key: `chunk:<chunk id>`. Value: the chunk's text and a few fields (document id, position). At answer time, retrieval returns chunk ids from the vector and keyword indexes, and the question service fetches their text in one batch of gets.
- **Work locks (key-value with expiry).** Key: `lock:doc:<document id>`, with a TTL of, say, 15 minutes. A worker that takes a document sets the lock; others skip it. If the worker crashes, the lock expires on its own and the document is picked up again.
- **Processed-document records (document store).** One record per document: the cleaned text, the common fields (id, source, title, updated at, access group) and whatever extra fields its source provides. Ingestion writes it; chunking reads it. The flexible shape suits our mix of tickets, wiki pages and files.
- **Keep the metadata store relational.** Sources, teams, permissions and job history have many links and need unplanned questions and transactions (Lesson 5.1). A document store would push that work into our own code.
- **Agree the common fields.** Even in a flexible store, write down the fields every processed-document record must have, and check them when writing. That avoids the drifting shapes described above.

Questions to bring to the team:

- Which of our lookups always use one key? Where do they live today?
- Which stores hold data we could not rebuild from the sources, and are they durable?
- Is there a written list of the fields every processed-document record must have?

## 4 · Try it

Ten minutes, on paper. Design the key (and value) for each need, or say why a key-value store does not fit.

1. Given a chunk id, get the chunk text.
2. Given a document id, get its current status.
3. Find all documents whose status is "failed".
4. Make sure only one worker processes a document at a time, even if a worker crashes.
5. Given the cleaned text of a new file, know whether it was already processed.

**What you should see:** (1) Key `chunk:c-7`, value: the text plus document id and position. (2) Key `doc:d-101:status`, value: the status, or store the whole record under `doc:d-101`. (3) **Does not fit** a key-value store: it is a question about values. Use the relational metadata store with an index on status, or a document store with an indexed status field. (Keeping a separate list under a key like `failed-docs` works, but you must keep it correct yourself.) (4) Key `lock:doc:d-101` with a time to live, set only if it does not already exist; the expiry frees it after a crash. (5) Key `fingerprint:<hash of the cleaned text>`, value: the document id and date. The hash must be computed the same way every time, from the cleaned text, so the same content always gives the same key.

## 5 · Check yourself

1. What three operations does a key-value store offer? **Put a value under a key, get the value for a key, and delete a key.**
2. Why can a key-value store not answer "which items are failed"? **It only finds items by key and never looks inside values, so it would have to read every item.**
3. What is a time to live used for? **Making a key disappear by itself after a set time, useful for locks, sessions and temporary results.**
4. What is the main difference between a key-value store and a document store? **A document store understands the fields inside each record, so it can search and index them; a key-value store treats values as opaque parcels.**
5. What is the risk of a flexible schema? **Records drift into different shapes, and every program that reads them must cope, so the structure moves from the database into the code.**

## 6 · Design note

In section 5 of your design document, list every lookup in the pipeline that always uses one key (for example the seen-before check, chunk text, work locks). For each, write the key pattern, the value, whether it needs a time to live, and whether losing it in a crash is acceptable. Add the list of fields every processed-document record must have.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Key-Value Store" and "Document Store" nodes in the "Databases" section.
- Donne Martin, *The System Design Primer*: "Key-value store" and "Document store" under "NoSQL".
- Microsoft Azure Architecture Center: "Understand data store models" (key/value and document data stores).
- Martin Kleppmann, *Designing Data-Intensive Applications* (O'Reilly, 2017), chapter 2, on document models and schema flexibility.

All text and examples in this lesson are original. Keys, times and records are examples.

</details>

<details>

<summary>Video script</summary>

Think of the coat check at a theatre. You hand over your coat, and you get a ticket. Number two hundred and fourteen. At the end of the evening, you hand back the ticket and get your coat.

The attendant never asks what colour it is. Never searches the racks. Doesn't need to know a thing about coats. Ticket in, coat out, in seconds.

But ask the attendant, which coats are red? And the only way to answer is to walk every single rack.

[ pause ]

That's a key-value store. Every item is a key, the ticket, and a value, the coat. It does three things. Put: store this value under this key. Get: give me the value for this key. Delete: remove this key.

The store never looks inside the value. It could be a word, a page of text, a list of numbers. To the store, it's just a parcel. And because it only ever finds things by key, it can be extremely fast, often well under a millisecond. It also spreads easily over many machines, because the key itself decides which machine holds the item. That's the hashing from the last lesson but one.

What it can't do comes from the same simplicity. No questions about what's inside. No joins. Usually no transactions across several keys.

[ pause ]

So with a key-value store, the keys are the design. A common habit is to build keys from parts, separated by colons. Chunk, colon, the chunk id. Doc, colon, the document id, colon, status.

A good key can be built from what you already know at the moment you need the value. It's unique. And it spreads well, so no single key gets all the traffic.

Two more things to know. Many key-value stores let you give a key a time to live. After, say, twenty-four hours, it disappears on its own. Perfect for locks, sessions and temporary results.

And some key-value stores keep everything in memory. That's why they're so fast. But a crash can lose the latest changes. Before you trust one with data you can't rebuild, find out how it's set up.

[ pause ]

A document store is the next step up. It still keeps each item under a key, but the value is a document. A self-contained record with named fields, which can hold lists and nested parts. And here's the difference: a document store can look inside. Find the documents where the source is the wiki and the status is failed. That works.

Document stores are attractive for three reasons. Flexible shape: a ticket and a wiki page can have different fields, in the same collection. One read gets the whole record, no joins. And the records look like what programs already work with.

But there are costs. Links between records are weak, so you end up doing joins in your own code, or copying data. Big documents that keep growing get slow. And flexible means unchecked. One writer saves status with a small s, another with a capital S, a third forgets it. The structure still exists. It just lives in every program that reads the data now.

[ pause ]

Here's a neat way to remember them. A key-value store is a document store that never looks inside. A document store is a key-value store that does.

[ pause ]

In our pipeline, there are several perfect key-value jobs.

The seen-before check. The key is a fingerprint of the cleaned text. Before chunking and embedding a document, ingestion asks: is this fingerprint already here? If yes, it skips the expensive steps.

Chunk text. When retrieval returns chunk ids, the question service fetches their text in one batch of gets.

Work locks. A worker taking a document sets a lock with a time to live of, say, fifteen minutes. If the worker crashes, the lock expires on its own, and someone else picks the document up.

And processed-document records fit a document store. Each one holds the cleaned text, the common fields, and whatever extra fields its source provides.

But keep the metadata store relational. Sources, teams, permissions and jobs have lots of links, and need transactions.

For your design document, list every lookup that always uses one key. Write the key pattern, the value, whether it needs a time to live, and whether losing it in a crash is acceptable. And write down the fields every processed-document record must have, flexible store or not.

Next, two more families of databases. Wide-column stores, built for enormous volumes of writes, and graph databases, built for following links. Wide-column and graph databases.

</details>
