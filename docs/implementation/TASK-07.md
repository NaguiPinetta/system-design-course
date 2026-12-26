# TASK-07 — Modules 11 and 12

**Owner decision (2026-12-08):** "go on with modules 11 and 12". Four agents work in parallel; the main session
integrates.

## H1 · Module 11 · Design and implementation patterns, part 1 (`course/modules/m11-design-and-implementation-patterns/`)
- 11.1 Strangler fig and anti-corruption layer
- 11.2 Sidecar and ambassador
- 11.3 Gateway routing, gateway offloading and gateway aggregation
- 11.4 Backends for frontends
- Diagrams `m11-strangler-fig`, `m11-sidecar-ambassador`, `m11-gateway`. Generator `gen_m11a.py`.

## H2 · Module 11, part 2 (same folder)
- 11.5 External configuration store
- 11.6 Compute resource consolidation
- 11.7 Leader election
- Capsule 11.8 Designing with AI: choosing between patterns. Module README.
- Kit: `course/kit/pattern-catalog.md` part 2 (fills the "Part 2" placeholder only).
- Diagrams `m11-config-store`, `m11-leader-election`. Generator `gen_m11b.py`.

## I1 · Module 12 · Reliability patterns, part 1 (`course/modules/m12-reliability-patterns/`)
- 12.1 Retry
- 12.2 Circuit breaker
- 12.3 Bulkhead
- 12.4 Throttling and rate limiting
- Lab 15 · Retry storm and circuit breaker (interactive simulation).
- Diagrams `m12-retry`, `m12-circuit-breaker`, `m12-bulkhead`. Generator `gen_m12a.py`.

## I2 · Module 12, part 2 (same folder)
- 12.5 Compensating transaction and saga
- 12.6 Health endpoint monitoring and quarantine
- 12.7 Deployment stamps and geodes
- Capsule 12.8 Designing with AI: a reliability review. Module README.
- Kit: `course/kit/reliability-checklist.md`; pattern catalog part 3 delivered as a separate scratch file that the
  main session merges (avoids two agents editing one file).
- Lab 16 · Pattern match (Modules 10–12): scenarios matched to patterns.
- Diagrams `m12-saga`, `m12-deployment-stamps`. Generator `gen_m12b.py`.

## Pattern lessons
- Same shape as TASK-06: problem, solution, when to use, when not to, pipeline example, links to earlier lessons
  (M4 load balancing and health checks, M7 queues and idempotency, M8 retry storm, M9 monitoring, M10).
- Source: Microsoft Azure Architecture Center, cloud design patterns catalog (credited, never copied).

## Rules
- Same as TASK-03 to TASK-06. Pages about 1,400–1,800 words; scripts 700–1,000 (lessons), 450–650 (capsules).
- Labs: single offline HTML, paper palette, no dialogs, pointer events, works at 400px, exact lab-page link form.
