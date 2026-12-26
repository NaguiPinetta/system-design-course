# Reliability checklist

One row per call or part on the question path and the document path, plus a failure-mode walk-through. It
answers: **when a part fails or slows down, what does each person see, how long does it last, and how do we
recover, without making things worse?** Copy it into section 8 of your design document (risks and bottlenecks)
and fill one row for every call in the [call map](call-map.md) and every part on the diagram. Method and
reasoning: [Module 12](../modules/m12-reliability-patterns/README.md). Practice:
[Lab 15](../modules/m12-reliability-patterns/lab-15-retry-storm-and-circuit-breaker.md) and
[Lab 16](../modules/m12-reliability-patterns/lab-16-pattern-match.md).

Every value below is an **example proposal** for a generic knowledge pipeline, not a fact about any real
pipeline. Replace each with a value derived from a requirement, a measured time or a documented limit, and write
which.

## How to fill a row

| Column | Question to answer | Lesson |
|---|---|---|
| Call or part | Caller → callee, or the part, by the name on the diagram | [1.2](../modules/m01-how-computers-talk/1-2-what-an-api-is.md) |
| Path | Question (a person waits) or document (background) | [7.6](../modules/m07-asynchronism/7-6-putting-it-together.md) |
| Timeout | When does the caller give up? Does it fit inside the person's wait, with retries added? | [1.4](../modules/m01-how-computers-talk/1-4-tcp-and-udp.md) |
| Retry policy and budget | Which errors are retried, how many times, with what growing, random waits, in which single layer, and within what total time or share of calls? | [12.1](../modules/m12-reliability-patterns/12-1-retry.md) |
| Safe to repeat? | If the call is retried after it actually worked, is the result still right? How is that guaranteed? | [7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md) |
| Breaker and fallback | Is there a circuit breaker? When does it open? What does the person get while it is open? | [12.2](../modules/m12-reliability-patterns/12-2-circuit-breaker.md) |
| Bulkhead or pool | Which pool of workers, connections or allowance does this call use, and can another path drain it? | [12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md) |
| Throttling and quotas | Which limits apply (ours on callers, theirs on us), and what happens at the limit? | [12.4](../modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting.md) |
| Health check depth | Shallow check (who calls it) and deep check (who calls it, how often); what is visible to anonymous callers | [12.6](../modules/m12-reliability-patterns/12-6-health-endpoint-monitoring-and-quarantine.md) |
| Compensation | If this is one step of multi-step work: its undo, or "retry until done"; where the pivot is | [12.5](../modules/m12-reliability-patterns/12-5-compensating-transaction-and-saga.md) |
| Blast radius | If this fails completely, who is affected: one request, one tenant, one path, everyone? | [12.7](../modules/m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md) |

## Per call and part

### Question path (examples)

| Call or part | Timeout | Retry policy and budget | Safe to repeat? | Breaker and fallback | Bulkhead or pool | Throttling and quotas | Health check depth | Compensation | Blast radius |
|---|---|---|---|---|---|---|---|---|---|
| Chat app → question service | 25 s for a full answer | None in the app; shows "try again" | Yes (asking twice is harmless) | None; the service handles failures | n/a | Ours: 30 questions a minute per person | Shallow for the load balancer | n/a | One request |
| Question service → access check | 2 s | 1 retry on timeout only; never on "denied" | Yes (read only) | Breaker after repeated timeouts; **fail closed**: "can't check permissions, try again shortly" | Own connection pool | Theirs: documented limit, to confirm | Part of the question service's deep check | n/a | Everyone, while it lasts |
| Question service → vector index | 1 s | 1 retry, within a 2 s budget | Yes (read only) | Breaker; fallback: keyword results only, with "results may be less complete" | Separate from the document path's pool | Index's own limit; the document path's writes capped | Deep check: known search, every 60 s | n/a | Answers less complete for everyone |
| Question service → model provider | 20 s, streaming | Only here: up to 2 retries on 429 and 5xx, growing random waits, only while the 25 s budget allows; at most 10% of calls are retries | Yes (no side effects) | Breaker after 5 failures in 30 s; fallback: the most relevant documents with "answers are delayed" | Reserved share of the token allowance for questions | Theirs: tokens per minute; ours: per-tool limits | Reported in the deep check, not required for "ready" | n/a | No written answers for everyone |

### Document path (examples)

| Call or part | Timeout | Retry policy and budget | Safe to repeat? | Breaker and fallback | Bulkhead or pool | Throttling and quotas | Health check depth | Compensation | Blast radius |
|---|---|---|---|---|---|---|---|---|---|
| Fetcher → outside source | 60 s | 3 retries over an hour, then dead-letter | Yes (fetch only) | Per-source breaker; that source pauses, others go on | Workers per source group | Ours: polite rate per source | Quarantine checks on every file | n/a | One source goes stale |
| Worker → embedding service | 20 s per batch | 3 retries with growing waits, then dead-letter | Yes (same chunk, same id, same result) | Breaker; jobs wait in the queue | Capped share of the allowance, so questions keep theirs | Theirs: requests per minute | Deep check: one-word test | n/a | Freshness slows for everyone |
| Removing a source (saga) | Deadline per step | Steps after the pivot: retry until done | Each step must be | n/a | n/a | n/a | Supervisor looks for stuck runs | Hide → remove rules (both undoable) → delete vector chunks (pivot) → keyword, caches, audit | One source |

## Failure-mode walk-through

One row per important failure. Write what the **person** sees, not what the system does internally. Then check
the row against the per-call table: the "recover by" column should match a timeout, retry, breaker or fallback
written above.

| If this fails | The person sees | For how long (example) | We notice through | We recover by |
|---|---|---|---|---|
| Model provider times out | The most relevant documents, with "answers are delayed" | Until the provider recovers; the breaker tests it every 60 s | Model failure rate; synthetic question fails | Breaker closes after a successful test; no retry storm, because only one layer retries |
| Vector index down | Answers from keyword search, with "results may be less complete" | Until the index or its standby is back | Deep check fails; retrieval hit rate drops | Switch to the standby index; breaker closes |
| Access check unreachable | "Can't check permissions, try again shortly"; no answer | Until it is reachable | Error rate on questions; deep check | Nothing to recover in the pipeline; the owning team fixes it. Never answer without the check |
| Embedding service at its limit | Nothing at once; new documents searchable later | Hours, if it lasts | Age of the oldest job; canary document lag | Jobs wait in the queue; workers slow down; questions keep their reserved share |
| A source sends a corrupt or hostile file | Nothing; the file is not searchable | Until the owner fixes it | Quarantine rejection list | The source owner reviews the weekly rejection list |
| A bad release breaks indexing | Older results; new documents missing | Until rollback | Canary lag; error rate on workers | Roll back; re-run failed jobs from the dead-letter queue (they are safe to repeat) |

## How to use it on a design

1. Start from the [call map](call-map.md): one row here for every row there, and one for every part with a
   health check. If a call has no timeout, stop and write one first.
2. Multiply the retries along each chain (chat app × service × client). If more than one layer retries the same
   failure, choose one and turn the others off.
3. For every breaker, write the fallback in the person's words. If there is no sensible fallback, ask whether
   the breaker is worth having.
4. Fill the walk-through for at least the model provider, the indexes, the access check and the embedding
   service. Read each row aloud as a story; gaps show up as "and then… we don't know".
5. Put each change into the [decision log](decision-log.md), including patterns you decided **not** to use (for
   example "no stamps: one region, one team").

## Checks before a review

1. Every call has a timeout, and the timeouts plus retries on the question path fit inside the person's wait.
2. Only one layer retries any given failure, with a cap, growing random waits and a budget.
3. Every retried call is safe to repeat, and the row says how.
4. Every breaker has a fallback that tells the person what they get.
5. Access failures fail closed: no answer rather than an answer that skips permissions.
6. Shared pools and allowances have a limit that protects the question path.
7. Load balancers use shallow checks; deep checks go to the monitor and reveal nothing to anonymous callers.
8. Multi-step changes that touch several stores (above all removing a source) have a written saga with a pivot.
9. The blast radius of each part is written down, and any stamp or geode decision has a written reason.
