# TASK-05 — Modules 7 and 8

**Owner decision (2026-12-08):** "then go on with modules 7 and 8". Two agents run while the TASK-04 agents
finish. The main session integrates both tasks; each task gets its own report and commit.

## D · Module 7 · Asynchronism (`course/modules/m07-asynchronism/`)
- Lessons:
  - 7.1 Message queues
  - 7.2 Task queues
  - 7.3 Back pressure
  - 7.4 Background jobs: event-driven, schedule-driven, returning results
  - 7.5 Idempotent operations
  - 7.6 Putting it together: ingestion as a queue of jobs that can safely run twice
- Capsule 7.7 Designing with AI: describing a background job.
- Kit: `course/kit/job-template.md`.
- Lab 11 · Queue and back pressure: producers faster than consumers (simulator).
- Lab 12 · Run it twice: making ingestion idempotent. This is an agent-assisted build: a guide page with a
  ready prompt for an AI coding agent, plus an offline simulator so the lab also works without one.
- Diagrams use the `m07-` prefix.

## E · Module 8 · Performance antipatterns (`course/modules/m08-performance-antipatterns/`)
- Lessons:
  - 8.1 Busy database and busy front end
  - 8.2 Chatty I/O and extraneous fetching
  - 8.3 Synchronous I/O and improper instantiation
  - 8.4 Monolithic persistence and noisy neighbor
  - 8.5 Retry storm and no caching
- Capsule 8.6 Designing with AI: reviewing a design for antipatterns.
- Kit: `course/kit/antipattern-checklist.md`.
- Lab 13 · Find the antipattern: five broken designs (an interactive diagram exercise).
- Diagrams use the `m08-` prefix.
- Source: Microsoft Azure Architecture Center, performance antipatterns (credited, never copied).

## Rules
- Same as TASK-03 and TASK-04.
- Page length about 1,400–1,800 words.
- Scripts: lessons 700–1,000 words, capsules 450–650.
