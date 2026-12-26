# Key points · 10.9 Designing with AI: naming the patterns

## What this capsule is
at: how to use an AI assistant to name the patterns already in a design
Use an assistant to **name the patterns already in a design**, and to suggest new ones **only where a real problem** calls for them.

## Names help, until they don't
at: Pattern names are useful.
A pattern name says in five words what takes a paragraph, costs included. But asked broadly, an assistant lists **most of the catalogue**. Names without a problem make a simple design **sound complicated**.

## What to give it
at: above all the diagram (as a list of parts and arrows)
- **The design document.**
- **Your real problems, with evidence**, or say there are none.
- **The pattern catalog.**
- **Two-part format:** present (where, cost) and suggested (problem, cost, simpler option).
- **No pattern without a problem.**

## A worked prompt
at: name the patterns already in this design, each with where it
Name present patterns and suggest **at most three** new ones, each tied to a problem. Design: a job queue, four embedding workers, files by path. Problems: a **20-second dashboard** and a model switch next quarter.

## The reply, and what is good
at: The good parts quote the design.
The good parts **point at a real line**: competing consumers, claim check, and a materialized view that names its cost, stale numbers. Every row should look like that.

## Flaw 1: labels that don't match
at: The excerpt says nothing about the worker being split
Nothing shows separate steps, so "pipes and filters" is a guess; one queue is not **choreography**. Wrong labels set **false expectations**. Ask for the line that shows each, and remove the rest.

## Flaw 2: the most expensive answer
at: The model switch needs every live document re-embedded.
The document list plus stored files already allows a rebuild. Event sourcing adds a log, versions, snapshots and hard deletion. "**Modern best practice**" is a warning sign. Better: a side-by-side rebuild.

## Flaw 3: no problem attached
at: No problem in the prompt is about reads and writes interfering.
The pipeline is **already CQRS-shaped**. The useful remark: state how far behind the indexes may run. Suggesting CQRS **broke the prompt's one rule**.

## The checklist
at: Every "already present" points at a box or arrow
1. Present patterns **point at a box or arrow**.
2. Suggestions **name a problem**.
3. They **state a cost**.
4. They **beat a simpler option**.
5. Be most suspicious of event sourcing, CQRS, choreography and sharding.

## Permissions and misses
at: Check what the pattern does to permissions.
Copies and valet keys **carry or bypass access rules**; the reply should say how each stays correct. Ask too for **missing patterns**: large items in messages, requests waiting more than a few seconds.

## Argue the other side
at: ask the assistant to argue the other side
Ask for the best case for **not** doing each suggestion, and the simplest alternative. One that survives is worth discussing; one that collapses was **a name looking for a problem**.

## The pattern catalog card
at: one entry per messaging and data pattern
Part 1 of the kit's **pattern catalog**: problem, use when, avoid when, where in our pipeline, lesson. Give it to an assistant as **the only names allowed**, require a problem and cost, then check.
