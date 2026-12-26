# Lesson 11.1 · Strangler fig and anti-corruption layer

**Covers:** two patterns for living with an old system while a new one grows: the strangler fig (replace an old system one piece at a time behind a routing layer) and the anti-corruption layer (a translator that keeps an old system's odd model out of a new one), each with its problem, solution, uses, costs and diagram signs. **Does not cover:** what a reverse proxy is and how it routes by path (Lesson [4.3](../m04-handling-traffic/4-3-load-balancer-vs-reverse-proxy.md)), microservices versus a modular monolith (Lesson [4.6](../m04-handling-traffic/4-6-the-application-layer.md)), how hybrid search works (Lesson [5.8](../m05-databases/5-8-search-indexes.md)), or the gateway as a pattern (Lesson [11.3](11-3-gateway-routing-offloading-and-aggregation.md)).

## 1 · The idea

A town wants a new bridge, but the old one carries traffic every day. Nobody closes the river for a year. Engineers build the new bridge alongside, open one lane at a time, and move cars over lane by lane. When the last lane has moved and nothing has gone wrong for a while, the old bridge comes down.

Module 10 named patterns for passing work and data around. This module names patterns for **building and changing** systems. The same five questions apply: problem, solution, when to use, when not to, and how to recognise it.

**Strangler fig**

The name comes from a tree that grows around an older tree until it stands on its own and the host is gone.

- *The problem.* An old system works, people depend on it, and it must be replaced. Rewriting it all and switching over on one day is the classic big-bang release: months without visible progress, then one risky weekend where every difference shows up at once.
- *The solution.* Put a **routing layer** (often called a facade: a front that hides what is behind it) in front of the old system, at the address callers already use. Build the replacement piece by piece. Each time one piece is ready, change one routing rule so that piece's requests go to the new system. Callers notice nothing. Repeat until the old system receives nothing, then switch it off.
- *What makes it work.* Each step is small and **reversible**: if the new piece misbehaves, change the rule back. Each step can be checked with real traffic before the next one starts.
- *When to use it.* A large system that cannot stop, requests that split cleanly into routes, sources or callers, and a team that wants progress it can see and undo.
- *When not to.* A small system, where a rewrite is quicker than a careful migration; requests that cannot be split (one giant operation); or no routing point you can control. The costs: two systems to run, watch and pay for during the move; data both systems need must be kept in step; the routing layer is one more hop and must not become a single point of failure (Lesson [4.2](../m04-handling-traffic/4-2-load-balancers.md)). The biggest risk is **never finishing**: the last few routes are the hardest, and a half-moved system is worse than either end.
- *How to recognise it on a diagram.* One router with two destinations doing the same job, one marked "old" or "legacy".

**Anti-corruption layer**

- *The problem.* A new system must exchange data with an old one whose model is odd: cryptic field names, numeric codes that mean different things in different places, dates written in a local style. If the new code reads those fields directly, the odd model spreads into it, and every later change in the old system breaks the new one.
- *The solution.* Put a **translator** at the border. It is the only part that knows the old system's terms. It converts every record into the new system's own model, checks it, and refuses or flags what it cannot translate. The new system only ever sees clean records in its own words.
- *When to use it.* During a migration, when old and new must talk for months; when a source you do not control has a model you do not want; when two teams use the same word for different things.
- *When not to.* When the other system's model is already clear and close to yours, or when a one-off import script will do because the old system is about to disappear. The costs: another component to build, run and test; a small delay on every record; and a mapping that someone must keep current as the old system changes.
- *How to recognise it on a diagram.* A box between an old or outside system and the new one, named "adapter", "translator" or "mapping", with arrows labelled in two vocabularies.

The two often work together: the strangler fig moves the traffic, and an anti-corruption layer lets the new pieces read from the old system without catching its habits.

![Top: a routing layer sends wiki searches to the new hybrid retrieval while file and ticket searches still go to the old keyword search. Bottom: an anti-corruption layer translates a legacy document system's fields into our metadata model](../../.gitbook/assets/diagrams/m11-strangler-fig.png)

*Top: callers keep one address; the routing layer moves one route at a time. Bottom: the translator is the only part that speaks the old system's language. Field names are examples.*

## 2 · Why it matters

- **Replacing systems is where projects fail.** Small, reversible steps lower the risk more than any amount of testing before a big switch.
- **Progress becomes visible.** "Three of five sources now use hybrid retrieval" is a status people can check. "The rewrite is 70% done" is not.
- **Clean models last.** A metadata model polluted by one old system's codes stays polluted long after that system is gone.

## 3 · In our pipeline

**Moving from the old keyword search to hybrid retrieval.** Say the team has an old keyword search service that the chat app and a few tools call at `/search`. The new design uses hybrid retrieval: vector search plus keyword search, merged (Lessons [5.7](../m05-databases/5-7-vector-databases.md) and 5.8). A strangler fig plan, as an example:

1. Put a routing layer at `/search`. At first it sends everything to the old service. Nothing changes for callers.
2. Index the wiki in the new system. Send wiki searches to both, show people the old results, and compare the two quietly for a week (a **shadow** comparison). Check that permission filtering gives the same rights in both.
3. Switch wiki searches to the new route. Watch answer quality and response times (Lesson [9.2](../m09-monitoring/9-2-performance-monitoring.md)). If they drop, switch back with one rule.
4. Repeat for tickets, then files.
5. When the old service has had no traffic for, say, a month, switch it off and remove its routes. Put the date in the decision log.

**An anti-corruption layer for the legacy document system.** One source is an old document-management system. Its export has fields such as `DOC_TTL`, `OWNR_CD` (an owner code that must be looked up in another table), `STAT` (a number from 1 to 9) and dates like `08/12/26`, which could mean August or December. The translator turns each record into our metadata model: `title`, `owner` (a person id), `status` (draft, published or archived), `updated_at` (a full, unambiguous date) and the access groups. A status code it does not know is not guessed: the record is held aside and someone is told. Nothing after the translator, from chunking to the answer, ever sees `STAT 7`.

Questions to bring to the team:

- Which part of the pipeline would we most like to replace, and can its requests be split into routes?
- Which sources have fields or codes that already leak into our metadata or our search filters?

## 4 · Try it

Plan a strangler fig move from the old keyword search to hybrid retrieval. Example traffic: wiki 50% of searches, tickets 30%, files 15%, an old reporting tool 5% that nobody owns. Ten minutes.

1. In what order would you move the four, and why?
2. For the first move, what must be true before you switch, and what would make you switch back?
3. The reporting tool sends a strange query format. What are your options?
4. Write the one sentence that says when the old system is switched off.

**What you should see:** (1) Many start with a mid-sized, well-understood route (tickets or wiki) to learn on, and leave the unowned tool for last. Starting with the biggest route gives the most benefit but the most risk; either order works if the reason is written down. (2) Before: a shadow comparison shows equal or better results and the same permission filtering, and response times are within the agreed target. Back: worse answers, permission differences or slower responses, by a threshold agreed in advance. (3) Find an owner and change the tool; add a small translator for its format (an anti-corruption layer in the other direction); or retire it. Keeping the old system alive just for it is the "never finishing" trap. (4) For example: "The old search is switched off when it has had no traffic for 30 days and every route has an owner on the new system."

## 5 · Check yourself

1. What problem does the strangler fig solve? **Replacing a working system without a risky big-bang switch, by moving one piece of traffic at a time behind a routing layer.**
2. Why must each step be reversible? **So a misbehaving new piece can be undone with one routing change, and each step can be checked with real traffic before the next.**
3. What is the biggest risk of a strangler fig? **Never finishing: running two systems indefinitely because the last routes are hard.**
4. What does an anti-corruption layer protect? **The new system's own model, by being the only part that knows the old system's terms and translating everything at the border.**
5. What should the translator do with a code it does not recognise? **Hold the record aside and flag it for a person, not guess a meaning.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), pick one part of the pipeline you expect to replace within two years. Write the routes it could be split into, the order you would move them, the check before each switch, the signal that switches a route back, and the condition for switching the old part off.

<details>

<summary>Sources and further reading</summary>

- Martin Fowler, "StranglerFigApplication" (martinfowler.com), for the origin of the name and the approach.
- Microsoft Azure Architecture Center, cloud design patterns: "Strangler Fig pattern" and "Anti-corruption Layer pattern".
- Eric Evans, *Domain-Driven Design* (Addison-Wesley, 2003), where the anti-corruption layer was first described.
- Lessons 4.2, 4.3 and 5.8 of this course.

All text and examples in this lesson are original. Field names and numbers are examples.

</details>

<details>

<summary>Video script</summary>

A town needs a new bridge. But the old one carries traffic every single day. So nobody closes the river for a year. The engineers build the new bridge right next to the old one. They open one lane. Then another. Cars move over lane by lane. And when the last lane has moved, and nothing has gone wrong for a while, the old bridge comes down.

That's the first pattern of this lesson.

[ pause ]

Welcome to module eleven. Module ten named patterns for passing work and data around. This module names patterns for building and changing systems. How to replace old parts. Where to put the chores every part needs. How to arrange the front door. We ask the same five questions as before. The problem, the solution, when to use it, when not to, and how to spot it on a diagram.

[ pause ]

The first pattern is the strangler fig. The name comes from a tree that grows around an older tree, until it stands on its own and the old tree is gone.

The problem: an old system works, people depend on it, and it has to be replaced. The tempting plan is to rewrite everything and switch over in one weekend. That's months with nothing to show, then one risky night where every difference appears at once.

The solution: put a routing layer in front of the old system, at the address callers already use. Build the new system piece by piece. When one piece is ready, change one routing rule, so that piece's requests go to the new system. Callers notice nothing. Repeat, until the old system gets no traffic at all. Then switch it off.

What makes it work is that every step is small, and every step can be undone. If the new piece misbehaves, you change the rule back.

What does it cost? Two systems to run and pay for during the move. Data both of them need, kept in step. One more hop in the routing layer, which mustn't become a single point of failure. And the biggest risk of all: never finishing. The last few routes are always the hardest, and a half-moved system is worse than either end.

[ pause ]

In our pipeline, picture the old keyword search, called at slash search. The new design uses hybrid retrieval, vector plus keyword. So we put a routing layer at slash search, sending everything to the old service at first. Then we index the wiki in the new system, send wiki searches to both, show people the old results, and compare quietly for a week. If the new one is as good, with the same permission filtering, we switch the wiki route. Then tickets. Then files. And when the old search has had no traffic for, say, a month, it goes. With the date written in the decision log.

[ pause ]

The second pattern is the anti-corruption layer.

The problem: the new system has to read from an old one whose model is odd. Cryptic field names. Number codes. Dates that could mean August or December. If our code reads those fields directly, the oddness spreads into our system. And every change in the old system breaks ours.

The solution: a translator at the border. It's the only part that knows the old system's words. It turns every record into our own model, checks it, and sets aside what it can't translate.

Say our old document system exports a field called doc underscore T T L, an owner code that has to be looked up elsewhere, and a status that's a number from one to nine. The translator turns that into title, owner, status as draft, published or archived, and a proper date. And if it meets a status code it doesn't know, it doesn't guess. It holds the record and tells a person. Nothing after the translator ever sees status seven.

The cost: one more component to build, run and keep current as the old system changes. When the other system's model is already clean, or a one-off import will do, skip it.

On a diagram, look for a box between an old system and a new one, called adapter, translator or mapping, with arrows labelled in two different vocabularies.

[ pause ]

The two often work together. The strangler fig moves the traffic. The anti-corruption layer lets the new pieces read the old system without catching its habits.

For your design document, pick one part you expect to replace. Write its routes, the order you'd move them, the check before each switch, and the condition for switching the old part off.

Next: helpers that sit right next to each worker, and one that handles every call to the outside world.

</details>
