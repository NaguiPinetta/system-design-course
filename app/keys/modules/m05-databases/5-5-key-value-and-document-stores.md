# Key points · 5.5 Key-value and document stores

## What this lesson covers
at: what a key-value store is and what it is good and bad at
What a **key-value store** is good and bad at, key design, expiry, memory versus disk, what a **document store** is, flexible records and their costs, and where each fits in a pipeline.

## A coat check
at: A coat check at a theatre.
Ticket in, coat out, in seconds. But "which coats are red?" means walking every rack. A **key-value store** holds a **key** and a **value**, and does three things: put, get, delete.

## Fast because it never looks inside
at: The store does not look inside the value.
The value is just a parcel. Finding by key only, it often answers in **well under a millisecond** and spreads easily over machines by hashing the key.

## What it cannot do
at: No questions about what is inside the values
No questions about what's inside values, **no joins**, and usually no transactions across keys. For those, keep a second structure yourself or use another store.

## Keys are the design
at: Since the key is the only way in
The key is the only way in. Build keys from parts, like `doc:d-101:status`. A good key can be built from **what you already know**, is **unique**, and spreads traffic, avoiding a hot key.

## Expiry with a TTL
at: Many key-value stores let you give a key a
A **time to live** (TTL) makes a key disappear by itself, say after 24 hours. Ideal for a worker's lock, a temporary result, or a session.

## Memory or disk
at: Some key-value stores keep everything in memory
**In-memory** stores are fast but a crash can lose the last few changes. **Disk-first** stores are slower but durable. Check which kind before trusting it with data you can't rebuild.

## Document stores look inside
at: is the next step up. It still stores each item
A **document store** keeps a **document** under each key: named fields, usually in **JSON**, with lists and nested parts. Unlike key-value, it can find "source is wiki and status is failed" and index fields.

## Why documents attract
at: Two records in the same collection can have different fields.
- **Flexible shape:** a ticket and a wiki page differ, no schema change.
- **One read:** a document with its chunks in one fetch.
- **Matches code:** less translation.

## What documents cost
at: Joins are limited or missing.
**Weak links**: joins happen in your code. **Flexible means unchecked**: `status`, `Status`, missing; this is **schema on read**. Growing documents get slow. Transactions across documents vary by product.

## Family resemblance
at: A key-value store is a document store that never looks inside
A key-value store is a document store that **never looks inside**. Pick key-value to fetch only by key, fast and simple; pick documents for varied shapes you also **search by field**.

## Lookups and uneven records
at: Many pipeline questions are lookups.
"Seen this content?", "text of chunk c-7?", "is a worker on this?": one key, one answer, cheapest in **key-value**. Sources give uneven fields, which a **document store** takes as they come.

## Limits and durability
at: The simplicity is the limit.
A key-value store can't answer a question **nobody designed a key for**. And **durability is not a given**: some trade safety for speed by default.

## Key-value jobs
at: a hash of the cleaned text. Value
- **Seen-before:** key is a **content fingerprint**; skip expensive steps if found.
- **Chunk text:** `chunk:<chunk id>`, fetched in one batch.
- **Work locks:** TTL of 15 minutes, so a crashed worker's lock expires.

## Documents, relational and common fields
at: One record per document: the cleaned text
**Processed-document records** suit a document store. Keep **metadata relational**: many links, transactions. Write down the **common fields** every record must have, and check them on write.

## Questions for the team
at: Which of our lookups always use one key?
Which lookups always use one key? Which stores hold data we couldn't rebuild, and are they durable? Is the list of required fields written down?
