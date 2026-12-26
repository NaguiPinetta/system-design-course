# 5.10 · Designing with AI: placing the data

**Capsule.** Short and practical: how to get a data placement from an AI assistant that starts from your data and your numbers, says why each store fits, and does not quietly drop the hard parts such as permissions and re-embedding. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "which database should we use for our knowledge pipeline?" and you will get a shopping list: a vector database for embeddings, a relational database for metadata, a cache, maybe a graph database "for relationships". The products may even be good ones. But the question was the wrong shape. It asks about furniture before anyone has described the food.

To get a placement you can use, give it what Lesson 5.9's method needs:

- **The kinds of data**, one per line: source files, cleaned text, chunk text, embeddings, metadata and permissions, processing records, jobs, question and answer logs, cached answers.
- **The numbers**, from your [estimation sheet](../../kit/estimation-sheet.md): documents, chunks, vector size, questions a day, growth per year. Mark each as known or a guess.
- **What you know about how each is used**: how it is written, how it is read, and how fresh it must be. Say plainly which data is security-sensitive (permissions, question logs).
- **What the team already runs and knows**, so the assistant can prefer reuse over new systems.
- **The format you want back**: the data placement list's columns, one row per kind of data, with the four questions answered in each row, every number traced to an input or labelled as an assumption.
- **What it must not do**: name a product before stating the access pattern, or add a store without saying which row needs it.

## A worked conversation

A shortened example. The prompt:

> Place each kind of data in our knowledge pipeline. Use the data placement list columns (attached).
> Data: source files, cleaned text, chunk text, embeddings, document metadata and permissions,
> processing records, jobs, question and answer logs, cached answers.
> Inputs (examples): 50,000 documents; 400,000 chunks; 1,024-number vectors; 6,000 questions a day;
> growth 30% a year. We already run one relational database. Permissions change when people move teams.
> For each row, state access pattern, consistency need and size before naming a store. Label assumptions.

An excerpt of the kind of reply to expect, with notes:

> **Embeddings:** read by similarity, about 1.6 GB. Store: a dedicated vector database. Also store the
> **permission groups** with each vector so search can filter by them.
> **Metadata and permissions:** relational database (existing). Strong consistency.
> **Chunk text:** stored with the vectors; no separate search index needed, since vector search handles
> meaning. *(Flaw 1)*
> **Q&A logs:** wide-column store for scalability. *(Flaw 2)*
> **Jobs:** a table in the existing relational database, polled by workers; fine at this volume
> (assumption: under a few thousand jobs an hour).
> **Cached answers:** key-value store keyed by question text. *(Flaw 3)*

What to notice:

- **Flaw 1: no keyword search.** Lesson 5.8: vector search blurs exact terms such as error codes and product names. Dropping the search index is a silent quality loss. Ask whether users type exact terms; if they do, hybrid search is needed.
- **Flaw 2: a store chosen for "scalability" without a number.** 6,000 questions a day is about 2 million rows a year, and under 3 million next year with 30% growth. A table in the existing relational database is enough for years (Lesson 5.6). "For scalability" with no number is a reason to push back.
- **Flaw 3: a cache that ignores who is asking.** Two people with different permissions can ask the same question and must get different answers. A key of question text alone can serve one person's answer to another. The key must include the permission groups, or answers are not cached at all (Module 6).
- **What is missing: re-embedding and the copy problem.** Permission groups are now stored in two places, the relational database and next to every vector. Who updates the vector copy when someone moves team, and how fast? And nothing says what happens when the embedding model changes (Lesson 5.7). A good placement names both.
- **The best line is the job table.** It reuses what the team runs, names its limit as an assumption, and stays honest about when to change.

## How to check what comes back

A checklist built from this module. Run it on every AI-made data placement:

1. **Data first:** does every row state the access pattern, consistency need, size and query shape before naming a store?
2. **Numbers:** do sizes come from your estimation sheet? Recompute vectors (chunks × dimensions × 4 bytes) yourself.
3. **Consistency:** are permissions and processing records in a store with strong consistency and transactions?
4. **Copies:** wherever data is copied (permissions next to vectors, chunk text in two indexes), does the plan say who updates the copy and how quickly?
5. **Search:** does it keep keyword search alongside vector search, or explain why your users never type exact terms?
6. **Filters:** does the permission filter run in both indexes, and in the cache key?
7. **Model changes:** is the embedding model version stored with each vector, and is there a re-embedding plan?
8. **Fewest stores:** for every store not already run by the team, can you point to the row that needs it?
9. **Sources of truth:** does it mark which data cannot be rebuilt, and back that up?

**A useful trick:** ask the assistant to walk one permission change through its design, from "Ana leaves the Support team" to the moment her next question can no longer see Support documents. Every store that holds a copy of permissions shows up in that walk, along with every delay.

## Toolkit card

Module 5 adds one piece to the design kit:

- **[Data placement list](../../kit/data-placement.md):** one row per kind of data, with what it is, its size (linked to the estimation sheet), access pattern, consistency need, chosen store, why, backup and retention, and owner. Paste it into an assistant's instructions and ask it to fill every column with your numbers before naming any store; then check the result with the list above.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to state its assumptions).
- roadmap.sh, System Design roadmap, Donne Martin, *The System Design Primer*, and Microsoft Azure Architecture Center, "Understand data store models", for the store families the list refers to (credited on each lesson).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant which database you should use for your knowledge pipeline, and you'll get a shopping list. A vector database for embeddings. A relational database for metadata. A cache. Maybe a graph database, for relationships.

The products might be good ones. But the question was the wrong shape. It asks about the furniture before anyone has described the food.

[ pause ]

So start with what you give it. The kinds of data, one per line. Source files, cleaned text, chunks, embeddings, metadata and permissions, processing records, jobs, logs, cached answers. The numbers from your estimation sheet, marked as known or guessed. How each kind is written and read, and how fresh it must be. Which data is sensitive. And what the team already runs.

Then ask for the data placement list back. One row per kind of data. And one rule: describe the access pattern, the consistency need and the size, before naming any store.

[ pause ]

Here's a reply to that kind of prompt.

Embeddings, in a vector database, with the permission groups stored next to each vector so search can filter. Good. Metadata and permissions in the relational database we already run. Good.

Then: chunk text stored with the vectors, and no search index needed, because vector search handles meaning. Stop there. Vector search blurs exact terms. Error codes, product names, ticket numbers. Dropping keyword search is a quality loss nobody will see.

Next: question logs in a wide-column store, for scalability. Which number needs that? Six thousand questions a day is about two million rows a year. A table in the database we already run is fine for years. "For scalability", with no number, is a reason to push back.

Then: cached answers, keyed by the question text. But two people with different permissions can ask the same question, and must get different answers. That key could hand one person's answer to someone else.

And something's missing. Permissions now live in two places. Who updates the copy next to the vectors when someone changes team? And what happens when the embedding model changes?

The best line? Jobs in a table in the existing database, with its limit stated as an assumption. Reuse, with honesty about when to change.

[ pause ]

When a placement comes back, check it. Does every row describe the data before naming a store? Do the sizes match your estimation sheet? Are permissions in a store with strong guarantees? Wherever data is copied, who updates the copy? Is keyword search still there? Does the permission filter run in both indexes, and in the cache? Is there a plan to re-embed? And can you point to the row that needs each new store?

Here's a trick. Ask the assistant to walk one permission change through its design. From "Ana leaves the support team" to the moment her next question can't see support documents any more. Every copy, and every delay, shows up in that walk.

This module adds the data placement list to the kit. One row per kind of data, from size and access pattern to the chosen store, backups and owner.

Now try it yourself. In lab eight, you'll place each piece of our data in a store, and compare with a worked answer. And in lab nine, you'll split a database by hand, and see what hot keys do.

</details>
