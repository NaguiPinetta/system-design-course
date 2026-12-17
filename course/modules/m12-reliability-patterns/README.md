# Module 12 · Reliability patterns

Named, well-known answers to the question every design must face: what happens when a part fails or slows down?
Eleven cloud design patterns, one to two per lesson, each with the problem it solves, when to use it, when not to,
what it costs and how to recognise it on a diagram, all shown on a knowledge pipeline. Module question: when the
model provider, an index or the access check fails, what does each person see, and how do we recover without
making it worse?

| | Page | Time |
|---|---|---|
| 12.1 | [Retry](12-1-retry.md) | 30 min |
| 12.2 | [Circuit breaker](12-2-circuit-breaker.md) | 30 min |
| 12.3 | [Bulkhead](12-3-bulkhead.md) | 30 min |
| 12.4 | [Throttling and rate limiting](12-4-throttling-and-rate-limiting.md) | 30 min |
| Lab 15 | [Retry storm and circuit breaker](lab-15-retry-storm-and-circuit-breaker.md) | 30 min |
| 12.5 | [Compensating transaction and saga](12-5-compensating-transaction-and-saga.md) | 30 min |
| 12.6 | [Health endpoint monitoring and quarantine](12-6-health-endpoint-monitoring-and-quarantine.md) | 30 min |
| 12.7 | [Deployment stamps and geodes](12-7-deployment-stamps-and-geodes.md) | 30 min |
| 12.8 | [Designing with AI: a reliability review](12-8-designing-with-ai-a-reliability-review.md) | 15 min |
| Lab 16 | [Pattern match](lab-16-pattern-match.md) (Modules 10, 11 and 12) | 30 min |

**By the end of this module** you can retry only what can succeed later, in one layer, with growing random waits
and a budget; explain what a circuit breaker does in each of its states and why it needs a fallback; separate
pools so one busy path cannot starve another; tell throttling from rate limiting and say what happens at the
limit; plan multi-step work across several stores as a saga with compensations and a point of no return; give
each part a shallow and a deep health check and protect them; hold new content or a new model in quarantine
before it reaches the live index; say what deployment stamps and geodes buy and why they are rarely worth it for
a single-team tool; and match a real problem to the right pattern from Modules 10 to 12, or to none.

**Adds to the design kit:** the [reliability checklist](../../kit/reliability-checklist.md), and the
[pattern catalog](../../kit/pattern-catalog.md), part 3.

**Design review (optional, about an hour):** with the call map and the monitoring plan open, fill the reliability
checklist for our pipeline, one row per call on the question path and then the document path. Multiply the
retries along each chain and agree which single layer keeps them. Then read the failure-mode walk-through aloud
for the model provider, the indexes and the access check, and stop wherever the answer to "what does the person
see?" is unclear. Put each agreed change, and each pattern deliberately not adopted (for example stamps), into the
decision log.
