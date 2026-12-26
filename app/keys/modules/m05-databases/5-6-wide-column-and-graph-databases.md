# Key points · 5.6 Wide-column and graph databases

## What this lesson covers
at: what a wide-column store is and the kind of data it suits
**Wide-column stores** for huge event streams read by key and time, designed from the questions. **Graph databases** for following relationships several steps. And where each might fit in a pipeline.

## A giant sorted notebook
at: Picture a notebook with millions of pages
Pages are kept in strict order by title, each with any number of lines. Because they're sorted, a week of *alice/...* pages is **one quick read**.

## Row keys, sorted
at: Each row has a **row key** (the page title)
Each row has a **row key**; rows hold varying columns and are **sorted by key**, spread over machines in key ranges. Good at **fast writes**, **range reads** by key, and growing to terabytes.

## What wide-column gives up
at: You can ask by row key, or by a range of row keys.
**No joins**: ask by row key or a range. Anything else means reading everything or a second table. Consistency is usually **weaker**: fewer agreeing copies is faster but may be old.

## Design from the queries
at: In a wide-column store you design tables from the queries.
Relational: design from the data, then query anything. Wide-column: **list the questions first**, pick a row key so each is one sorted read. Two questions often mean **two tables**, deliberate duplication.

## Pins and strings
at: Now picture a wall map with pins and strings
A **graph database** stores **nodes** (people, groups, documents) and named **edges** between them. Its strength is **traversal**: following edges several steps deep, quickly, without knowing how many steps.

## Why not relational for this
at: by joining a table to itself once per step
Relational joins a table to itself once per step. Fine for one or two steps; for **any number**, slow and hard to read.

## What graphs give up
at: fewer people know how to run one and query it
Fewer people can run one, spreading one large graph over machines is **hard**, and it's a poor fit for plain "record 42" or "orders per month" work.

## Narrow tools, lasting cost
at: They solve real problems, but narrow ones.
They solve **narrow** problems well. Every extra store must be learned, run, backed up and secured; add one for a clear access pattern, not because it **sounds modern**. Designing from queries helps anyway.

## The question log
at: Every question, the answer, the chunks used
Written once, read by person and time, and by day: a **textbook wide-column case**, with one table keyed *person, then time* and another *day, then time*.

## Check the size first
at: But check the size first.
At 6,000 questions a day, a year is about **2 million rows**: a relational table handles that. Wide-column earns its keep in the **hundreds of millions**, or faster writes than one database takes.

## Nested permissions
at: Permissions are often nested
"May Ana see this?" follows member-of edges: a **traversal**. Most teams **flatten** groups ahead of time into a simple lookup. A graph database is worth discussing when nesting is deep and changes often.

## Knowledge graph
at: Some knowledge pipelines also build a
A **knowledge graph** links documents, products and owning teams, and can improve retrieval. It's an **advanced extension**, not a starting point.

## Questions for the team
at: How deeply nested are our permission groups
How many log rows and events per day, kept how long? How deeply nested are permission groups, and how often do they change? Do we already run a store we could reuse?
