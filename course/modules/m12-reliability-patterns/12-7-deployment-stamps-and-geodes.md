# Lesson 12.7 · Deployment stamps and geodes

**Covers:** deployment stamps (several identical copies of the whole stack, each serving a group of tenants or a region, to limit blast radius and get past the limits of one deployment) and geodes (identical nodes in several regions, each able to serve anyone): the problem, the solution, when to use each, the honest costs, when not to, and how to spot them on a diagram. **Does not cover:** failover and active-active between two sites (Lesson [3.4](../m03-availability-and-consistency/3-4-failover.md)), copying data between sites (Lesson [3.5](../m03-availability-and-consistency/3-5-replication.md)), or isolating parts inside one deployment (the bulkhead, Lesson [12.3](12-3-bulkhead.md)).

## 1 · The idea

Picture a bakery that becomes popular. One option is to keep making the one bakery bigger: more ovens, more staff, a bigger shop. But a fire in that one kitchen closes everything, every customer waits in the same queue, and there is a limit to how big one building can get. The other option is a chain: open a second shop, then a third, each built from the same plan, each with its own ovens, each serving its own neighbourhood. A fire closes one shop. Growing means opening another.

**Deployment stamps.**

- *The problem:* one shared deployment of a system has limits that more money does not remove. Every store, service and cloud account has a ceiling: a largest index size, a most-connections number, a quota per account. Everything also shares one **blast radius**, the set of people a single failure can reach: one bad release, one overloaded store or one regional outage hits every user. And some data must stay in a particular region by law or contract, which one deployment in one place cannot honour for everyone.
- *The solution:* package the whole stack, every service and store it needs, as a unit called a **stamp** (also called a *scale unit* or *cell*). Deploy several identical stamps. Each serves a fixed group of tenants (teams, business units or customer organisations) or one region. A thin **global layer** in front looks up each request's tenant in a **stamp catalog** ("tenant 14 lives in stamp EU-1") and routes it there. To grow, add a stamp. To release safely, update one stamp first, watch it, then the next.
- *When to use it:* many tenants or regions; hard limits a single deployment will hit; data that must stay in a region; a promise that one tenant's problem will not reach the others.
- *When not to:* one team, one region, a few hundred people. Stamps are one of the most expensive patterns in this course, and the costs are easy to underrate:
  - **Every stamp pays the fixed cost.** Each has its own index, metadata store, queue and monitoring, even when half empty. Three stamps cost close to three times the base.
  - **Operations must be automated.** Building, updating and watching identical copies by hand does not work; every stamp must be built from the same scripts.
  - **Questions across stamps are hard.** "Search all tenants" or "total cost for everyone" now means asking every stamp and combining answers.
  - **Moving a tenant is a migration.** When one stamp fills up, moving a big tenant means copying its data and switching the catalog without losing changes.
  - **The global layer is new and shared.** The router and the catalog must be very reliable, because every request passes through them.
- *How to recognise it on a diagram:* two or more identical groups of boxes, each labelled with a region or tenant group, a router above them with a "catalog" or "tenant → stamp" lookup, and no arrows between the groups.

![Deployment stamps: a global router with a stamp catalog sends each tenant to one of several identical full-stack copies](../../.gitbook/assets/diagrams/m12-deployment-stamps.png)

*Each stamp is a complete copy of the pipeline serving its own tenants. A failure inside stamp US-1 reaches only its tenants. Shared parts are kept small. Names are examples.*

**Geodes.**

- *The problem:* people all over the world use the system. Far from the one site, every answer is slow, and if that site's region fails, everyone is down until failover finishes (Lesson [3.4](../m03-availability-and-consistency/3-4-failover.md)).
- *The solution:* deploy identical nodes, called **geodes**, in several regions, and let *any* geode serve *any* request. A global load balancer sends each person to the nearest healthy geode. If a region fails, its traffic simply goes to the next nearest. Every geode needs the data, so the data is copied between all regions (multi-primary replication, Lesson [3.5](../m03-availability-and-consistency/3-5-replication.md)).
- *Stamps versus geodes:* stamps **split** the users, so each tenant lives in exactly one stamp. Geodes **share** the users, so any node can serve anyone. The two can be combined: a stamp per region, each region's read path built as a geode.
- *When to use it:* users spread across continents; a requirement to survive a whole region failing with no switch-over; work that is mostly reading.
- *When not to:* data that must stay in one region (geodes copy it everywhere); changes that must be seen at once everywhere (copying takes time, Lesson [3.3](../m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md)); frequent writes to the same records from different regions, which conflict. Costs: every region runs everything all the time, and copying data between regions costs money and adds delay before changes appear.
- *How to recognise it on a diagram:* a global load balancer labelled "nearest healthy", identical region boxes below it, and two-way replication arrows between every region's data stores.

## 2 · Why it matters

- **Blast radius is a design choice.** "What is the most people one failure can reach?" has an answer on every diagram. Stamps make that answer "one stamp's tenants".
- **Some limits cannot be bought away.** When an index or an account quota hits its ceiling, a second copy may be the only way forward.
- **Releases become experiments.** Updating one stamp first turns every release into a small, watched test.
- **The costs are permanent.** Running three of everything is not a phase; it is the new baseline for the life of the system. So the reasons must be strong and written down.

## 3 · In our pipeline

**The honest default: one deployment.** A pipeline used by one company in one region, run by one small team, should not be stamped. A bulkhead (Lesson [12.3](12-3-bulkhead.md)) that keeps the document path from starving the question path, plus a warm standby (Lesson 3.4), gives most of the protection at a fraction of the cost.

**When stamps might pay (example).** Suppose the pipeline grows to serve several business units, and one of them must keep its documents inside the EU. Then two stamps make sense: **EU-1** and **US-1**, each with its own question service, workers, job queue, vector and keyword indexes, and metadata store. Shared, and kept small: the global router with the stamp catalog, the release scripts, and the model provider (an outside service, which is a shared dependency both stamps must plan around). A third stamp, **test-0**, holds only the pipeline team's own test tenant; every release goes there first, then to EU-1, then to US-1. If a bad release breaks US-1's indexing, EU-1's people never notice.

Check the catch: the global search feature, "search all business units", now needs to ask both stamps and merge results, while respecting that EU documents may only be shown in ways the EU rules allow. That alone may be a reason to say no.

**A partial geode (example).** If people in Asia find answers slow, the read path is the candidate: a copy of the question service and read copies of both indexes in an Asian region, kept up to date from the main site. Ingestion stays in one place, because it writes. That is a geode for reading only, and much cheaper than a full one.

Questions to bring to the team:

- What is the largest group of people one failure can reach today?
- Do any tenants have rules about where their data may live?
- Which limits (index size, account quotas, model allowances) will we reach first, and when?

## 4 · Try it

For each situation, choose: **one deployment**, **stamps**, **geodes**, or **something smaller** (say which). Ten minutes.

1. 400 people in one office use the pipeline; the team wants "more reliability".
2. The pipeline is sold to 60 customer organisations; one large customer's import slowed search for all the others last month.
3. Staff on three continents complain that answers start slowly; documents change a few times a day.
4. One business unit must keep its data in the EU; everyone else is in the US.

**What you should see:** (1) Something smaller: health checks, a standby and a bulkhead; stamps would multiply cost for no new protection. (2) Stamps by customer group (or at least a bulkhead per large customer); the problem is blast radius between tenants. (3) Geodes for the read path, or read copies of the indexes near each group; changes are rare, so copying delay is acceptable. (4) Stamps by region, because geodes would copy EU data everywhere. If you picked geodes for (4), check where the data ends up.

## 5 · Check yourself

1. What is a deployment stamp? **A complete, identical copy of the whole stack that serves a fixed group of tenants or a region; several stamps run side by side.**
2. What does the stamp catalog do? **It records which tenant lives in which stamp, so the global router can send each request to the right one.**
3. How do stamps and geodes differ? **Stamps split the users, each tenant living in one stamp; geodes share the users, so any node in any region can serve anyone.**
4. Name three costs of stamps. **The fixed cost paid per stamp, automation needed to run identical copies, hard cross-stamp questions, migrations to move tenants, and a shared global layer that must be very reliable.**
5. Why are geodes a poor fit when data must stay in one region? **Every geode needs the data, so it is copied to every region.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), write the pipeline's blast radius today: the largest group of people one failure can reach, and the failure that would do it. Then record a decision on stamps and geodes, even if the decision is "not now", with the signal that would make you revisit it (a data-location rule, a limit within reach, users on another continent).

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Deployment Stamps pattern" and "Geode pattern".
- Microsoft Azure Well-Architected Framework: guidance on scale units and limiting blast radius.

All text and examples in this lesson are original. Stamp names, numbers and regions are examples.

</details>

<details>

<summary>Video script</summary>

Picture a bakery that gets popular. One option is to make the one bakery bigger. More ovens, more staff, a bigger shop. But a fire in that kitchen closes everything. Every customer waits in the same line. And one building can only get so big.

The other option is a chain. Open a second shop. Then a third. Each built from the same plan, with its own ovens, serving its own neighbourhood. A fire closes one shop. And growing means opening another.

That chain is the first pattern in this lesson.

[ pause ]

It's called deployment stamps. Here's the problem. One shared deployment has limits that money doesn't remove. Every store, every account, has a ceiling. And everything shares one blast radius. That's the set of people a single failure can reach. One bad release, one overloaded store, one regional outage, and everyone's hit. On top of that, some data has to stay in a particular region.

The solution is to package the whole stack, every service and store, as one unit. A stamp. Then deploy several identical stamps. Each serves its own group of tenants, or its own region. A thin layer in front looks up which stamp each tenant lives in, using a stamp catalog, and sends the request there.

To grow, add a stamp. To release safely, update one stamp, watch it, then the next.

[ pause ]

Now, honestly, this is one of the most expensive patterns in the course. Every stamp pays the fixed cost. Three stamps cost close to three times as much, even when they're half empty. You must automate everything, because nobody can keep identical copies identical by hand. Questions across stamps get hard. Search all tenants now means ask every stamp and combine. Moving a tenant between stamps is a migration. And the router and catalog in front are new shared parts that must never fail.

So when not to? One team, one region, a few hundred people. Don't.

[ pause ]

The second pattern is geodes. The problem: people all over the world. Far from your one site, every answer is slow. And if that region fails, everyone waits for failover.

So you deploy identical nodes in several regions, and any node can serve any request. A global load balancer sends each person to the nearest healthy one. If a region fails, its traffic just goes to the next nearest. No switch-over moment.

But every geode needs the data. So the data is copied to every region.

Here's the difference in one line. Stamps split the users. Each tenant lives in one stamp. Geodes share the users. Any node can serve anyone.

Geodes fit work that's mostly reading. They fit badly when data must stay in one region, because it's copied everywhere. Or when a change must be seen everywhere at once. Copying takes time.

[ pause ]

So what about our pipeline? The honest default is one deployment. One company, one region, one small team. A bulkhead between the document path and the question path, plus a warm standby, gives most of the protection for a fraction of the cost.

But suppose the pipeline grows to serve several business units, and one must keep its documents in the EU. Then two stamps start to make sense. EU one and US one, each a full copy. Plus a small test stamp, where every release goes first. A bad release breaks indexing in the US? Nobody in the EU notices.

Check the catch, though. A feature that searches all business units now has to ask both stamps, and respect the EU rules while it does. That alone might be a reason to say no.

And if people in Asia find answers slow? Put a copy of the question service and read copies of the indexes there. Keep ingestion in one place, because it writes. A geode for reading only. Much cheaper.

[ pause ]

How do you spot them on a diagram? Stamps look like two or more identical groups of boxes, each labelled with a region or a tenant group, with a router and a catalog above them, and no arrows between the groups. Geodes look like identical region boxes under a global load balancer marked nearest healthy, with two-way copying arrows between all their data stores.

[ pause ]

For your design document, write today's blast radius. The largest group one failure can reach, and the failure that would do it. Then record a decision on stamps, even if it's not now, and what would make you look again.

That's the last pattern in this module. Next, the capsule. How to use an AI assistant to review a design for reliability, and how to catch it when it adds too much.

</details>
