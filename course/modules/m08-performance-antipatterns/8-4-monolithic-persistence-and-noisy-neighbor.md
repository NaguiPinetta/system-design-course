# Lesson 8.4 · Monolithic persistence and noisy neighbor

**Covers:** monolithic persistence (one data store holding every kind of data, whatever its use) and the noisy neighbor (one user or workload taking so much of a shared resource that others suffer), for each the symptoms, why it happens, how to spot it in a design and how to fix it. **Does not cover:** choosing a store for each kind of data (Lesson 5.9 and the [data placement list](../../kit/data-placement.md)), splitting one database across machines (Lesson 5.3), or queues that smooth out bursts (Module 7).

## 1 · The idea

A family shares one bathroom. It works on weekends. On weekday mornings, five people need it between seven and eight, for very different things: one showers for twenty minutes, one needs thirty seconds to grab a toothbrush. The quick errand waits behind the long one. And if a teenager decides that 7:15 is the moment for a forty-minute bath, the whole household is late.

Two problems hide in that story. Everything happens in one room, whatever it is for. And within that room, one person can take so much that everyone else waits.

**Monolithic persistence.** **Persistence** means storing data so it survives restarts. **Monolithic** means "in one big piece". Monolithic persistence is putting every kind of data a system has into one store, usually one relational database, because it is there: business records, logs, files, queues of work, cached results, search data.

- *Symptoms:* one database is the bottleneck for everything; slow periods line up with one particular activity (a nightly job, a weekly import); the database is very large and growing fast in tables nobody queries; a change for one feature needs care because everything else lives there too; backups and restores take hours.
- *Why it happens:* starting with one database is sensible. It is simple, everyone knows it, and early on the load is small. Each new kind of data is added there because it is easier than introducing a new store. Nobody chooses monolithic persistence; it accumulates.
- *Why it hurts:* different kinds of data are used in very different ways (Module 5). Logs are written constantly and rarely read. Lookups are small and must be fast. Imports write millions of rows in bursts. Searches by meaning need a specialised index. One store tuned for one pattern serves the others badly, and they compete for the same processors, memory and disks.
- *How to fix it:* give each kind of data a store that fits how it is used, as the data placement list does (Lesson 5.9). Logs to a log store, files to file storage, work queues to a queue, search data to the index, cached results to a cache. Keep the relational database for the records that need its guarantees. Separate where the load patterns clash, not everywhere: every extra store must be run, backed up, secured and understood. The aim is fewer fights, not the most stores.

**Noisy neighbor.** Whenever several users, teams or workloads share something with a fixed capacity (a database, a machine, an outside allowance), one of them can take so much that the rest suffer. That one is the **noisy neighbor**, named after the flat-mate who plays music at 3 a.m. Each "tenant" (a team, a customer, or a kind of workload) behaves reasonably from its own point of view.

- *Symptoms:* performance for some users drops sharply at times that have nothing to do with their own activity; the drops line up with one tenant's busy times; the shared resource is at its limit while most tenants are quiet; errors such as "too many requests" (HTTP 429, Lesson 1.3) appear for callers who sent very little.
- *Why it happens:* sharing is cheaper than giving everyone their own, and it works well while tenants' busy times do not overlap. It turns bad when one tenant grows, runs a big batch job, or has a bug that loops.
- *Why it hurts:* the quiet tenants have done nothing wrong and cannot fix it themselves. It is also hard to diagnose: from their side, the system "just gets slow sometimes".
- *How to fix it:* measure use per tenant, so you can see who is using what (Module 9). Give each tenant or workload a **limit** (a quota or rate limit) and, where it matters, a **reserved share** that others cannot take. Separate tenants with very different patterns onto different resources. Schedule big batch work for quiet hours, and give it lower priority than people waiting for answers.

The two are related. Monolithic persistence turns every workload into a neighbor of every other workload in one store.

![A noisy neighbor: shared allowance versus separate limits](../../.gitbook/assets/diagrams/m08-noisy-neighbor.png)

*Top: a weekly import and the question path share one embedding allowance, and the import crowds out questions. Bottom: a limit per path, with questions served first. Numbers are examples.*

## 2 · Why it matters

- **They decide whether one part's growth hurts the others.** A design with clear separation lets each part grow on its own. A design with one shared store or allowance ties everyone's speed to the busiest member.
- **They explain "slow sometimes" problems.** When slowness comes and goes with no change on your side, look for a neighbor.
- **The fixes cost money and effort.** More stores and reserved capacity are not free. The design question is where the fight is real enough to pay for separation.
- **Our pipeline has a built-in pair of neighbors.** The document path does heavy, bursty work. The question path does light, steady work for people who are waiting. They share more than people expect.

## 3 · In our pipeline

- **Monolithic persistence.** A first version might keep everything in one relational database: documents and their text, chunks, embeddings, the job queue for ingestion, the question log, permissions and cached answers. It works for a pilot. Then the weekly import writes a million chunk rows, the job queue is polled by twenty workers every second, the question log grows every minute, and the permission lookup on every question has to compete with all of it. The data placement list (Module 5) already says where each piece fits better: embeddings and keyword search in the index, the job queue in a queue (Module 7), document files in file storage, cached answers in a cache (Module 6), and the metadata store for documents, chunks' records and permissions.
- **Noisy neighbor between paths.** Even with separate stores, the two paths share things: the index (ingestion writes while questions read), the embedding service's allowance (ingestion embeds chunks; questions embed each question), sometimes the model's allowance. A full re-index on Monday morning can take most of the embedding allowance just as people arrive at work, and questions start to fail with "too many requests". The fix: a limit per path, a reserved share for questions, big runs scheduled for quiet hours, and ingestion that slows down when it is told to (back pressure, Module 7).
- **Noisy neighbor between teams.** One team builds a tool that asks the pipeline questions in a loop, say 50 a second. Without a limit per caller (Lesson 4.3), that tool takes the allowance everyone else needs.

Questions to bring to the team:

- What lives in the main database today, and which of those things are written or read in bursts?
- Which allowances (embedding, model, index capacity) are shared between the document path and the question path?
- Is there a limit per caller or per team? Who would notice first if one tool started asking in a loop?

## 4 · Try it

Use these example numbers. Ten minutes.

> The embedding service allows 3,000 requests a minute, shared by both paths. Questions need one request each; at the busy hour, 6 questions a second. The weekly import sends chunks in batches of 100, one request per batch, and needs 200,000 chunks embedded. Left alone, the import sends requests as fast as it is allowed.

1. How many embedding requests a minute do questions need at the busy hour?
2. How many requests does the import need in total?
3. If the import starts at the busy hour and takes the whole allowance, what happens to questions?
4. Propose limits per path that keep questions safe. How long does the import take under your limit?

**What you should see:** (1) 6 × 60 = 360 requests a minute. (2) 200,000 ÷ 100 = 2,000 requests. (3) Questions compete with the import for every slot; many get "too many requests" or wait, and answers slow or fail until the import finishes. (4) For example: reserve 600 a minute for questions (360 plus headroom) and cap the import at 2,000 a minute: the import takes about one minute, longer if you cap it lower, and questions never notice. Or run the import at night with a higher cap. The import's speed barely matters; the questions' does. Batching (Lesson 8.2) is what made the import small enough to share at all.

## 5 · Check yourself

1. What is monolithic persistence? **Storing every kind of data a system has in one store, whatever its use, usually because it was the store already there.**
2. Why does it hurt as a system grows? **Different kinds of data are used in very different ways; one store serves most of them badly, and they all compete for the same capacity.**
3. Is the fix one store per kind of data? **No. Separate where the load patterns clash; every extra store has to be run, secured and understood.**
4. What is a noisy neighbor? **One user or workload that takes so much of a shared resource that others, who did nothing wrong, suffer.**
5. Name three fixes for a noisy neighbor. **Measure use per tenant, set limits and reserved shares, separate very different workloads, and schedule big batch work for quiet hours with lower priority.**

## 6 · Design note

In section 8 of your design document (risks and bottlenecks), list every resource the document path and the question path share (stores, allowances, machines). For each, write the limit, how much each path uses at its busiest, and the rule that protects the question path when the document path is at its busiest.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Performance antipatterns for cloud applications" (overview), "Monolithic Persistence antipattern" and "Noisy Neighbor antipattern".
- roadmap.sh, System Design roadmap: "Performance Antipatterns" section, "Monolithic Persistence" and "Noisy Neighbor" nodes.
- Microsoft Azure Architecture Center: "Rate Limiting pattern" and "Priority Queue pattern", for limits and priorities between workloads.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A family shares one bathroom. On weekends, it's fine. On weekday mornings, five people need it between seven and eight, for very different things. One showers for twenty minutes. One needs thirty seconds to grab a toothbrush. The quick errand waits behind the long one.

And if a teenager decides that quarter past seven is the moment for a forty-minute bath, the whole family is late.

Two problems hide in that story. Everything happens in one room, whatever it's for. And inside that room, one person can take so much that everyone else waits.

[ pause ]

The first problem is called monolithic persistence. Persistence means storing data so it survives restarts. Monolithic means in one big piece. So monolithic persistence is putting every kind of data a system has into one store, usually one database, just because it's there. Records, logs, files, queues of work, cached results, search data. All in one place.

You'll notice it when one database is the bottleneck for everything. When slow periods line up with one activity, like a weekly import. When the database is huge and growing fast in tables nobody reads. When backups take hours.

Nobody chooses this. It accumulates. Starting with one database is sensible. It's simple, and everyone knows it. Then each new kind of data goes there too, because it's easier than adding a new store.

The trouble is that different kinds of data are used in very different ways. Logs are written all the time and rarely read. Lookups are small and must be fast. Imports write millions of rows in a burst. Searching by meaning needs a special index. One store can't be good at all of that. And they all fight over the same processors and disks.

The fix is to give each kind of data a store that fits how it's used. That's what our data placement list from module five does. Logs to a log store. Files to file storage. Work to a queue. Search data to the index. Keep the database for the records that need its guarantees.

But separate where the patterns really clash. Not everywhere. Every extra store has to be run, backed up, secured, and understood. The aim is fewer fights, not the most stores.

[ pause ]

The second problem is the noisy neighbor. Whenever several users, teams, or workloads share something with a fixed capacity, one of them can take so much that the rest suffer. Like the flat-mate playing music at three in the morning.

From the outside, it looks like this. Some users get slow at times that have nothing to do with what they're doing. The slow times line up with someone else's busy times. And callers who sent hardly anything get "too many requests" errors.

It happens because sharing is cheaper than giving everyone their own. And sharing works well, until one tenant grows, or runs a big batch job, or has a bug that loops.

The quiet users did nothing wrong, and they can't fix it themselves. From their side, the system just gets slow sometimes.

The fixes: measure use per tenant, so you can see who's using what. Give each one a limit, and where it matters, a reserved share nobody else can take. Put very different workloads on different resources. And schedule big batch work for quiet hours, at lower priority than people waiting for answers.

[ pause ]

In our pipeline, these two come as a pair.

A first version might keep everything in one database. Documents, chunks, embeddings, the job queue, the question log, permissions, cached answers. Fine for a pilot. Then the weekly import writes a million rows. Twenty workers check the job queue every second. And the permission lookup on every single question has to compete with all of it.

And even with separate stores, the two paths share things. The embedding service's allowance, for instance. Here's an example. The allowance is three thousand requests a minute. Questions need about three hundred and sixty at the busy hour. A big import, left alone, grabs the lot. Start it on Monday morning, and questions fail just as people arrive at work.

The fix is small. Reserve six hundred a minute for questions. Cap the import. The import takes a little longer, and nobody asking a question ever notices. Or run it at night.

One more neighbor to watch. A team's tool that asks questions in a loop. Without a limit per caller, it takes everyone's allowance.

For your design document, list every resource the two paths share. The limit, what each path uses at its busiest, and the rule that protects people asking questions.

Next: the last two. Retrying until things break, and doing the same work over and over.

</details>
