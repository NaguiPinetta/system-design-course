# Module 10 · Messaging and data patterns

Named, well-known answers to problems that keep coming back when parts of a system pass work to each other and
share data: seventeen cloud design patterns, two to three per lesson, each with the problem it solves, when to use
it, when not to, what it costs and how to recognise it on a diagram, all shown on a knowledge pipeline.

| | Page | Time |
|---|---|---|
| 10.1 | [Queue-based load leveling and competing consumers](10-1-queue-based-load-leveling-and-competing-consumers.md) | 30 min |
| 10.2 | [Publisher/subscriber and priority queue](10-2-publisher-subscriber-and-priority-queue.md) | 30 min |
| 10.3 | [Pipes and filters, sequential convoy](10-3-pipes-and-filters-and-sequential-convoy.md) | 30 min |
| 10.4 | [Choreography and scheduler agent supervisor](10-4-choreography-and-scheduler-agent-supervisor.md) | 30 min |
| 10.5 | [Claim check and asynchronous request-reply](10-5-claim-check-and-asynchronous-request-reply.md) | 30 min |
| 10.6 | [Valet key and static content hosting](10-6-valet-key-and-static-content-hosting.md) | 30 min |
| 10.7 | [Sharding, materialized view and index table](10-7-sharding-materialized-view-and-index-table.md) | 30 min |
| 10.8 | [Event sourcing and CQRS](10-8-event-sourcing-and-cqrs.md) | 30 min |
| 10.9 | [Designing with AI: naming the patterns](10-9-designing-with-ai-naming-the-patterns.md) | 15 min |

**No lab in this module.** Lab 16 (pattern match) covers the patterns of Modules 10, 11 and 12 together, and comes
with Module 12.

**By the end of this module** you can name the seventeen messaging and data patterns and describe each in a
sentence; recognise the ones already present in a pipeline diagram; match a real problem ("big files rejected by
the queue", "the dashboard takes twenty seconds", "the summary request times out") to the pattern that fits; say
what each pattern costs and when a simpler option is better; and resist adding a pattern that has no problem to
solve, above all the expensive ones such as event sourcing and CQRS.

**Adds to the design kit:** the [pattern catalog](../../kit/pattern-catalog.md), part 1. Modules 11 and 12 add
parts 2 and 3.

**Design review (optional, about an hour):** walk the pipeline diagram box by box and arrow by arrow with the
pattern catalog open. Write the name of every pattern already present next to its part, with the cost the design
pays for it. Then list the design's real problems with their evidence, and for each, agree whether a pattern, a
simpler fix or nothing is the answer. Put each adopted pattern, and each pattern deliberately rejected, into the
decision log.
