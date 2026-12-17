# 10.9 · Designing with AI: naming the patterns

**Capsule.** Short and practical: how to use an AI assistant to name the patterns already in a design, and to suggest new ones only where a real problem calls for them. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Pattern names are useful. "The status endpoint follows asynchronous request-reply" says in five words what would otherwise take a paragraph, and anyone who knows the pattern also knows its costs. But ask an assistant "which cloud design patterns should our knowledge pipeline use?" and you tend to get a long, confident list: most of the catalogue, each with a sentence of praise. Names applied without a problem behind them do harm. They make a simple design sound complicated, and they invite work nobody needs.

Give it what it needs to name what is there, and to justify anything new:

- **The current design document**, above all the diagram (as a list of parts and arrows), the call map, the job and queue templates, and the data placement list.
- **The problems you actually have**, with evidence: "the dashboard takes 20 seconds to open", "messages over 1 MB are rejected", "the model provider limits us to 600 requests a minute". If there is no problem, say so.
- **The [pattern catalog](../../kit/pattern-catalog.md)**, so the assistant uses the course's names and its "use when" and "avoid when" lines.
- **The format you want back**, in two parts. First, patterns *already present*: name, the box or arrow where it appears, and the cost the design is paying for it. Second, patterns *suggested*: the problem it solves (with the evidence quoted), what it costs, and the simpler option it beats.
- **What it must not do**: suggest a pattern without a stated problem, or relabel a part with a pattern name it does not match.

## A worked conversation

A shortened example. The prompt:

> Using the pattern catalog (attached), (1) name the patterns already in this design, each with where it
> appears; (2) suggest at most three new ones, each tied to a problem below with its cost. Do not suggest a
> pattern without a problem.
> Design (excerpt, examples): a change detector puts "document id + version" messages on a job queue; four
> embedding workers take them. Large files are stored in object storage; messages carry the file's path.
> The operations dashboard counts documents per source on every visit. Problems: the dashboard takes about
> 20 seconds to open. The team will switch embedding models next quarter.

An excerpt of the kind of reply to expect, with notes:

> **Already present.** *Competing consumers:* four embedding workers share the job queue. *Claim check:*
> messages carry the file's path in object storage. *Queue-based load leveling:* the queue absorbs bursts of
> changes. *Pipes and filters:* the embedding worker is a pipeline. *Choreography:* the change detector and
> the workers coordinate through events. *(Flaw 1)*
> **Suggested.** *Materialized view* for the dashboard: refresh document counts per source every few minutes
> and read the view; the dashboard opens at once, at the cost of numbers a few minutes old.
> *Event sourcing* for the model switch: store all document changes as events so the new index can be
> rebuilt by replay. This is the modern best practice for data pipelines. *(Flaw 2)*
> *CQRS* across the whole pipeline, to separate reads and writes. *(Flaw 3)*

What to notice:

- **The good parts quote the design.** Competing consumers, claim check and the materialized view each point at a real line, and the view names its cost (stale numbers). That is what every row should look like.
- **Flaw 1: labels that do not match.** The excerpt says nothing about the worker being split into separate steps with queues between them, so "pipes and filters" is a guess. And one queue between a producer and its workers is not choreography, which needs several services reacting to each other's events with no central controller. Wrong labels are worse than none: they make readers expect behaviour the design does not have. Ask for the line that shows each one, and remove those it cannot point to.
- **Flaw 2: the most expensive answer to a simple problem.** The model switch needs every live document re-embedded. The current document list in the metadata store plus the stored files does that. Event sourcing would add a permanent log, event versions, snapshots and harder deletion (Lesson [10.8](10-8-event-sourcing-and-cqrs.md)), for a need the design already meets. "Modern best practice" is not a reason; it is a warning sign that the reply has stopped looking at the design. The honest suggestion: a side-by-side rebuild from the current documents, plus a change log only if history is wanted.
- **Flaw 3: a pattern with no problem attached.** No problem in the prompt is about reads and writes interfering. In fact the pipeline already separates them (the indexes are its read side), so the useful remark would have been "this is already CQRS-shaped; state how far behind the indexes may run". As a suggestion, it broke the prompt's one rule.

## How to check what comes back

A checklist built from this module. Run it on every AI reply that names patterns:

1. **Every "already present" points at a box or arrow** and matches the catalog's description. If you cannot find the line in the design that shows it, cross it out.
2. **Every suggestion names a problem from your list**, with its evidence. No problem, no pattern.
3. **Every suggestion states its cost** in the catalog's "avoid when" terms: extra stores, staleness, duplicate work, harder deletion, more parts to monitor.
4. **Every suggestion beats a simpler option.** Ask: could a better index, a cache, a scheduled job or a bigger message limit solve this? If yes, prefer it.
5. **Be most suspicious of the big ones.** Event sourcing, CQRS, choreography and sharding change how the whole system works. They need a strong, written reason in the decision log.
6. **Check what the pattern does to permissions.** Copies (views, index tables, read models) and links (valet keys) all carry or bypass access rules. The reply should say how each stays correct.
7. **Ask for the missing ones too.** "Where is a large item carried in a message? Where does a request wait more than a few seconds?" Misses hide in what the reply did not mention.

**A useful trick:** ask the assistant to argue the other side: "For each suggestion, make the best case for *not* doing it, and name the simplest thing that would do instead." A suggestion that survives its own case against is worth discussing; one that collapses was a name looking for a problem.

## Toolkit card

Module 10 adds one piece to the design kit:

- **[Pattern catalog](../../kit/pattern-catalog.md), part 1:** one entry per messaging and data pattern, with the problem in one line, when to use it, when to avoid it, where it could appear in our pipeline, and the lesson that explains it. Modules 11 and 12 add parts 2 and 3. Paste it into an assistant's instructions as the only list of names it may use, and require a problem and a cost for every suggestion; then check the result with the list above.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Cloud design patterns" catalog, the source of the patterns in this module (credited on each lesson).
- Martin Fowler: "CQRS" (2011), on applying the pattern only where it pays.
- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to quote its evidence and to say when it does not know).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Pattern names are useful. "The status endpoint follows asynchronous request-reply." Five words that would otherwise take a paragraph. And anyone who knows the pattern also knows what it costs.

But ask an assistant which design patterns your pipeline should use, and you'll often get most of the catalogue, each with a sentence of praise. Names without a problem behind them do harm. They make a simple design sound complicated, and they invite work nobody needs.

[ pause ]

So start with what you give it. The current design document. Above all the diagram, as parts and arrows, plus the job templates and the data placement list. Then the problems you actually have, with evidence. The dashboard takes twenty seconds to open. Big messages get rejected. If there's no problem, say so.

Attach the pattern catalog, so it uses the course's names. And ask for two lists. Patterns already present, each with the box or arrow where it appears. And suggestions, each tied to a problem, with its cost. One rule: no problem, no pattern.

[ pause ]

Here's a reply to that kind of prompt.

Already present. Competing consumers, four workers share the queue. Claim check, messages carry the file's path. Good. Both point at real lines.

Then pipes and filters, and choreography. Look at the design. Nothing says the worker is split into steps with queues between them. And one queue feeding workers isn't choreography. Wrong labels are worse than none, because readers expect behaviour the design doesn't have. Ask for the line that shows each one. Cross out the rest.

Suggested. A materialized view for the slow dashboard, at the cost of numbers a few minutes old. That's a good suggestion. Real problem, honest cost.

Then this. Event sourcing for next quarter's model switch. It's the modern best practice for data pipelines.

Stop. The model switch needs every live document embedded again. The current document list and the stored files already do that. Event sourcing would add a permanent log, versioned events, and harder deletion, for a need the design already meets. And "modern best practice" isn't a reason. It's a sign the reply stopped looking at your design.

Last, CQRS across the whole pipeline. No problem in the prompt is about reads and writes getting in each other's way. In fact the pipeline already separates them. The indexes are its read side. The useful remark would have been, you're already CQRS-shaped, so say how far behind the indexes may run.

[ pause ]

So when the reply comes back, check it.

Does every pattern already present point at a box or an arrow? If you can't find the line, cross it out.

Does every suggestion name a problem from your list? Does it state its cost? Could something simpler do the job, like an index, a cache, or a scheduled job?

Be most suspicious of the big ones. Event sourcing, CQRS, choreography, sharding. They change how the whole system works, so they need a strong, written reason.

Check what each pattern does to permissions. Copies and links can carry, or bypass, access rules.

And here's a trick. Ask the assistant to argue the other side. For each suggestion, make the best case for not doing it, and name the simplest thing that would do instead. A suggestion that survives is worth discussing.

This module adds one piece to the design kit, the pattern catalog, part one. Every pattern, with its problem in one line, when to use it, when to avoid it, and where it could appear in our pipeline.

Next, module eleven, design and implementation patterns. Patterns for shaping the services themselves, and how to tell when each one is worth its cost.

</details>
