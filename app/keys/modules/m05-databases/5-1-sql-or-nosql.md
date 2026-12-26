# Key points · 5.1 SQL or NoSQL

## What this lesson covers
at: what a relational (SQL) database is
What a **relational (SQL)** database is: tables, rows, keys, joins, schemas and transactions. What **NoSQL** means, its main families, and how to choose between the two for a piece of data.

## Ledger or folders
at: Think of two ways to keep records about the documents
A **ledger** keeps every line in the same columns; you look up a document, then its pieces by id. A **folder** per document holds everything together. The ledger is a **relational database**; the folders are a **document store**.

## Tables, rows and columns
at: A relational database** keeps data in **tables
A relational database keeps data in **tables**. Each **row** is one thing, such as one document. Each **column** is one fact about it, such as its title.

![The same example document stored as rows in two tables linked by the document id, and as one self-contained record](../../.gitbook/assets/diagrams/m05-sql-nosql.png)

## Schema and keys
at: the agreed list of tables and columns
The **schema** is the agreed list of tables, columns and types; rows that don't fit are refused. A **primary key** identifies a row. A **foreign key** points at another table's primary key and links the tables.

## Joins and SQL
at: asking for rows from two tables at once
A **join** asks for rows from two tables at once, matched on the key. **SQL** is the standard language: you describe what you want, and the database works out how to get it.

## All or nothing
at: A **transaction** groups several changes
A **transaction** makes several changes happen together or not at all. Mark a document indexed and save its forty chunks: if the machine fails halfway, the partial work is undone.

## ACID
at: The guarantees have a name, **ACID**
**ACID** changes are **atomic** (all or nothing), **consistent** with the rules, **isolated** from other changes running at the same time, and **durable**: once confirmed, they survive a crash.

## What NoSQL means
at: is a loose label for databases that do not use
**NoSQL** is a loose label for databases that don't use the table-and-join model. It covers several families, each built around one way of storing data.

## The NoSQL families
at: a giant lookup table. Give a key, get a value.
- **Key-value:** give a key, get a value.
- **Document:** self-contained records, often JSON.
- **Wide-column:** huge, varying columns for big write volumes.
- **Graph:** things and the links between them.

## BASE, and a blurry line
at: Their style is sometimes summed up as **BASE**
**BASE**: the system keeps answering, and copies agree after a while. Today the line is blurry: many relational databases spread out, many NoSQL ones offer transactions. Ask what a product **guarantees**, not which label it wears.

## When to lean relational
at: Lean towards a relational database when
Choose **relational** for a clear, stable structure with many links, transactions across several records, and questions you can't predict today.

## When to lean NoSQL
at: Lean towards a NoSQL store when
Choose **NoSQL** when the data has no fixed shape, you always read it the same way (whole record by id), the volume is beyond one machine, or you need only a fast, cheap lookup by key.

## Good at some questions
at: Each kind of database is good at some questions
A relational database answers "every failed document from sources owned by HR" in one query. A key-value store can't without reading everything. The choice also decides **what can go wrong**: no transactions, no schema.

## Choose once, use both
at: Changing later is expensive.
Moving millions of records between stores is a project of its own, so choose on purpose. Most systems **use both**: the question is which store for **this piece of data**.

## Metadata in a relational database
at: is a natural fit for a **relational database**
The **metadata store** (sources, documents, status, owners, access rules, job history) has a stable structure, many links and unplanned questions. Transactions help: "mark indexed" and "record chunk count" happen together.

## Documents of many shapes
at: (the cleaned text of each document, plus whatever fields
**Processed-document records** vary in shape: a ticket has a requester, a wiki page has a parent page. A **document store** fits; a relational table with one flexible column can too.

## Chunk text by id
at: is written once per chunk and then read by id
**Chunk text** is written once and read by id: a **key-value** pattern. **Embeddings** and keyword search need special stores: a vector database and a search index.

## Start with one database
at: A sensible default for a small team
Start with **one relational database** for metadata and chunk text. Add a specialised store only when a clear need appears: each extra store must be run, backed up and kept in step.

## Questions for the team
at: Which changes must happen together, so that nobody sees half of them?
Which kinds of data do we keep, and where? Which changes must happen together? Which unplanned questions do people ask about our data?
