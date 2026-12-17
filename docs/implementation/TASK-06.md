# TASK-06 — Modules 9 and 10

**Owner decision (2026-12-08):** "go on with modules 9 and 10". Three agents work in parallel; the main session
integrates.

## F · Module 9 · Monitoring (`course/modules/m09-monitoring/`)
- Lessons:
  - 9.1 Health and availability monitoring
  - 9.2 Performance monitoring
  - 9.3 Security monitoring
  - 9.4 Usage monitoring, including cost
  - 9.5 Instrumentation, visualization and alerts
- Capsule 9.6 Designing with AI: writing a monitoring plan.
- Kit: `course/kit/monitoring-plan.md`.
- Lab 14 · Build a dashboard and alerts for the pipeline (interactive diagram exercise).
- Module question: what to measure for retrieval quality and cost.

## G1 · Module 10 · Messaging and data patterns, part 1 (`course/modules/m10-messaging-and-data-patterns/`)
- Lessons:
  - 10.1 Queue-based load leveling and competing consumers
  - 10.2 Publisher/subscriber and priority queue
  - 10.3 Pipes and filters, sequential convoy
  - 10.4 Choreography and scheduler agent supervisor
- Diagram stems `m10-load-leveling`, `m10-pub-sub`, `m10-pipes-filters` (prefix `m10-`). Generator:
  `gen_m10a.py`.

## G2 · Module 10, part 2 (same folder)
- Lessons:
  - 10.5 Claim check and asynchronous request-reply
  - 10.6 Valet key and static content hosting
  - 10.7 Sharding, materialized view and index table
  - 10.8 Event sourcing and CQRS
- Capsule 10.9 Designing with AI: naming the patterns. Module README.
- Kit: `course/kit/pattern-catalog.md` (part 1; Modules 11 and 12 extend it).
- Diagram stems `m10-claim-check`, `m10-materialized-view`, `m10-event-sourcing`. Generator: `gen_m10b.py`.
- Module 10 has no lab of its own. Lab 16 (pattern match) covers Modules 10–12 and comes with Module 12.

## Pattern lessons
- Each pattern gets: the problem, the solution, when to use it, when not to, a pipeline example, and links to
  earlier lessons that already used the idea (M5, M6, M7).
- Source: Microsoft Azure Architecture Center, cloud design patterns catalog (credited, never copied).

## Rules
- Same as TASK-03 to TASK-05.
- Pages about 1,400–1,800 words.
- Scripts: lessons 700–1,000 words, capsules 450–650.
