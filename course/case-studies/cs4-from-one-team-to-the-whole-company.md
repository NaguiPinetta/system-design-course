# Case study 4 · From one team to the whole company

**Best after:** Module 12 (Reliability patterns).

**Uses:** [Lesson 2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md) (estimates), [Lesson 3.6](../modules/m03-availability-and-consistency/3-6-availability-in-numbers.md) (availability), [Lesson 4.5](../modules/m04-handling-traffic/4-5-horizontal-scaling.md) (scaling up and out), [Lesson 5.2](../modules/m05-databases/5-2-database-replication.md) (replicas), [Lesson 5.3](../modules/m05-databases/5-3-sharding-and-federation.md) (sharding), [Lesson 5.7](../modules/m05-databases/5-7-vector-databases.md) (vector search and permission filters), [Lesson 6.2](../modules/m06-caching/6-2-cache-aside.md) (caching), [Lesson 7.3](../modules/m07-asynchronism/7-3-back-pressure.md) (back pressure), [Lesson 8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md) (noisy neighbor), [Lesson 9.4](../modules/m09-monitoring/9-4-usage-monitoring.md) (usage and cost), [Lesson 10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md) (priority), [Lesson 11.3](../modules/m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md) (gateway), [Lesson 12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md) (bulkhead), [Lesson 12.4](../modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting.md) (quotas), [Lesson 12.7](../modules/m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md) (stamps).

## 1 · The situation

The knowledge pipeline started with one team. In this example, 200 people ask about 600 questions a day over 40,000 documents from four sources. It runs in one region, one copy of each part, and it works.

Now the whole company wants it: say 15,000 people in 17 departments across three regions (Europe, the Americas and Asia-Pacific), and about 30 million documents. Four internal tools want to call it too, about 40,000 questions a day together; the biggest, a support-desk assistant, sends 25,000. Legal and HR keep strict walls: nobody outside may see their documents, not even as a search result. And the legal team says the European departments' documents must stay in Europe (an example rule; yours will differ).

The first instinct is to "make everything distributed". The better question: **what breaks first, what is the cheapest fix, and what should we not build yet?**

## 2 · Try it first

Stop and try it before reading on: 30 to 45 minutes, on paper.

1. **Requirements.** Which of today's requirements change at company scale? Which new ones appear?
2. **Estimates.** Use the [estimation sheet](../kit/estimation-sheet.md) for both sizes: chunks, vector storage, questions a second at the busy hour, tokens a minute, cost a month.
3. **A first diagram.** Draw today's design; circle every part that exists only once.
4. **Order of breaks.** List the parts in the order you expect them to fail, each with the number that makes it fail.
5. **The two hardest problems.** Name them and say what you would *not* do yet.

## 3 · Requirements

**Functional:** as for one team (cited answers, only what a person may read, automatic changes and deletions, one API), plus: every request carries a **tenant**, the department or tool it belongs to, and each department owner sees their own usage and cost.

**Non-functional** (example proposals):

| Label | Requirement |
|---|---|
| N-1 | p95 whole answer under 8 s, in every region |
| N-2 | 99.5% of questions answered without error per 30 days; one failure reaches at most one stamp's people |
| N-3 | A changed document searchable within 30 minutes for 95 out of 100 changes, once the first load is done |
| N-4 | Removed access takes effect within 1 minute; a walled department's chunks never appear for outsiders |
| N-5 | European departments' documents and indexes stay in Europe |
| N-6 | Busy hour about 5 questions a second, with room for twice that |
| N-7 | Model and embedding spend under $45,000 a month, reported per department |

**Out of scope for now:** one search across both regions' documents; hosting our own model; a separate deployment per department.

## 4 · Estimates

All inputs are examples, using the [estimation sheet](../kit/estimation-sheet.md): about 8 chunks of 400 tokens per document, 1,024 numbers per vector, 4 bytes each, 2,600 tokens per question, $5 per million tokens.

| Step | One team | Whole company |
|---|---|---|
| Chunks | 40,000 × 8 = 320,000 | 30 million × 8 = 240 million |
| Vector storage (4 KB each) | about 1.3 GB | about 980 GB |
| Text (1,600 bytes each) | about 0.5 GB | about 380 GB |
| Total × 2 for indexes and metadata | about 3.6 GB | about 2.7 TB |
| Questions a day | 200 × 3 = 600 | 15,000 × 4 (guess) + 40,000 from tools = 100,000 |
| Busy-hour rate | 0.006 × 10 = 0.06 a second | 1 × 5 = 5 a second (guess: three regions spread the peak) |
| Answers in progress (6 s each) | under 1 | 30 |
| Tokens a minute at the busy hour | 0.06 × 2,600 × 60 ≈ 9,400 | 5 × 2,600 × 60 = 780,000 |
| Model cost | 600 × 1.3 cents ≈ $8 a day | 100,000 × 1.3 cents = $1,300 a day, about $39,000 a month |

**Document path.** The first load must embed 30 million × 2,600 = 78 billion tokens. At an embedding allowance of 1 million tokens a minute (an example limit), that is 78,000 minutes: **about 54 days**. At an example price of $0.10 per million tokens it costs about $7,800 once. After that, if 1% of documents change a day, 300,000 documents mean 780 million tokens a day: 13 hours of that same allowance, every day.

**Most sensitive inputs:** the busy-hour factor and the support tool's bursts. If that tool alone bursts to ten times its average (25,000 ÷ 100,000 × 10 = 2.5 a second), it asks half the company's peak by itself.

## 5 · A first design

![Today's pipeline for one team: one question service, one metadata store, one index of 320,000 chunks, one job queue and four workers](../.gitbook/assets/diagrams/cs4-first-design.png)

*Today's design, for 200 people: every part exists once, in one region. Numbers are examples.*

This is a good design for one team. Everything fits one machine (3.6 GB), the model sees about 9,400 tokens a minute at the busy hour, and the bill is about $8 a day. Stamps, shards or a gateway would have added cost and nothing else. It is not wrong; it is sized for a different problem.

## 6 · Where it breaks

Walking the [traffic checklist](../kit/traffic-checklist.md) and [reliability checklist](../kit/reliability-checklist.md) with the company numbers, in the order things break:

1. **The first load.** Fifty-four days of embedding, and every new change waits behind the backlog, so freshness (N-3) fails on day one.
2. **The model allowance.** At an example account limit of 400,000 tokens a minute, the company's 780,000 at the busy hour does not fit, and the support tool's burst alone (2.5 × 2,600 × 60 = 390,000) nearly fills it. The noisy neighbor ([Lesson 8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md)) is now a tool.
3. **One question service.** Say one copy handles 10 answers at once (it mostly waits for the model). The company needs 30: the easiest fix.
4. **Index memory.** Vector search is fast because the vectors sit in memory ([Lesson 5.7](../modules/m05-databases/5-7-vector-databases.md)). Take a machine with 256 GB of memory, used to about 70%: about 180 GB. At 32 KB of vectors per document (8 × 4 KB), that is full at about 5.6 million documents, a fifth of the way there.
5. **Permission checks at query time.** A lawyer may read, say, 2% of all documents. If the index finds the nearest 50 chunks and then drops the ones she may not see, she keeps about one. Filtering after the search, harmless when everyone saw nearly everything, now gives empty answers. And in one shared index, one filter bug can show HR's documents to everyone.
6. **Blast radius.** One bad release, or one overloaded index, now reaches 15,000 people instead of 200.

What does **not** break matters as much:

- **The metadata store.** 30 million rows at about 2 KB each is about 60 GB. Writes: 300,000 changes a day ÷ 100,000 seconds is about 3 a second. One good machine handles that.
- **Distance.** Two round trips between continents add about 0.3 seconds to a 6-second answer. That alone does not justify a deployment per region.

## 7 · A better design

Stages, cheapest first, each started only when its number says so.

**Stage 0 · Measure.** Tag every request with its tenant, and add per-department rows to the usage dashboard ([Lesson 9.4](../modules/m09-monitoring/9-4-usage-monitoring.md)). Get providers' real limits in writing. Load-test one copy of the question service to replace the "10 at once" guess.

**Stage 1 · Scale the easy parts.** The question service holds no state, so scale it out ([Lesson 4.5](../modules/m04-handling-traffic/4-5-horizontal-scaling.md)): six copies behind the load balancer serve 60 answers at once, so 30 keeps them half busy. The metadata store scales *up*: a bigger machine, plus one replica for failover and for reports ([Lesson 5.2](../modules/m05-databases/5-2-database-replication.md)).

**Stage 2 · Cache what is safe ([Lesson 6.2](../modules/m06-caching/6-2-cache-aside.md)).** Cache each person's group list for up to 1 minute (N-4 allows exactly that), and question embeddings and search results with the permission scope in every key. Honestly: these save searches, not model tokens.

**Stage 3 · Fix the document path.** Negotiate a higher embedding allowance (5 million tokens a minute would bring the first load to about 11 days). Load department by department in the bulk lane, while changes, access changes and deletions use the fast lane ([Lesson 10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md)). Workers get a capped share of the allowance, and back pressure pauses the bulk load when the queue grows ([Lesson 7.3](../modules/m07-asynchronism/7-3-back-pressure.md)).

**Stage 4 · Shard the index by department.** The index splits into shards ([Lesson 5.3](../modules/m05-databases/5-3-sharding-and-federation.md)) whose boundaries follow the permission walls. Legal and HR get a shard of their own; a person's search only reaches the shards they may read, and the filter still runs during the search inside each shard. Engineering, the hot tenant with a third of all documents, is split again by a hash of the document id. With example sizes, Europe's 10 million documents (about 330 GB of vectors) take 3 shards and the other 20 million (about 655 GB) take 5: 110 to 130 GB each, under 180 GB. One replica each: 16 index machines.

**Stage 5 · A gateway with quotas, bulkheads and priority.** One front door ([Lesson 11.3](../modules/m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md)) signs callers in, gives each department and each tool its own quota ([Lesson 12.4](../modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting.md)), and tags every request for cost. People and tools get separate pools ([Lesson 12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md)), so a support-tool burst waits in its own line.

**Stage 6 · Two stamps, because of one rule.** The European data rule (N-5) and the blast radius (N-2) justify two stamps ([Lesson 12.7](../modules/m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md)): **EU-1** for European departments (about a third of people and documents) and **GLOBAL-1** for everyone else, each a full copy of the pipeline. The model allowance is raised to 1.2 million tokens a minute (example) and split 400,000 for EU-1 and 800,000 for GLOBAL-1, so the busy hour uses about 65% of each share.

**Stage 7 · Cost per department.** With every call tagged, the monthly report can say, for example, that the support tool costs about $9,750 of the $39,000. Owners who see their cost change behaviour faster than any quota makes them.

![Company-wide design: an API gateway with quotas routes each department to one of two stamps, each with pooled question service, department-sharded index, metadata store with replica, and a two-lane job queue](../.gitbook/assets/diagrams/cs4-better-design.png)

*The company-wide design: two stamps, a gateway with quotas per department, index shards that follow the permission walls, and one shared outside provider with a share reserved per stamp. Numbers are examples.*

**Not yet, on purpose:** geodes (they copy European data everywhere); sharding the metadata store (60 GB fits); a stamp per department (17 times the fixed cost); hosting our own model; one search across both stamps; event sourcing.

## 8 · Trade-offs and decisions

**D-01 · Shard the index by department, hash inside the biggest.** *Accepted.* Context: 980 GB of vectors do not fit one machine; walled departments need hard boundaries (N-4). Options: by document hash (even spread, but every search hits every shard, each holding every department's secrets); by department (walls match shards, sizes uneven); compress vectors to 1 byte per number (about 245 GB on two machines, some accuracy lost, no walls). Decision: by department, with hash sub-shards for engineering. Trade-off: uneven shards, and moving a department is a migration. Revisit when: a shard passes 150 GB.

**D-02 · Two stamps by region group, not one, not seventeen.** *Accepted.* Context: N-5 and N-2; distance alone adds only 0.3 s. Options: one deployment (breaks N-5); one stamp per department (17 times the fixed cost); geodes (copy EU data everywhere); two stamps. Decision: EU-1 and GLOBAL-1. Trade-off: about twice the fixed cost, and no single search across both. Revisit when: a third data rule appears, or a stamp nears a limit we cannot raise.

**D-03 · Quotas at the gateway and separate pools for people and tools.** *Accepted.* Context: one tool's burst can fill the model allowance (section 6). Options: one shared limit; quotas only; quotas plus pools. Decision: quotas plus pools (example: EU-1 has 12 slots for people, 4 for tools). Trade-off: unused slots at quiet times. Revisit when: tools pass 50% of busy-hour traffic.

**D-04 · Scale the metadata store up, with one replica; do not shard it.** *Accepted.* Context: 60 GB and about 3 writes a second. Options: shard; federate; a bigger machine plus a replica. Decision: the last. Trade-off: one primary per stamp for writes, protected by failover. Revisit when: writes pass about 500 a second or data passes half the machine.

**D-05 · First load in waves, bulk lane capped.** *Accepted.* Context: 54 days at the example allowance. Options: everything at once; department by department; wait for a higher allowance. Decision: waves, requesting the raise in parallel. Trade-off: late departments wait weeks. Revisit when: the allowance changes.

## 9 · What this case teaches

- **Measure before you scale;** two parts needed no scaling at all ([Lesson 2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md)).
- **Scale out what holds no state; scale up what does** ([Lesson 4.5](../modules/m04-handling-traffic/4-5-horizontal-scaling.md)).
- **The shard key is a design decision,** and here permissions choose it, not only size ([Lesson 5.3](../modules/m05-databases/5-3-sharding-and-federation.md)).
- **Filtering after the search fails** for people who see little ([Lesson 5.7](../modules/m05-databases/5-7-vector-databases.md)).
- **Outside allowances are hard limits;** queues, lanes and back pressure protect them ([Lesson 7.3](../modules/m07-asynchronism/7-3-back-pressure.md), [Lesson 10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md)).
- **Tenants need walls:** quotas at the door, pools inside ([Lesson 11.3](../modules/m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md), [Lesson 12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md), [Lesson 12.4](../modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting.md)).
- **Stamps need a reason money cannot remove,** such as a data rule ([Lesson 12.7](../modules/m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md)).

## 10 · Check yourself

1. Why is the metadata store not sharded? **At about 60 GB and 3 writes a second it fits one machine with room; a bigger machine and a replica are enough.**
2. What breaks first as the roll-out grows, and why? **The first load: 78 billion tokens at the example allowance take about 54 days, and changes wait behind them.**
3. Why shard the index by department rather than by document hash? **Shards then follow the permission walls: searches reach only allowed shards, and walled documents sit apart. Hashing spreads load evenly but puts every department in every shard.**
4. Why are the caches not enough for the model allowance? **They save searches, but each new question still sends about 2,600 tokens to the model.**
5. What justifies two stamps here, and what does not? **The European data rule and the blast radius do; distance does not, since it adds only about 0.3 s to a 6 s answer.**

<details>

<summary>Sources and further reading</summary>

- Donne Martin, *The System Design Primer*: the exercise "Design a system that scales to millions of users" (its staged reasoning, kept vendor-neutral here).
- roadmap.sh, System Design roadmap: "Performance vs Scalability", "Horizontal Scaling", "Sharding" and "Cloud Design Patterns".
- Microsoft Azure Architecture Center: "Deployment Stamps pattern", "Bulkhead pattern", "Throttling pattern", "Gateway Offloading pattern", "Sharding pattern", and guidance on multitenant solutions.

All text and examples are original. Every number is an example, not a fact about any real company or pipeline.

</details>

<details>

<summary>Video script</summary>

Here is a happy problem. The knowledge pipeline works. One team, two hundred people, forty thousand documents. And now the whole company wants it. Fifteen thousand people. Thirty million documents. Three regions. Departments with strict walls. And a few tools that ask more questions than whole departments.

The first instinct is to make everything distributed. Shards, stamps, regions, the lot. This case is about a better question. What breaks first? What's the cheapest fix? And what should we not build yet?

[ pause ]

Start with numbers, as always. Today, about three hundred twenty thousand chunks. Under four gigabytes. Six hundred questions a day. That fits on one machine with room to spare.

At company size, two hundred forty million chunks. Nearly a terabyte of vectors alone. A hundred thousand questions a day, including the tools. About five a second at the busy hour. Seven hundred eighty thousand tokens a minute to the model. And roughly thirty-nine thousand dollars a month.

Now walk the design and ask, at each part, when does this break?

[ pause ]

The first surprise is the document path. Before anyone sees an answer, thirty million documents must be embedded. At our example allowance, that takes about fifty-four days. And while that backlog drains, every fresh change waits behind it.

Second, the model allowance. The busy hour needs nearly twice our example limit. And the support tool, bursting on its own, could fill most of it. That's the noisy neighbor again. Only this time, it's a tool.

Third, the question service. One copy handles about ten answers at once. We need thirty. That's the easiest fix in the whole case. It holds no state, so we add copies.

Fourth, the index. Vector search is fast because vectors live in memory. One big machine fills up at around five and a half million documents. A fifth of the way there.

Fifth, and this one is sneaky, permissions. A lawyer can read maybe two percent of everything. If the index finds the nearest fifty chunks, and only then drops what she can't see, she's left with about one. It worked fine for one team, because everyone saw almost everything.

[ pause ]

Now the honest part. Some things don't break. The metadata store is about sixty gigabytes, with a few writes a second. One good machine, plus a replica. No sharding. And distance between continents adds about a third of a second to a six second answer. That's not a reason for regions on its own.

[ pause ]

So the fixes come in stages, cheapest first.

Measure. Tag every request with its department. Get the real limits in writing.

Scale the easy parts. More copies of the question service. A bigger machine for the metadata store.

Cache what's safe. Group lists, search results, with the permissions in every key. But be honest. Caches save searches, not model tokens.

Fix the document path. A higher allowance, a first load in waves, and a fast lane so changes and deletions never wait behind the bulk.

Then shard the index. And here's the key decision. Shard by department, not by a hash of the document. Why? Because then the shards follow the permission walls. Legal and HR get their own shard. A search only reaches shards you're allowed to read. The biggest department gets split again, by hash, inside its own wall.

Then put a gateway at the front door, with a quota per department and per tool. Inside, separate pools for people and tools. A burst from the support tool waits in its own line.

[ pause ]

And stamps? Only because of one rule. European documents must stay in Europe. So two stamps. One for Europe, one for everyone else. Not seventeen, one per department. That would multiply the fixed cost seventeen times. And not geodes, because geodes copy data everywhere.

Last, cost per department. When owners see their own bill, behaviour changes faster than with any quota.

[ pause ]

Notice the pattern. Every stage started from a number. Two parts we expected to scale didn't need it. And the most important decision, how to split the index, was driven by permissions, not size.

That's the method you've practised across the whole course. Requirements, estimates, a first design, where it breaks, a better design, and decisions you can defend.

Which brings us to Module thirteen, the capstone. There, you'll do all of this for our own pipeline. You'll pull the design document together, and then defend it in a design review. Bring your numbers.

</details>
