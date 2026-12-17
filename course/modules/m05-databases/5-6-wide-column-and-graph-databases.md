# Lesson 5.6 · Wide-column and graph databases

**Covers:** what a wide-column store is and the kind of data it suits (huge streams of events read by key and time), why you design its tables from the questions you will ask, what a graph database is and the kind of question it answers well (following relationships several steps), and where each might appear in a knowledge pipeline. **Does not cover:** key-value and document stores (Lesson 5.5), splitting data over machines in general (Lesson 5.3), vector databases (Lesson 5.7) or search indexes (Lesson 5.8).

## 1 · The idea

Lesson 5.5 showed two kinds of NoSQL store: key-value (look up one thing by its name) and document (look up one whole record, with its nested parts). This lesson covers the other two families from the classic list. They are less common, and each fits a narrow kind of problem very well.

### Wide-column stores: a giant sorted notebook

Picture a notebook with millions of pages, kept in strict alphabetical order by the title written at the top of each page. Each page can hold a different number of lines. To find something you go straight to the right title, then read down. And because the pages are sorted, "every page from *alice/2026-12-01* to *alice/2026-12-07*" is one quick read: the pages sit next to each other.

That is a **wide-column store**. Each row has a **row key** (the page title). The row can hold many columns, and different rows can have different columns, which is where the name comes from. Rows are kept **sorted by key** and spread over many machines in key ranges, so the store can grow by adding machines (Lesson 5.3 explains splitting data this way).

What it is good at:

- **Writing a lot, fast.** Millions of small writes an hour: events, measurements, log lines. Writes are usually appended rather than rewritten in place, which keeps them cheap.
- **Reading a range by key.** "All events for this person, newest first, this week" is one sorted read, if the row key starts with the person and then the time.
- **Growing big.** Terabytes over many machines, with copies on several of them (Lesson 5.2).

What it gives up:

- **No joins and few ways to ask.** You can ask by row key, or by a range of row keys. Asking by anything else ("all events with a thumbs down, any person") means reading everything, or keeping a second table sorted the other way.
- **Usually weaker consistency.** Many wide-column stores let you choose, per read or write, how many copies must agree. Fewer copies is faster but may return slightly old data (Lesson 3.3).

The big habit change is this: **in a relational database you design tables from the data, then write any query you like. In a wide-column store you design tables from the queries.** You list the questions you will ask, and choose a row key for each so that every question becomes one sorted read. Two different questions often mean two tables holding the same data, sorted differently. That is deliberate duplication, the same idea as denormalization in Lesson 5.4.

### Graph databases: things and the links between them

Now picture a wall map with pins and strings: people, teams and documents as pins, and "is a member of", "is shared with" and "links to" as strings between them. Some questions are about the strings, not the pins: "follow the strings from this person, and tell me every document you can reach."

A **graph database** stores exactly that. **Nodes** are the things (a person, a group, a document). **Edges** are the named links between them (member of, shared with, links to). Both can carry details, such as the date a link was made. Its strength is **traversal**: following edges from node to node, several steps deep, quickly, without knowing in advance how many steps there are.

A relational database can answer the same questions, by joining a table to itself once per step. For one or two steps that is fine. For "any number of steps" it gets slow and the queries get hard to read. A graph database is built for it.

What it gives up: fewer people know how to run one and query it; spreading one large graph over many machines is hard, because the links cross between machines; and it is a poor fit for the plain "give me record 42" or "count orders per month" work that relational databases do well.

## 2 · Why it matters

- **They solve real problems, but narrow ones.** Wide-column stores shine for huge event streams; graph databases shine for deep relationship questions. For most other data, a relational or document store is simpler.
- **Picking one has a cost that lasts.** Every extra kind of store is something the team must learn, run, back up, monitor and secure. Add one when a clear access pattern needs it, not because it sounds modern.
- **Designing from queries is a useful habit anyway.** Even if you never run a wide-column store, writing down "which questions will we ask of this data?" before choosing a store is the core of Lesson 5.9.

## 3 · In our pipeline

**Wide-column: the question and answer log.** Every question, the answer, the chunks used and any thumbs up or down are written once and rarely changed. The team will read them by person and time ("what did Ana ask last week?") and by day ("all thumbs-down answers yesterday"). At large scale that is a textbook wide-column case: one table keyed by *person, then time*, a second keyed by *day, then time*.

But check the size first. With the estimation sheet's example of 6,000 questions a day, a year is about 2 million rows. A relational table with the right index handles that comfortably. A wide-column store starts to earn its keep in the hundreds of millions of rows, or when writes arrive faster than one database can take them. Monitoring events (Module 9) and processing events from the document path grow faster than questions, so they may get there sooner.

**Graph: who may see what.** Permissions are often nested: Ana is in the *Support* team, *Support* is part of *Customer Operations*, and a document is shared with *Customer Operations*. "May Ana see this document?" means following member-of edges up until you reach a group the document is shared with. That is a traversal. Most teams still keep permissions in a relational database and **flatten** them ahead of time: when groups change, they work out the full list of groups each person belongs to and store it, so a question-time check is a simple lookup. A graph database becomes worth discussing when the nesting is deep, changes often, and many questions depend on it.

**Graph: links between documents.** Some knowledge pipelines also build a **knowledge graph**: which documents link to which, which product a page is about, which team owns it. It can improve retrieval ("also include the pages this one depends on"). It is an advanced extension, not a starting point.

Questions to bring to the team:

- How many question log rows and processing events do we expect per day, and for how long must we keep them?
- How deeply nested are our permission groups, and how often do they change?
- Do we already run any wide-column or graph store that we could reuse, or would it be new?

## 4 · Try it

About 10 minutes, on paper.

1. Write down three questions the team will ask of the question log:
   (a) every question one person asked in the last seven days, newest first;
   (b) every answer with a thumbs down yesterday;
   (c) every question that used a chunk from document D.
2. Design a row key for (a). Then check: does the same key answer (b) with one sorted read? Does it answer (c)?
3. For each question your key cannot answer, design a second table with its own key.
4. Draw three people, two teams, one department and four documents as pins and strings. Mark which documents each person can reach and count the hops.

**What you should see:** a key such as *person, then time* answers (a) in one read and cannot answer (b) or (c) without reading everything. (b) needs a table keyed by *day, then time*; (c) needs one keyed by *document, then time*. Three questions, up to three tables of the same data. In the drawing, a person reaches some documents in two hops and others in three: a graph database follows those hops natively; a relational database needs one join per hop, or a flattened table prepared ahead of time.

## 5 · Check yourself

1. In a wide-column store, why does the choice of row key matter so much? **Because rows are sorted and found by key, so a question is fast only if its answer is one range of keys; anything else means reading everything.**
2. What does "design tables from the queries" mean? **List the questions first, then choose a row key for each so it is one sorted read, even if that means storing the same data twice.**
3. What is a graph database best at? **Following links between things several steps deep, such as nested group membership.**
4. Why do many teams keep permissions in a relational database even though they are nested? **They flatten the nesting ahead of time into a simple list per person, so the check at question time is a lookup, and they avoid running another kind of store.**
5. Why might our question log not need a wide-column store yet? **At the example size, about 2 million rows a year, a relational table with the right index is enough; wide-column earns its place at far larger volumes.**

## 6 · Design note

In section 6 of your design document, write two short paragraphs. First: the expected rows per day of the question log and of processing events, how long each must be kept, and whether a relational table is enough or a wide-column store is justified. Second: how permissions are nested in our sources, and whether we check them by following links at question time or flatten them ahead of time.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Wide Column Store" and "Graph Databases" nodes under Databases.
- Donne Martin, *The System Design Primer*: "NoSQL", sections on wide column stores and graph databases.
- Microsoft Azure Architecture Center: "Understand data store models" (column-family and graph data stores), and the "Index Table" pattern for keeping a second copy sorted another way.
- Chang et al., "Bigtable: A Distributed Storage System for Structured Data" (2006), the paper that described the wide-column model.

All text and examples in this lesson are original. Row counts are examples.

</details>

<details>

<summary>Video script</summary>

Picture a notebook with millions of pages. The pages are kept in strict alphabetical order, by the title at the top of each one. And each page can hold a different number of lines.

To find something, you go straight to the right title, and read down. And because the pages are sorted, asking for every page from "Alice, first of December" to "Alice, seventh of December" is one quick read. Those pages sit right next to each other.

That notebook is a wide-column store.

[ pause ]

Each row has a row key, which is the page title. A row can hold many columns, and different rows can hold different columns. That's where the name comes from. The rows are kept sorted by key, and spread over many machines in ranges of keys. So the store can grow just by adding machines.

What is it good at? Three things. Writing a lot, very fast. Millions of small events an hour. Reading a range of rows by key, like all events for one person this week. And growing really big, over many machines, with copies.

What does it give up? Mostly, flexibility. You can ask by row key, or by a range of row keys. Ask by anything else, like "every thumbs down, from anyone", and the store has to read everything. Many of these stores also let you trade freshness for speed, by choosing how many copies must agree on each read.

[ pause ]

Here's the habit change. In a relational database, you design tables from the data, and then you can ask almost any question. In a wide-column store, you design tables from the questions.

You write down the questions first. Then, for each one, you choose a row key that makes the answer one sorted read. And if two questions need two different sort orders, you keep two tables with the same data. That duplication is on purpose. It's the same idea as denormalization from lesson five point four.

[ pause ]

Now a different picture. A wall map with pins and strings. People, teams and documents are the pins. "Is a member of", "is shared with", "links to", those are the strings.

Some questions are about the strings, not the pins. Start at this person, follow the strings, and tell me every document you can reach.

That's a graph database. The things are called nodes. The links between them are called edges. And its strength is following edges, several steps deep, quickly, without knowing ahead of time how many steps there will be.

Could a relational database do the same? Yes. It joins a table to itself once for every step. For one or two steps, that's fine. For "as many steps as it takes", it gets slow, and the queries get hard to read.

What does a graph database give up? Fewer people know how to run it. Spreading one big graph over many machines is hard, because the links cross between machines. And it's clumsy at plain everyday work, like fetching one record, or counting things per month.

[ pause ]

So where could these show up in our pipeline?

The question and answer log looks like a wide-column case. Every question, answer and rating is written once, and read by person and time, or by day. At large scale, that's textbook. But check the size first. With the example from the estimation sheet, six thousand questions a day, a whole year is about two million rows. A normal relational table handles that easily. A wide-column store earns its place at hundreds of millions of rows.

And the graph case? Permissions. Ana is in the support team. Support is part of customer operations. A document is shared with customer operations. So may Ana see it? You follow the member-of links upward until you hit a group the document is shared with. That's a traversal.

Most teams don't buy a graph database for this, though. They flatten the groups ahead of time. Whenever groups change, they work out every group each person belongs to and store that list. Then the check at question time is just a lookup.

And that's the lesson in one line. These two stores solve real problems, but narrow ones. Every extra store is something the team must learn, run, back up and secure. Add one when a clear question needs it.

For your design document, estimate how many log rows we'll write per day and how long we keep them. Then describe how our permission groups nest, and whether we follow the links at question time or flatten them ahead of time.

Next, the store that's newest to most teams, and central to ours: the vector database.

</details>
