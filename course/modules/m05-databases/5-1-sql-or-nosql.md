# Lesson 5.1 · SQL or NoSQL

**Covers:** what a relational (SQL) database is, what tables, rows, keys, joins and schemas are, what a transaction guarantees, what "NoSQL" means and its main families, and how to choose between the two for a piece of data. **Does not cover:** copying a database to other machines (Lesson 5.2), splitting it across machines (Lesson 5.3), making queries fast (Lesson 5.4), the NoSQL families in detail (Lessons 5.5 and 5.6), vector databases (Lesson 5.7) or search indexes (Lesson 5.8).

## 1 · The idea

Think of two ways to keep records about the documents in a library.

- **The ledger.** Big books with ruled columns. One book lists every document: id, source, title, status. Another lists every piece of every document: piece id, which document it belongs to, its position, its text. Every line in a book has the same columns. To see a document with its pieces, you look it up in the first book, note its id, and find the lines with that id in the second.
- **The folders.** One folder per document. Inside: a cover sheet with the title and status, and the pieces clipped behind it. Different folders can hold different sheets. To see a document with its pieces, you pull one folder.

The ledger is a **relational database**, usually called a **SQL database** after the language used to ask it questions. The folders are one kind of **NoSQL database**, a document store.

![The same example document stored as rows in two tables linked by the document id, and as one self-contained record](../../.gitbook/assets/diagrams/m05-sql-nosql.png)

*One example document, stored two ways. Left: two tables linked by the same id. Right: one record that carries its chunks inside it.*

**A relational database** keeps data in **tables**. A table is a grid: each **row** is one thing (one document), each **column** is one fact about it (its title). A few words to know:

- **Schema:** the agreed list of tables and columns, and what type each column holds (text, number, date). The database refuses a row that does not fit. Changing the schema is a deliberate step.
- **Primary key:** the column that identifies a row, such as the document id. No two rows share it.
- **Foreign key:** a column that points at another table's primary key, such as the chunk's "document" column. It is how tables are linked. The database can refuse a chunk that points at a document that does not exist.
- **Join:** asking for rows from two tables at once, matched on the key. "Every chunk of document d-101, with the document's title" is a join.
- **SQL:** the standard language for asking these questions. You describe what you want; the database works out how to get it (Lesson 5.4 looks at that "how").

**Transactions** are the relational database's strongest feature. A **transaction** groups several changes so they happen together or not at all. Marking a document as indexed and saving its forty chunks can be one transaction: if the machine fails halfway, the database undoes the partial work, and nobody ever sees a document marked indexed with half its chunks missing. The guarantees have a name, **ACID**: changes are **atomic** (all or nothing), keep the data **consistent** with its rules, are **isolated** from other changes running at the same time, and are **durable** (once confirmed, they survive a crash).

**NoSQL** is a loose label for databases that do not use the table-and-join model. It covers several families, each built around one way of storing data:

- **Key-value stores:** a giant lookup table. Give a key, get a value. Very fast, very simple (Lesson 5.5).
- **Document stores:** each record is a self-contained document, often in a format called JSON, which can hold lists and nested parts (Lesson 5.5).
- **Wide-column stores:** rows that can have huge, varying numbers of columns, built for very large write volumes (Lesson 5.6).
- **Graph databases:** things and the links between them, built for questions like "who is connected to whom" (Lesson 5.6).

Many NoSQL systems were built to spread over many machines from the start, and some relax the ACID guarantees to do it. Their style is sometimes summed up as **BASE**: basically available, soft state, eventually consistent. In plain words: the system keeps answering, and copies agree after a while rather than at once (the eventual consistency of Lesson 3.3). Today the line is blurry. Many relational databases spread over machines, and many NoSQL databases offer transactions. Ask what a product guarantees, not which label it wears.

**How to choose.** Lean towards a relational database when:

- the data has a clear, stable structure, with many links between kinds of things;
- you need transactions across several records;
- you will ask questions you cannot predict today, which SQL and joins handle well.

Lean towards a NoSQL store when:

- the data has no fixed shape, or its shape differs from record to record;
- you always read and write it the same way, such as "get this whole record by its id";
- the volume of data or writes is beyond what one machine can hold, and the store is built to spread out;
- you need only a lookup by key, and want it as fast and cheap as possible.

## 2 · Why it matters

- **Each kind of database is good at some questions and bad at others.** A relational database answers "show me every failed document from sources owned by the HR team" with one query. A key-value store cannot answer it at all without reading everything.
- **The choice decides what can go wrong.** Without transactions, the pipeline must be designed to survive half-finished changes. Without a schema, the code must cope with records of different shapes.
- **Changing later is expensive.** Moving millions of records from one kind of store to another is a project of its own. It is worth a deliberate choice now.
- **Most systems use both.** The question is rarely "SQL or NoSQL for the whole system" but "which store for this piece of data". Lesson 5.9 builds that list for our pipeline.

## 3 · In our pipeline

The pipeline holds several kinds of data. Here is how they line up, as an example of the reasoning, not as a description of any real system:

- **The metadata store** (sources, documents, their status, owners, access rules, job history) is a natural fit for a **relational database**. The data has a stable structure and many links: a source has many documents, a document has many chunks, a team owns many sources. People ask unplanned questions such as "which documents from the wiki failed last night?". And transactions help: "mark this document indexed" and "record its chunk count" should happen together.
- **Processed-document records** (the cleaned text of each document, plus whatever fields its source provides) vary in shape. A ticket has a status and a requester; a wiki page has a space and a parent page. A **document store** holds these comfortably. A relational table can too, with a few common columns and one flexible column for the rest.
- **Chunk text** is written once per chunk and then read by id at answer time ("give me the text of chunks c-1, c-7 and c-9"). That is a **key-value** access pattern. It can live in the relational database while volumes are modest, or in a key-value or document store when they grow.
- **Embeddings and keyword search** need special stores: a vector database and a search index (Lessons 5.7 and 5.8). Neither SQL nor general NoSQL is the main answer there.

A sensible default for a small team: start with one relational database for metadata and chunk text, and add a specialised store only when a clear need appears. Every extra store is one more thing to run, back up and keep in step.

Questions to bring to the team:

- Which kinds of data does our pipeline keep, and where does each live today?
- Which changes must happen together, so that nobody sees half of them?
- Which questions about our data do people ask that nobody planned for?

## 4 · Try it

Ten minutes, on paper. For each piece of example data below, write "tables", "document" or "key-value", and one reason.

1. The list of sources, each with an owner team and a schedule.
2. The status history of every ingestion job: started, finished, failed, with times.
3. The cleaned text of a ticket, with its requester, priority and comments.
4. "Have we already processed a file with this content fingerprint?"
5. Which teams may read which sources.
6. The cleaned text of a wiki page, with its space, parent page and labels.

**What you should see:** (1), (2) and (5) fit **tables**: fixed structure, links between sources, teams and jobs, and unplanned questions ("which jobs failed for HR sources this week?"). (5) also benefits from transactions, since an access change should apply fully or not at all. (3) and (6) fit **documents**: each record is read as a whole and the fields differ by source, though a table with a flexible column would also work. (4) is **key-value**: one key (the fingerprint), one yes-or-no answer, asked very often. If you put (3) or (6) in tables, that is defensible: say what you gain (one store, joins) and what you pay (stiffer structure).

## 5 · Check yourself

1. What is a schema? **The agreed list of tables, columns and their types; the database refuses data that does not fit it.**
2. What does a join do? **It combines rows from two tables, matched on a shared key, such as chunks with their document's title.**
3. What does a transaction guarantee? **That a group of changes happens completely or not at all, isolated from other changes, and survives a crash once confirmed.**
4. Name the four main NoSQL families. **Key-value, document, wide-column and graph.**
5. When does a NoSQL store make more sense than tables? **When the data has no fixed shape, is always read the same way (often by key), or is too big for one machine and the store is built to spread out.**

## 6 · Design note

In section 5 of your design document, make a short table: each kind of data the pipeline keeps, the kind of store you would put it in (tables, document, key-value, or a special store), and one reason. Mark which changes must happen together in a transaction.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "SQL vs NoSQL" node and the "Databases" section.
- Donne Martin, *The System Design Primer*: "Relational database management system (RDBMS)", "NoSQL" and "SQL or NoSQL".
- Microsoft Azure Architecture Center: "Understand data store models".
- Martin Kleppmann, *Designing Data-Intensive Applications* (O'Reilly, 2017), chapter 2, "Data Models and Query Languages".

All text and examples in this lesson are original. Records are examples.

</details>

<details>

<summary>Video script</summary>

Picture two ways of keeping records about the documents in a library.

The first is a ledger. Big books with ruled columns. One book lists every document: its id, where it came from, its title, its status. A second book lists every piece of every document: the piece, which document it belongs to, its position, its text. Every line has the same columns. To see one document with all its pieces, you find it in the first book, note its id, and look up the lines with that id in the second.

The second way is folders. One folder per document. A cover sheet on top, the pieces clipped behind it. And different folders can hold different kinds of sheets. To see a document with its pieces, you pull one folder.

[ pause ]

The ledger is a relational database. People usually call it a SQL database, after the language you use to ask it questions. The folders are one kind of NoSQL database: a document store.

Let's take the ledger first. A relational database keeps data in tables. Each row is one thing, like one document. Each column is one fact about it, like its title. The list of tables and columns is called the schema, and the database is strict about it. A row that doesn't fit is refused.

Every row has a primary key, a value that identifies it, like the document id. And tables are linked by pointing at each other's keys. Each chunk says which document it belongs to. When you ask for rows from two tables at once, matched on that key, that's called a join.

[ pause ]

The relational database's strongest feature is the transaction. A transaction groups several changes so that they all happen, or none of them do. Say the pipeline marks a document as indexed and saves its forty chunks. If the machine dies halfway, the database undoes the partial work. Nobody ever sees a document marked indexed with half its chunks missing.

These guarantees have a name you'll meet in product pages: ACID. All or nothing. The data stays within its rules. Changes running at the same time don't trip over each other. And once a change is confirmed, it survives a crash.

[ pause ]

Now the folders. NoSQL is a loose label for databases that don't use tables and joins. There are four main families.

Key-value stores are a giant lookup table. Give a key, get a value. Very fast, very simple.

Document stores keep each record as a self-contained document, which can hold lists and nested parts.

Wide-column stores handle huge numbers of writes, with rows that can have very many columns.

And graph databases store things and the links between them.

Many of these were built to spread across many machines from day one, and some relax the strict guarantees to do it. Copies agree after a while, rather than instantly. That's the eventual consistency we met in module three.

Honestly, though, the line is blurry today. Plenty of relational databases spread over machines, and plenty of NoSQL databases offer transactions. So ask what a product guarantees, not which label it wears.

[ pause ]

How do you choose? Lean towards tables when the data has a clear structure with lots of links, when changes must happen together, and when people will ask questions you can't predict. Lean towards NoSQL when the data has no fixed shape, when you always read it the same way, often by one key, or when it's simply too big for one machine.

And remember, most systems use both. The real question isn't SQL or NoSQL for everything. It's which store for this piece of data.

[ pause ]

In our pipeline, the metadata store is a natural fit for tables. Sources, documents, statuses, owners, access rules. A stable structure, lots of links, and people asking things like: which wiki documents failed last night? Transactions help too.

Processed-document records vary in shape. A ticket has a requester. A wiki page has a parent page. A document store holds that comfortably, though a table with one flexible column can too.

Chunk text is written once and then read by id when someone asks a question. That's a key-value pattern.

A sensible default for a small team is one relational database to start, and a specialised store only when a clear need appears. Every extra store is one more thing to run and back up.

For your design document, list each kind of data the pipeline keeps, the kind of store you'd choose, and one reason. And mark the changes that must happen together.

Next, we make copies of a database to handle more reads, and meet a surprise: reading something you just wrote, and not finding it.

</details>
