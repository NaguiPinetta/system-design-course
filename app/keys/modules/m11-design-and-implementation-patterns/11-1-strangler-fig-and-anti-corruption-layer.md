# Key points · 11.1 Strangler fig and anti-corruption layer

## What this lesson covers
at: two patterns for living with an old system while a new one grows
Two patterns for living with an old system while a new one grows: the **strangler fig** (replace it piece by piece behind a router) and the **anti-corruption layer** (a translator at the border).

## A new bridge, lane by lane
at: A town wants a new bridge
Build the new bridge alongside the old one. Move cars over **one lane at a time**. When the last lane has moved and nothing went wrong, the old bridge comes down.

## Patterns for changing systems
at: This module names patterns for **building and changing** systems.
Module 11 names patterns for **building and changing** systems. Each one gets the same five questions: problem, solution, when to use, when not to, how to recognise it.

## The big-bang problem
at: Rewriting it all and switching over on one day
An old system works and must be replaced. A **big-bang release** means months with no visible progress, then one risky weekend where every difference shows up at once.

## Route one piece at a time
at: Put a **routing layer** (often called a facade
Put a **routing layer** at the address callers already use. Each time a piece of the new system is ready, change one rule. Callers notice nothing. When the old system gets no traffic, switch it off.

## Small, reversible steps
at: Each step is small and **reversible**
Each step is small and **reversible**: if a new piece misbehaves, change the rule back. Use it for a large system that cannot stop, with requests that split cleanly into routes, sources or callers.

## Costs, and never finishing
at: A small system, where a rewrite is quicker
Skip it for a small system or requests that cannot be split. Costs: two systems to run, data kept in step, one more hop. The biggest risk is **never finishing**.

## Spot a strangler fig
at: One router with two destinations doing the same job
On a diagram, look for one router with **two destinations** doing the same job. One of them is marked "old" or "legacy".

## An old model leaks in
at: A new system must exchange data with an old one whose model is odd
The old system has cryptic field names, odd codes and local dates. If new code reads them directly, the **odd model spreads**, and every change in the old system breaks the new one.

## A translator at the border
at: Put a **translator** at the border
A **translator** is the only part that knows the old terms. It converts, checks, and refuses or flags what it cannot translate. Use it during long migrations or with sources you do not control.

## When a translator is overkill
at: When the other system's model is already clear and close to yours
Skip it when the other model is already clear, or a one-off import will do. Costs: another component, a small delay per record, and a **mapping** someone must keep current.

## The two work together
at: The two often work together
On a diagram: a box named "adapter", "translator" or "mapping". The **strangler fig moves the traffic**; the **anti-corruption layer** keeps the old system's habits out.

![Top: a routing layer sends wiki searches to the new hybrid retrieval while file and ticket searches still go to the old keyword search. Bottom: an anti-corruption layer translates a legacy document system's fields into our metadata model](../../.gitbook/assets/diagrams/m11-strangler-fig.png)

## Reading the diagram
at: callers keep one address; the routing layer moves one route at a time
Callers keep **one address**; the routing layer moves one route at a time. The translator is the only part that speaks the old system's language.

## Why it matters
at: Replacing systems is where projects fail.
- **Small, reversible steps** lower risk more than testing before a big switch.
- **Progress is visible**: "three of five sources" beats "70% done".
- **Clean models last** after the old system is gone.

## Moving to hybrid retrieval
at: Moving from the old keyword search to hybrid retrieval.
Put a router at `/search`. Index the wiki, run a **shadow** comparison for a week, then switch wiki searches. Repeat for tickets, then files. After a month with no traffic, switch the old service off.

## Translating the legacy document system
at: An anti-corruption layer for the legacy document system.
`DOC_TTL`, `OWNR_CD`, `STAT` and dates like `08/12/26` become `title`, `owner`, `status` and `updated_at`. An **unknown status code is not guessed**: the record is held aside and someone is told.

## Questions for the team
at: Which part of the pipeline would we most like to replace
Which part would we most like to replace, and can its requests be split into routes? Which sources' codes already **leak** into our metadata or filters?
