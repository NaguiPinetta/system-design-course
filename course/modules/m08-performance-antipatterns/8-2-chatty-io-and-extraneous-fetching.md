# Lesson 8.2 · Chatty I/O and extraneous fetching

**Covers:** chatty I/O (many small calls where one would do) and extraneous fetching (asking for more data than you use), for each the symptoms, why it happens, how to spot it in a design and how to fix it, and the balance between the two. **Does not cover:** query tuning and database indexes (Lesson 5.4), caching what you fetch ([Module 6](../m06-caching/README.md)), or the cost of a single round trip, which Lessons 1.1 and 2.2 explain.

## 1 · The idea

You are cooking from a recipe with twenty ingredients. One way: read the first line, walk to the shop, buy flour, walk home; read the second line, walk to the shop, buy eggs, walk home. Twenty trips. The other way: write the whole list and go once. Each trip in the first plan was quick. The walking is what made the evening long.

Now picture the opposite mistake: you need one lemon, so you buy the whole fruit stall and carry it home "in case". One trip, but a heavy one, and most of it goes in the bin.

**I/O** (short for input and output) means any reading or writing outside the program's own memory: a call to a database, to another service, to a disk or to an outside provider. Each such call pays a fixed cost before any useful work happens: the round trip across the network, the setting up, the waiting in line on the other side. Lesson 1.1 showed that a round trip inside one data centre takes about half a millisecond, and across the world far longer.

**Chatty I/O** is the twenty trips to the shop: a task that makes many small calls, one after another, where one or a few larger calls would do.

- *Symptoms:* a step is slow even though each individual call is fast; logs show many tiny requests for each piece of user work; the number of calls grows with the size of the result (twenty chunks, twenty calls); the store on the other side reports a very high request rate for modest traffic.
- *Why it happens:* code is often written one item at a time because that is how people think about it ("for each chunk, get its text"). Tools that hide the database behind ordinary-looking objects make each small call invisible. And in testing, with a nearby database and one user, twenty fast calls still feel instant.
- *Why it hurts:* the fixed costs add up. If each call costs 5 milliseconds in waiting (an example), twenty calls in a row cost 100 milliseconds before anything useful happens. The other side also pays: twenty requests to accept, check and answer instead of one.
- *How to fix it:* **batch**: ask for all the items in one call ("give me the text of these twenty chunks"). Many stores and outside services have a batch form for exactly this. Where items are always used together, **store them together**, so one read gets everything. Where calls really must be separate and do not depend on each other, send them at the same time rather than one after another.

![Chatty and batched requests to the metadata store](../../.gitbook/assets/diagrams/m08-chatty-vs-batched.png)

*Chatty: twenty requests, each waiting for its reply. Batched: one request for all twenty. Times are examples.*

**Extraneous fetching** is the fruit stall: retrieving more data than the task uses.

- *Symptoms:* large responses for small results; high network traffic between a service and its store; memory spikes in the service; queries that read whole tables or whole documents; the store working hard even though few results are shown.
- *Why it happens:* "get everything, then pick in the code" is quick to write and seems flexible. Developers fetch every field because a later feature might need one. Without a limit, a search that returns ten results today returns ten thousand after a year of growth.
- *Why it hurts:* every unneeded byte is read from disk, sent over the network, held in memory and then thrown away. It also hides a slow growth: the step gets slower month by month as the data grows, with no change in the code.
- *How to fix it:* ask for what you use. Request only the fields you need. Filter and count where the data lives, not after fetching it all. Set limits on result sizes and fetch in pages. Ask "how many results does the next step actually use?" and fetch that many, plus a sensible margin.

**The balance.** The two fixes can pull against each other, and against the busy database of Lesson 8.1. Batching too much becomes extraneous fetching (one giant call for data you may not need). Filtering in the database is right; doing heavy processing there is not. The goal is a small number of calls, each asking for exactly what the next step needs.

## 2 · Why it matters

- **They are among the most common causes of a slow step.** Many "the service is slow" problems turn out to be one of these two.
- **They grow silently.** Chatty I/O grows with the number of items per request; extraneous fetching grows with the size of the data. Both pass every test and then degrade.
- **They spend shared capacity.** The extra calls and extra bytes load the store everyone uses, so one chatty step slows other steps too.
- **They are visible in a design if you ask the right question.** For every arrow: how many calls cross it per user action, and how much data comes back?

## 3 · In our pipeline

The question path is a chain of calls, so this is where both show up first.

- **Chatty I/O after retrieval.** The index returns, say, twenty chunk ids. Version one then asks the metadata store for each chunk's text, one at a time: twenty round trips. Then a permission check for each chunk: twenty more. Then the source title for each: twenty more. Sixty calls, before the model has received a word. The fix: one call for the twenty chunks' text, one permission check for the whole set, and the source titles stored with the chunk so they come back with it. Or keep the chunk's text and permission label in the index itself, so the search result already carries them.
- **Chatty I/O on the document path.** Sending chunks to the embedding service one per call. Most embedding services accept a batch of many chunks in one request. Batching cuts the number of calls dramatically and often helps you stay within the provider's request limits (Lesson 4.5).
- **Extraneous fetching in retrieval.** Asking the index for the top 200 chunks when the answer step uses the best 8. Some reranking steps do need more than 8 candidates; the point is to choose the number on purpose. Also: fetching each chunk's stored embedding (a long list of numbers) along with its text, when the answer step only needs the text.
- **Extraneous fetching of documents.** Loading a whole 80-page document to show a person a two-sentence passage and a link.

Questions to bring to the team:

- For one question, how many calls does the question service make, to which parts, and in what order?
- How many chunks does retrieval fetch, and how many does the answer step use?
- Do we use the embedding service's batch form during ingestion?

## 4 · Try it

Take this example question path and count. Ten minutes.

> The index returns 20 chunk ids. For each chunk, the question service fetches its text (1 call), checks the person may see it (1 call) and fetches the source's title (1 call). Then it sends the allowed chunks to the model. Assume each call to the metadata store waits about 5 milliseconds (example).

1. How many calls to the metadata store does one question make?
2. How long does the question spend waiting on those calls, if they run one after another?
3. Redesign the step with as few calls as you can. How many now, and how long?
4. At 6 questions a second (example busy hour), how many requests a second does the metadata store receive before and after?

**What you should see:** (1) 20 × 3 = 60 calls. (2) 60 × 5 ms = 300 ms, a third of a second, before the model starts. (3) For example: one call for all twenty texts with their source titles (stored together or joined in the store), and one batched permission check: 2 calls, about 10 ms. If the index carries text and permission labels, perhaps 1 call or none. (4) Before: 6 × 60 = 360 requests a second. After: 6 × 2 = 12. The store's load fell by about thirty times without any change to its size.

## 5 · Check yourself

1. What is chatty I/O? **Making many small calls, one after another, where one or a few larger calls would do the same job.**
2. Why does it hurt, even when each call is fast? **Every call pays a fixed cost in round trips and handling, and those costs add up; the other side also has to handle every call.**
3. Name two fixes for chatty I/O. **Batch the items into one call, store data that is used together in one place, or send independent calls at the same time.**
4. What is extraneous fetching, and why does it get worse over time? **Fetching more data than the task uses; it grows with the data, so a step slows month by month with no code change.**
5. How can fixing one of these create the other? **Batching too much fetches data you do not need; filtering in code instead of the store fetches too much; the aim is few calls, each asking for exactly what the next step uses.**

## 6 · Design note

In section 6 of your design document (deep dives), take the question path from your call map and write, for each arrow, the number of calls per question and the amount of data that comes back (number of items and what is in each). Mark any arrow where the number of calls grows with the number of chunks, and any step that fetches more than the next step uses.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Performance antipatterns for cloud applications" (overview), "Chatty I/O antipattern" and "Extraneous Fetching antipattern".
- roadmap.sh, System Design roadmap: "Performance Antipatterns" section, "Chatty I/O" and "Extraneous Fetching" nodes.
- Donne Martin, *The System Design Primer*: "Latency numbers every programmer should know", for the cost of a round trip.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

You're cooking from a recipe with twenty ingredients. One way to shop: read the first line, walk to the shop, buy flour, walk home. Read the second line, walk to the shop, buy eggs, walk home. Twenty trips.

Each trip was quick. It's the walking that made the evening long.

Now the opposite mistake. You need one lemon, so you buy the whole fruit stall and carry it home, just in case. One trip. But a heavy one, and most of it goes in the bin.

Those are the two antipatterns in this lesson.

[ pause ]

First, a word. I O, short for input and output, means any reading or writing outside the program's own memory. A call to a database. A call to another service. A call to an outside provider. And every call pays a fixed cost before any useful work happens. The round trip across the network. The setting up. The waiting in line on the other side.

Chatty I O is the twenty trips to the shop. A task that makes many small calls, one after another, where one bigger call would do.

How do you notice it? A step is slow even though each call is fast. The logs show lots of tiny requests for each thing a person does. And the number of calls grows with the size of the result. Twenty chunks, twenty calls.

Why does it happen? Because people think one item at a time. For each chunk, get its text. Some tools hide the database behind ordinary-looking code, so every little call is invisible. And in testing, with one user and a nearby database, twenty fast calls still feel instant.

But the fixed costs add up. Say each call waits five milliseconds. Twenty in a row is a hundred milliseconds before anything useful happens. And the store has to accept and answer twenty requests instead of one.

The fix is to batch. Give me the text of these twenty chunks, in one call. Most stores and services have a batch form for exactly this. If things are always used together, store them together. And if calls really must be separate, and don't depend on each other, send them at the same time.

[ pause ]

Extraneous fetching is the fruit stall. Fetching more data than the task uses.

It shows up as big responses for small results. Lots of network traffic between a service and its store. Memory spikes. Queries that read whole tables, or whole documents.

It happens because get everything, then pick, is quick to write. People fetch every field in case a later feature needs one. And without a limit, a search that returns ten results today returns ten thousand after a year of growth.

Every unneeded byte is read, sent, held in memory, and thrown away. And it hides a slow decline. The step gets slower month by month, with no change to the code.

The fix: ask for what you use. Only the fields you need. Filter and count where the data lives. Set limits and fetch in pages.

There's a balance, though. Batch too much and you're fetching things you don't need. Filter in the database, yes, but don't do heavy processing there. That was the busy database. The goal is a few calls, each asking for exactly what the next step needs.

[ pause ]

Now our pipeline. The index returns twenty chunk ids. Version one asks the metadata store for each chunk's text, one at a time. Twenty calls. Then checks permission for each chunk. Twenty more. Then the source title for each. Twenty more. Sixty calls, and the model hasn't seen a word yet.

At five milliseconds each, that's three hundred milliseconds of waiting. At six questions a second, the store gets three hundred and sixty requests a second.

Redesign it. One call for all twenty texts, with their source titles stored alongside. One permission check for the whole set. Two calls. About ten milliseconds. Twelve requests a second. The store's load falls about thirty times, and we didn't make it any bigger.

The document path has the same trap. Sending chunks to the embedding service one per call, when it accepts a batch.

And extraneous fetching? Asking the index for the top two hundred chunks when the answer uses eight. Or fetching each chunk's embedding, a long list of numbers, when we only need its text.

For your design document, take the question path from your call map. For each arrow, write how many calls cross it per question, and how much data comes back. Mark any arrow where the calls grow with the number of chunks.

Next: two antipatterns about waiting, and about setting things up again and again.

</details>
