# Design review checklist

The questions of every module, gathered into one pass through a design document, in the order a review usually
walks them. It answers:
**would this design hold up, and where are its gaps?** Method and roles:
[Lesson 13.2](../modules/m13-capstone/13-2-running-a-design-review.md). The capstone that uses it:
[Lesson 13.3](../modules/m13-capstone/13-3-your-capstone-design-review.md).

## How to use it

- **Author, before sending:** answer every row yourself. A row you cannot answer from the document is a gap; fill
  it, or move it to section 10 (open questions) with an owner.
- **AI first pass:** paste this checklist and the document into an assistant and ask for one line per row,
  marked **fine**, **at risk** or **not enough information**, each with the quoted line of the document that
  shows it. Remove anything it cannot point to, read its "fine" rows hardest, and never copy its severities.
- **Reviewers, before the meeting:** walk the rows in order, with the linked kit piece open. Write a question, not
  a fix, for each gap.
- **In the meeting:** go section by section. The note-taker puts each finding in the findings table at the end.
- **Severity:** the "usual if missing" column is a starting point, not a verdict. The group agrees the real
  severity from the consequence for this design: **blocker** (cannot go ahead), **should fix** (go ahead, with an
  owner and a date) or **note** (the author decides).
- Skip sections outside the design's scope, and say so in the findings table ("Caching: out of scope").

## 1 · Requirements and diagrams (Module 0)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 1.1 | Can a reader say in two sentences what the system does and for whom? | [0.1](../modules/m00-orientation/0-1-what-system-design-is.md) · [design document template](design-doc-template.md) | Should fix | |
| 1.2 | Does every non-functional requirement have a number (answer time, freshness, availability, cost)? | [0.2](../modules/m00-orientation/0-2-how-to-approach-a-design.md) · [design document template](design-doc-template.md) | Blocker | |
| 1.3 | Is "out of scope" written down, and does each unsure requirement name who can confirm it? | [0.2](../modules/m00-orientation/0-2-how-to-approach-a-design.md) · [design document template](design-doc-template.md) | Should fix | |
| 1.4 | Do the diagrams follow the standard: one kind each, five to twelve boxes, labelled arrows, one flow per path? | [0.3](../modules/m00-orientation/0-3-reading-architecture-diagrams.md) · [diagram standard](diagram-standard.md) | Note | |
| 1.5 | Can you follow one document and one question through the diagrams using only what is written? | [0.4](../modules/m00-orientation/0-4-meet-the-case-our-knowledge-pipeline.md) · [diagram standard](diagram-standard.md) | Should fix | |

## 2 · Estimates (Module 2)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 2.1 | Are storage and busy-hour load worked step by step, with a unit on every number? | [2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md) · [estimation sheet](estimation-sheet.md) | Should fix | |
| 2.2 | Is every input marked known or guess, and are the two most sensitive inputs named? | [2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md) · [estimation sheet](estimation-sheet.md) | Should fix | |
| 2.3 | Are latency targets percentiles (p50, p95), not averages? | [2.4](../modules/m02-performance/2-4-percentiles.md) · [estimation sheet](estimation-sheet.md) | Should fix | |
| 2.4 | Does every part run at 70% or less of its capacity at the busy hour? | [2.2](../modules/m02-performance/2-2-latency-vs-throughput.md) · [estimation sheet](estimation-sheet.md) | Should fix | |

## 3 · Communication and the call map (Module 1)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 3.1 | Is there one call map row per call, including every outside service, with its owner and limits? | [1.2](../modules/m01-how-computers-talk/1-2-what-an-api-is.md) · [call map](call-map.md) | Should fix | |
| 3.2 | Does every call have a timeout, and do the question path's timeouts and retries fit the answer-time requirement? | [1.4](../modules/m01-how-computers-talk/1-4-tcp-and-udp.md) · [call map](call-map.md) | Blocker | |
| 3.3 | Is it clear what each caller does on 4xx, 429 and 5xx, with no retries on 4xx except 429? | [1.3](../modules/m01-how-computers-talk/1-3-http.md) · [call map](call-map.md) | Should fix | |

## 4 · Availability and consistency (Module 3)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 4.1 | Is the freshness requirement stated for content and, separately, for permissions? | [3.3](../modules/m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md) · [decision log](decision-log.md) | Blocker | |
| 4.2 | For each store, is there a decision on what happens during a partition (answer with old data, or refuse)? | [3.2](../modules/m03-availability-and-consistency/3-2-the-cap-theorem.md) · [decision log](decision-log.md) | Should fix | |
| 4.3 | Is the question path's availability computed from its parts, with guessed figures marked? | [3.6](../modules/m03-availability-and-consistency/3-6-availability-in-numbers.md) · [decision log](decision-log.md) | Should fix | |
| 4.4 | Does every decision-log record have two real options, the trade-off accepted and a concrete "revisit when"? | [3.7](../modules/m03-availability-and-consistency/3-7-designing-with-ai-recording-a-decision.md) · [decision log](decision-log.md) | Should fix | |

## 5 · Traffic (Module 4)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 5.1 | Is the worst burst named (a company-wide announcement, a tool in a loop), and is there a per-person or per-tool rate limit? | [4.2](../modules/m04-handling-traffic/4-2-load-balancers.md) · [traffic checklist](traffic-checklist.md) | Should fix | |
| 5.2 | Is it certain that nothing depending on who is asking is cached at a shared edge? | [4.1](../modules/m04-handling-traffic/4-1-content-delivery-networks.md) · [traffic checklist](traffic-checklist.md) | Blocker | |
| 5.3 | Which parts are stateless, and which parts cannot scale by adding copies (with the limit that stops each)? | [4.5](../modules/m04-handling-traffic/4-5-horizontal-scaling.md) · [traffic checklist](traffic-checklist.md) | Should fix | |

## 6 · Data placement (Module 5)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 6.1 | Does every kind of data have a store chosen from its access pattern, size and consistency need? | [5.9](../modules/m05-databases/5-9-choosing-a-store.md) · [data placement list](data-placement.md) | Should fix | |
| 6.2 | Is each kind of data marked source of truth or rebuildable, with backup and retention for the sources of truth? | [5.2](../modules/m05-databases/5-2-database-replication.md) · [data placement list](data-placement.md) | Blocker | |
| 6.3 | Where does the permission filter run in the vector and keyword indexes, and how does a permission change reach every copy? | [5.7](../modules/m05-databases/5-7-vector-databases.md), [5.8](../modules/m05-databases/5-8-search-indexes.md) · [data placement list](data-placement.md) | Blocker | |
| 6.4 | What happens when the embedding model changes? | [5.7](../modules/m05-databases/5-7-vector-databases.md) · [data placement list](data-placement.md) | Should fix | |

## 7 · Caching (Module 6)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 7.1 | Does every cached item have a full key, including the permission scope for anything filtered by access? | [6.2](../modules/m06-caching/6-2-cache-aside.md) · [caching policy](caching-policy.md) | Blocker | |
| 7.2 | Does every TTL come from a freshness requirement, and what removes an entry when a document changes, is deleted or is restricted? | [6.1](../modules/m06-caching/6-1-where-caches-live.md) · [caching policy](caching-policy.md) | Should fix | |
| 7.3 | Is write-behind kept away from data that must not be lost? | [6.4](../modules/m06-caching/6-4-write-behind.md) · [caching policy](caching-policy.md) | Should fix | |

## 8 · Jobs and queues (Module 7)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 8.1 | Does every background job have a card with its trigger, input message and output? | [7.4](../modules/m07-asynchronism/7-4-background-jobs.md) · [job and queue template](job-template.md) | Should fix | |
| 8.2 | Is every job safe to run twice, and is the "done" mark written after all the work? | [7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md) · [job and queue template](job-template.md) | Blocker | |
| 8.3 | Are there retry limits with growing waits, a dead-letter queue, and a named person who looks at it? | [7.6](../modules/m07-asynchronism/7-6-putting-it-together.md) · [job and queue template](job-template.md) | Should fix | |
| 8.4 | Is there a concurrency limit set by the outside limit, and a plan for the largest burst? | [7.3](../modules/m07-asynchronism/7-3-back-pressure.md) · [job and queue template](job-template.md) | Should fix | |

## 9 · Performance antipatterns (Module 8)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 9.1 | Has every row of the antipattern checklist been answered fine, at risk or open, with the box or arrow and the evidence? | [Module 8](../modules/m08-performance-antipatterns/README.md) · [antipattern checklist](antipattern-checklist.md) | Should fix | |
| 9.2 | Does only one layer retry each outside call on the question path? | [8.5](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md) · [antipattern checklist](antipattern-checklist.md) | Blocker | |
| 9.3 | Is every resource shared by the two paths listed, with a limit that protects questions? | [8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md) · [antipattern checklist](antipattern-checklist.md) | Should fix | |

## 10 · Monitoring (Module 9)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 10.1 | Are there signals for health, speed, answer quality, freshness, usage and cost? | [Module 9](../modules/m09-monitoring/README.md) · [monitoring plan](monitoring-plan.md) | Should fix | |
| 10.2 | Do alerts fire on symptoms only, each with an owner, a threshold with a duration, and a note on what to check? | [9.5](../modules/m09-monitoring/9-5-instrumentation-visualization-and-alerts.md) · [monitoring plan](monitoring-plan.md) | Should fix | |
| 10.3 | Is every threshold based on a requirement, an SLO or a measured baseline, and is each unknown baseline an open question? | [9.1](../modules/m09-monitoring/9-1-health-and-availability-monitoring.md) · [monitoring plan](monitoring-plan.md) | Note | |
| 10.4 | Is a correlation ID created on each question and passed to every part? | [9.5](../modules/m09-monitoring/9-5-instrumentation-visualization-and-alerts.md) · [monitoring plan](monitoring-plan.md) | Should fix | |

## 11 · Patterns (Modules 10 and 11)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 11.1 | Is every pattern already present named, with where it appears and the cost the design pays for it? | [10.9](../modules/m10-messaging-and-data-patterns/10-9-designing-with-ai-naming-the-patterns.md) · [pattern catalog](pattern-catalog.md) | Note | |
| 11.2 | Does every adopted pattern answer a stated problem with evidence, and beat a simpler option? | [11.8](../modules/m11-design-and-implementation-patterns/11-8-designing-with-ai-choosing-between-patterns.md) · [pattern catalog](pattern-catalog.md) | Should fix | |
| 11.3 | Do copies made by patterns (views, index tables, read models, valet-key links) keep permissions correct? | [10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md), [10.6](../modules/m10-messaging-and-data-patterns/10-6-valet-key-and-static-content-hosting.md) · [pattern catalog](pattern-catalog.md) | Blocker | |

## 12 · Reliability (Module 12)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 12.1 | Does every call in scope have a reliability checklist row: timeout, retry budget, safe to repeat, breaker and fallback? | [Module 12](../modules/m12-reliability-patterns/README.md) · [reliability checklist](reliability-checklist.md) | Should fix | |
| 12.2 | Does the failure-mode walk-through say what the person sees when the model provider, an index or the access check fails? | [12.8](../modules/m12-reliability-patterns/12-8-designing-with-ai-a-reliability-review.md) · [reliability checklist](reliability-checklist.md) | Blocker | |
| 12.3 | Can one busy path drain a pool or an allowance the other path needs? | [12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md) · [reliability checklist](reliability-checklist.md) | Should fix | |
| 12.4 | Do new content and new models wait in quarantine before they reach the live index? | [12.6](../modules/m12-reliability-patterns/12-6-health-endpoint-monitoring-and-quarantine.md) · [reliability checklist](reliability-checklist.md) | Should fix | |

## 13 · Security and access (across modules)

| # | Question | Lesson · kit | Usual if missing | Severity found |
|---|---|---|---|---|
| 13.1 | Is access checked at retrieval time, so the model is never given a chunk the person may not see? | [0.4](../modules/m00-orientation/0-4-meet-the-case-our-knowledge-pipeline.md) · [data placement list](data-placement.md) | Blocker | |
| 13.2 | Do deletions and permission changes take effect in every index and cache within a stated time? | [6.2](../modules/m06-caching/6-2-cache-aside.md) · [caching policy](caching-policy.md) | Blocker | |
| 13.3 | If the access check is unreachable, does the design refuse to answer rather than skip the check? | [Module 12](../modules/m12-reliability-patterns/README.md) · [reliability checklist](reliability-checklist.md) | Blocker | |
| 13.4 | Is there a permission canary, an audit log, and an alert for an account asking far more than usual? | [9.3](../modules/m09-monitoring/9-3-security-monitoring.md) · [monitoring plan](monitoring-plan.md) | Should fix | |
| 13.5 | Are secrets kept out of logs, messages and prompts? | [9.3](../modules/m09-monitoring/9-3-security-monitoring.md) · [monitoring plan](monitoring-plan.md) | Blocker | |

## Findings table

Copy this to the end of the design document. One row per finding, in the words agreed in the room. Every row ends
as a decision-log record, a task with an owner and a date, or an open question in section 10.

| # | Finding | Checklist row | Severity | Owner | Decision or task |
|---|---|---|---|---|---|
| 1 | | | blocker / should fix / note | | D-NN, task (by date), or open question N |
| 2 | | | | | |
| 3 | | | | | |

**Outcome:** go ahead / go ahead after the blockers are fixed / review again · **Decider:** · **Date:**
