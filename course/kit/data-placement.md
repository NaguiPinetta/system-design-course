# Data placement list

One row per kind of data in the pipeline: what it is, how big it is, how it is used, how fresh it must be, where it
lives and why, how it is protected, and who owns it. It answers: **where does each piece of our data live, and
why there?** Copy it into section 6 of your design document and fill every column, marking each answer as
**decided**, **guess (?)** or **open**. Method and reasoning: [Module 5](../modules/m05-databases/README.md),
especially [Lesson 5.9](../modules/m05-databases/5-9-choosing-a-store.md). An exercise with a worked answer:
[Lab 8](../modules/m05-databases/lab-08-pick-a-store.md).

**Rule:** fill the access pattern, consistency and size columns **before** the store column. The store follows
from the data, never the other way round.

## 1 · The list

| Data | What it is | Size and growth ([estimation sheet](estimation-sheet.md)) | Access pattern (written how, read how, how often) | Consistency need (what if a reader sees old data?) | Store | Why this store | Source of truth or can be rebuilt? | Backup and retention | Owner |
|---|---|---|---|---|---|---|---|---|---|
| Source files | Originals as fetched: pages, PDFs, slides, tickets | | | | | | | | |
| Cleaned text | Plain text with structure, one per document version | | | | | | | | |
| Chunk text | Passages, each with chunk id and document id | Storage chain step 7 | | | | | | | |
| Embeddings | One vector per chunk, with model name and version | Storage chain step 6 | | | | | | | |
| Document metadata and permissions | Title, owner, date, source, who may see it | | | | | | | | |
| Processing records | What ran on each document, when, with which version, and the result | | | | | | | | |
| Job queue | Work waiting: fetch, clean, chunk, embed, delete | | | | | | | | |
| Question and answer logs | Question, answer, chunks used, rating, time, who asked | Load chain step 1 (rows a day) | | | | | | | |
| Cached answers | Recent answers kept for reuse, with expiry | | | | | | | | |
| *(add rows: monitoring events, evaluation sets, user settings…)* | | | | | | | | | |

## 2 · Copies of the same data

Data that lives in more than one store (permission groups next to vectors, chunk text in two indexes) needs a
line here.

| Data copied | Where the original lives | Where the copies live | Who updates the copies, and how | How stale may a copy be? |
|---|---|---|---|---|
| Permission groups | | | | |
| Chunk text | | | | |

## 3 · When something changes

| Event | Which rows are touched | What must happen, in what order | How long until questions see it |
|---|---|---|---|
| A document is edited | | | |
| A document is deleted at the source | | | |
| A person moves team (permissions change) | | | |
| The embedding model changes (re-embed everything) | | | |
| The chunk size changes (re-chunk everything) | | | |

## Checks before a review

1. Every row has an access pattern, a consistency need and a size, and the store follows from them.
2. Every size comes from the estimation sheet or is marked as a guess.
3. Permissions and processing records live in a store with strong consistency and transactions.
4. Every copy of permission data has a named updater and a maximum delay; the permission filter applies in the
   vector index, the search index and the cache.
5. Keyword search sits alongside vector search, or the reason it is not needed is written down.
6. Every vector carries its embedding model and version, and section 3 has a re-embedding plan.
7. Each store the team does not already run has a decision log entry saying which row needs it.
8. Every source of truth has a tested backup; everything else has a written way to rebuild it.
9. Question logs have a retention period and a deletion rule, because they contain personal data.

## Using it with an AI assistant

Paste this list into the assistant's instructions with the data and your estimation sheet numbers. Ask it to fill
every column, access pattern first and store last, to label any input you did not give as an assumption, and to
finish with the checks. Then check its answer yourself with
[capsule 5.10](../modules/m05-databases/5-10-designing-with-ai-placing-the-data.md).
