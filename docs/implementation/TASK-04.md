# TASK-04 — Modules 5 and 6

**Owner decision (2026-12-08):** "go on with modules 5 and 6". Same production as TASK-03: three agents in
parallel, then integration in the main session.

## B1 · Module 5 · Databases, part 1 (`course/modules/m05-databases/`)
- Lessons:
  - 5.1 SQL or NoSQL
  - 5.2 Database replication: read replicas, replication lag, reading your own writes. Builds on Lesson 3.5
    and links to it rather than re-teaching it.
  - 5.3 Sharding and federation
  - 5.4 Denormalization and SQL tuning
  - 5.5 Key-value and document stores
- Lab 9 · Sharding by hand: hot keys and rebalancing (simulator).
- Diagram file names: `m05-sql-nosql`, `m05-read-replicas`, `m05-sharding` (and similar, all with the `m05-`
  prefix). Generator: `gen_m05a.py`.

## B2 · Module 5 · Databases, part 2 (same folder)
- Lessons:
  - 5.6 Wide-column and graph databases
  - 5.7 Vector databases
  - 5.8 Search indexes (keyword and hybrid)
  - 5.9 Choosing a store
- Capsule 5.10 Designing with AI: placing the data. Module README (covers all of 5.1–5.10 and both labs).
- Kit: `course/kit/data-placement.md`.
- Lab 8 · Pick a store for each piece of our data (an interactive matching exercise with a worked answer).
- Diagram file names: `m05-vector-search`, `m05-hybrid-search`, `m05-store-map` and similar. Generator:
  `gen_m05b.py`.

## C · Module 6 · Caching (`course/modules/m06-caching/`)
- Lessons:
  - 6.1 Where caches live
  - 6.2 Cache-aside
  - 6.3 Write-through
  - 6.4 Write-behind
  - 6.5 Refresh-ahead
- Capsule 6.6 Designing with AI: deciding what to cache.
- Kit: `course/kit/caching-policy.md`.
- Lab 10 · Cache hit rate, expiry and stale answers (simulator).
- Module question: which answers and embeddings can be reused, and for how long?

## Rules
- Same as TASK-03.
- Page length about 1,400–1,800 words (Modules 2 and 4 are the reference).
- Scripts: lessons 700–1,000 words, capsules 450–650.
