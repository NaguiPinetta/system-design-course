# Module 5 · Databases

Where each piece of a knowledge pipeline's data should live, and why: relational and NoSQL stores, how databases
are copied and split as they grow, the specialised stores for meaning and for words that every retrieval system
depends on, and a method for choosing a store for each kind of data.

| | Page | Time |
|---|---|---|
| 5.1 | [SQL or NoSQL](5-1-sql-or-nosql.md) | 30 min |
| 5.2 | [Database replication](5-2-database-replication.md) | 30 min |
| 5.3 | [Sharding and federation](5-3-sharding-and-federation.md) | 35 min |
| 5.4 | [Denormalization and SQL tuning](5-4-denormalization-and-sql-tuning.md) | 30 min |
| 5.5 | [Key-value and document stores](5-5-key-value-and-document-stores.md) | 30 min |
| 5.6 | [Wide-column and graph databases](5-6-wide-column-and-graph-databases.md) | 30 min |
| 5.7 | [Vector databases](5-7-vector-databases.md) | 35 min |
| 5.8 | [Search indexes (keyword and hybrid)](5-8-search-indexes.md) | 30 min |
| 5.9 | [Choosing a store](5-9-choosing-a-store.md) | 35 min |
| 5.10 | [Designing with AI: placing the data](5-10-designing-with-ai-placing-the-data.md) | 15 min |
| Lab 8 | [Pick a store](lab-08-pick-a-store.md) | 30 min |
| Lab 9 | [Sharding by hand](lab-09-sharding-by-hand.md) | 40 min |

**By the end of this module** you can say when a relational database fits and when a NoSQL store does, explain
read replicas and replication lag, describe how sharding splits data and what a hot key does to it, say when
denormalizing is worth its cost, tell key-value, document, wide-column and graph stores apart, explain how a
vector index finds chunks by meaning and what recall it trades for speed, explain why exact terms need a keyword
index and how hybrid search merges both, and place every kind of data in our pipeline with a written reason.

**Adds to the design kit:** the [data placement list](../../kit/data-placement.md).

**Design review (optional, about an hour):** fill the data placement list together, one row at a time, access
pattern first and store last. Agree on which data is a source of truth and how it is backed up, where the
permission filter runs (vector index, search index and cache), how a permission change reaches every copy, and
what the team will do when the embedding model changes.
