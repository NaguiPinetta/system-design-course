# Key points · 5.10 Designing with AI: placing the data

## The capsule
at: how to get a data placement from an AI assistant
Getting a data placement from an AI assistant that starts from **your data and numbers**, says why each store fits, and doesn't drop hard parts like **permissions** and **re-embedding**.

## The wrong-shaped question
at: and you will get a shopping list
"Which database should we use?" gets a **shopping list** of products. It asks about the furniture before anyone has described the food.

## What to give it
at: one per line: source files, cleaned text, chunk text
Give the **kinds of data**, the **numbers** (known or guessed), how each is written, read and kept fresh, which is security-sensitive, what the team already runs, and the format you want.

## What it must not do
at: name a product before stating the access pattern
Forbid naming a product **before the access pattern**, or adding a store without saying **which row** needs it. Ask that every number is traced or labelled an assumption.

## A worked prompt
at: Place each kind of data in our knowledge pipeline.
The prompt lists the data, the inputs (50,000 documents, 400,000 chunks, 6,000 questions a day, 30% growth), the one relational database already run, and asks for access pattern, consistency and size **before naming a store**.

## Flaw 1: no keyword search
at: no separate search index needed, since vector search handles
The reply drops the search index. But vector search **blurs exact terms** like error codes, a silent quality loss. If users type exact terms, **hybrid search** is needed.

## Flaw 2: scalability with no number
at: a store chosen for "scalability" without a number
A wide-column store "for scalability"? 6,000 questions a day is about **2 million rows a year**. A table in the existing database is enough for years. Push back on reasons **with no number**.

## Flaw 3: cache ignores the asker
at: a cache that ignores who is asking
A key of question text alone can serve one person's answer to another. The key must include the **permission groups**, or answers aren't cached at all.

## What's missing, and the best line
at: What is missing: re-embedding and the copy problem.
Who updates permission copies next to vectors, and how fast? What happens when the **model changes**? The best line is the **job table**: it reuses what the team runs and names its limit.

## The checklist
at: Run it on every AI-made data placement
- Data first, numbers recomputed.
- **Strong consistency** for permissions.
- Every **copy** has an updater.
- Keyword search kept, filters in **both indexes and the cache key**.
- Re-embedding plan, fewest stores, sources of truth backed up.

## Walk one permission change
at: ask the assistant to walk one permission change
Ask it to trace "Ana leaves the Support team" until her next question can't see Support documents. Every store holding a **permission copy** shows up, with every delay.

## The data placement list
at: one row per kind of data, with what it is
The **data placement list**: one row per kind of data with size, access pattern, consistency, store, why, backup, retention and owner. Have an assistant fill every column **before naming any store**.
