# Module 11 · Design and implementation patterns

Named, well-known answers to problems about the shape of services themselves: how to replace an old system piece
by piece, what to run beside a service or in front of it, how to serve different clients, where settings live,
which jobs share a machine, and how several copies agree that only one of them does a task. Eleven cloud design
patterns, one to three per lesson, each with the problem it solves, when to use it, when not to, what it costs and
how to recognise it on a diagram, all shown on a knowledge pipeline.

| | Page | Time |
|---|---|---|
| 11.1 | [Strangler fig and anti-corruption layer](11-1-strangler-fig-and-anti-corruption-layer.md) | 30 min |
| 11.2 | [Sidecar and ambassador](11-2-sidecar-and-ambassador.md) | 30 min |
| 11.3 | [Gateway routing, offloading and aggregation](11-3-gateway-routing-offloading-and-aggregation.md) | 30 min |
| 11.4 | [Backends for frontends](11-4-backends-for-frontends.md) | 30 min |
| 11.5 | [External configuration store](11-5-external-configuration-store.md) | 30 min |
| 11.6 | [Compute resource consolidation](11-6-compute-resource-consolidation.md) | 30 min |
| 11.7 | [Leader election](11-7-leader-election.md) | 30 min |
| 11.8 | [Designing with AI: choosing between patterns](11-8-designing-with-ai-choosing-between-patterns.md) | 15 min |

**No lab in this module.** Lab 16 (pattern match) covers the patterns of Modules 10, 11 and 12 together, and comes
with Module 12.

**By the end of this module** you can name the eleven design and implementation patterns and describe each in a
sentence; recognise the ones already present in a pipeline diagram; match a real problem ("settings disagree
between services", "the nightly re-index ran three times", "the mobile app needs different answers from the web
app") to the pattern that fits; say what each pattern costs to build and, above all, to run; and size a pattern to
the team and the clients you actually have, preferring the smaller option until a clear signal calls for more.

**Adds to the design kit:** the [pattern catalog](../../kit/pattern-catalog.md), part 2. Module 12 adds part 3.

**Design review (optional, about an hour):** with the pattern catalog open, list the pipeline's services, its
clients and its scheduled jobs. For each service, note what stands in front of it and what runs beside it; for
each setting, where it lives; for each once-only task, what stops it running twice. Name every pattern already
present, with its running cost. Then, for each real problem with evidence, agree whether a pattern, a smaller
sibling (a lock instead of an election, a shared file instead of a configuration store) or nothing is the answer,
and record the choice, with the signal that would change it, in the decision log.
