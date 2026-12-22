# Example design document · Our knowledge pipeline

> **This is a model answer for learning. Your design will differ.** It follows the [design document template](../../kit/design-doc-template.md) section by section and uses only the course's own examples. Every number is an **example** taken from earlier lessons and labelled as known, promised, proposal or guess (?). It is not a fact sheet about any real pipeline. How it was assembled: [Lesson 13.1](13-1-putting-the-design-document-together.md).

**System:** Company knowledge pipeline (generic example) · **Authors:** design group (example) · **Status:** in review · **Last updated:** 2026-12-08 · **Owner:** pipeline team lead (example)

## 1. Job and users

The pipeline lets people and tools across the company ask questions in plain language and get short answers drawn from the company's own documents (docs sites, wikis, tickets and shared files), with links to the sources, showing only what each person is allowed to see. Its users are employees asking in a chat app or a team chat bot, internal tools calling an API, and the operators who run the pipeline.

*Built from:* [Lesson 0.1](../m00-orientation/0-1-what-system-design-is.md), [Lesson 0.4](../m00-orientation/0-4-meet-the-case-our-knowledge-pipeline.md).

## 2. Requirements

**Functional**

- **F-1** Answer a question in plain language from indexed documents, citing at least one source.
- **F-2** Show a person only documents they may read at the source.
- **F-3** Collect new and changed documents from each source automatically; remove deleted ones.
- **F-4** Offer the same question API to the chat app, the chat bot and internal tools.

**Non-functional** (all values are example proposals)

| Label | Requirement | Measured as |
|---|---|---|
| R-1 | Answers are quick | p50 whole answer under 4 s, p95 under 8 s, over each hour |
| R-2 | Answers start quickly | p95 time to first words under 2 s |
| R-3 | The question path is available | 99.5% of questions answered without error, per 30 days |
| R-4 | Content is fresh | A changed document is searchable within 30 minutes, for 95 out of 100 changes |
| R-5 | Deletions are honoured | A document deleted at the source leaves answers within 1 hour |
| R-6 | Removed access takes effect fast | Within 1 minute of the change reaching the pipeline |
| R-7 | Cost stays in budget | Model and embedding spend under $3,000 a month |
| R-8 | Scale | 50,000 documents today (known), 2,000 people who may ask (known); growth guess (?) 30% a year |

**Out of scope:** writing or editing documents; answering from the open internet; real-time sources such as chat messages; a mobile app (see section 7, D-06).

**Unsure:** R-5's one hour (legal team to confirm); whether a "documents only, answers delayed" reply counts as success for R-3 (product owner); the growth rate (content owners).

*Built from:* [Lesson 0.2](../m00-orientation/0-2-how-to-approach-a-design.md), [Lesson 2.2](../m02-performance/2-2-latency-vs-throughput.md), [Lesson 2.4](../m02-performance/2-4-percentiles.md), [Lesson 3.1](../m03-availability-and-consistency/3-1-availability-vs-consistency.md), [Lesson 3.3](../m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md), [Lesson 3.6](../m03-availability-and-consistency/3-6-availability-in-numbers.md), [Lesson 9.4](../m09-monitoring/9-4-usage-monitoring.md).

## 3. Current state

In this example, four sources are in scope first: the public docs site, the internal wiki, the ticket tool and one shared file store. A prototype chat page exists and calls one outside model provider; there is no queue, no monitoring and no permission filter yet. Already decided: the pipeline runs in the company's existing cloud account, and sign-in uses the company's identity provider. Unknown: the model provider's tokens-per-minute limit, the embedding service's limit in writing, and whether the ticket tool can send change notifications (all in section 10).

Outside names the pipeline depends on, with owners: model provider (vendor), embedding service (vendor), identity provider (IT), each source (its content team).

*Built from:* [Lesson 0.4](../m00-orientation/0-4-meet-the-case-our-knowledge-pipeline.md), [Lesson 1.1](../m01-how-computers-talk/1-1-clients-servers-and-latency-numbers.md), [Lesson 1.6](../m01-how-computers-talk/1-6-dns.md).

## 4. Estimates

Rounded results; the working is in Appendix B (below).

- **Storage:** 50,000 documents → about 400,000 chunks → about **4.5 GB** for vectors, text, indexes and metadata; about 6 GB next year at the guessed growth. Fits on one machine per index, with room.
- **Load:** 6,000 questions a day → about **0.6 questions a second** at the busy hour → about **4 answers in progress**.
- **Model:** 2,600 tokens a question → about **16 million tokens a day**, about **94,000 tokens a minute** at the busy hour.
- **Cost:** about 1.3 cents a question → about **$78 a day**, $2,340 a month; a full re-index about $13.

Most sensitive inputs: chunks sent per question (tokens and cost) and the busy-hour factor (the provider limit we need).

*Built from:* [Lesson 2.3](../m02-performance/2-3-back-of-the-envelope-estimates.md), [estimation sheet](../../kit/estimation-sheet.md), [Lab 3](../m02-performance/lab-03-how-big-is-our-pipeline.md), [Lesson 9.4](../m09-monitoring/9-4-usage-monitoring.md).

## 5. Design

**Context.** The pipeline sits between the sources and the people and tools that ask. The document path carries content in; the question path carries questions and answers; they meet at the index.

![The two paths of the knowledge pipeline meeting at the index](../../.gitbook/assets/diagrams/m00-pipeline-overview.png)

*Context view, reused from Module 0: the document path writes to the index, the question path searches it with the person's permissions.*

**Containers.** Behind one front door (a gateway that ends encryption, checks sign-in, limits rate per person and routes `/ask` and `/admin`), the parts are:

- **Question service** (stateless, two or more copies behind a load balancer): checks access, embeds the question, runs vector and keyword search, fetches chunk text, calls the model, streams the answer with citations.
- **Change detector and fetcher**: receives source notifications, runs a nightly scan, saves originals to object storage, puts a small job message (document id, version, file path) on the job queue.
- **Job queue** with a fast lane (single changes, access changes and deletions first) and a bulk lane (scans, rebuilds), plus a dead-letter queue.
- **Workers** (competing consumers, up to 12 in progress): clean, chunk, embed, write to both indexes, write the processed record.
- **Stores:** object storage (source files, cleaned text), vector index and keyword index, a relational metadata store (documents, permissions, processing records), a key-value cache, and a log store for questions and answers.
- **Outside services:** model provider, embedding service, identity provider.

![Each kind of data mapped to the store that fits it](../../.gitbook/assets/diagrams/m05-store-map.png)

*Container view of the stores, reused from Lesson 5.9.* The front door is drawn in [Lesson 11.3](../m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md) and the job queue with its workers in [Lesson 7.1](../m07-asynchronism/7-1-message-queues.md).

**Flows.** *Question:* person → gateway (sign-in, rate limit) → question service → access check (fail closed) → embed question → vector and keyword search with the permission filter → merge → fetch chunk text → model → streamed answer with citations. *Document:* source notification or nightly scan → fetcher (original to object storage) → job queue → worker (clean, hash, skip if unchanged, chunk, embed, upsert, remove old chunks) → processed record → acknowledge.

*Built from:* [Lesson 0.3](../m00-orientation/0-3-reading-architecture-diagrams.md), [Lab 1](../m00-orientation/lab-01-draw-our-pipeline.md), [diagram standard](../../kit/diagram-standard.md), [Lesson 4.2](../m04-handling-traffic/4-2-load-balancers.md), [Lesson 4.6](../m04-handling-traffic/4-6-the-application-layer.md), [traffic checklist](../../kit/traffic-checklist.md), [Lesson 5.9](../m05-databases/5-9-choosing-a-store.md), [Lesson 10.1](../m10-messaging-and-data-patterns/10-1-queue-based-load-leveling-and-competing-consumers.md), [Lesson 10.2](../m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md).

## 6. Deep dives

**6.1 Permissions across every copy (R-6).** Permissions live in one place of truth, the metadata store, read from the primary only. Copies of permission groups sit on every chunk in both indexes and in every cache key. An access change goes to the fast lane, updates the metadata store first, then both indexes, then removes cached results for the affected groups. Each copy has a named updater and a maximum delay of 1 minute. Answers are checked by a permission canary (section 9). Details: data placement list, Appendix D.

**6.2 The ingestion job (R-4, R-5).** One job card: "process a changed document". Event-driven, with a nightly reconciliation scan as a safety net. Idempotent: content hash per document, chunk key = document id + chunk number + version; the "done" mark is written after all chunks, before the acknowledgement; an older version never overwrites a newer one. Five tries with growing waits (30 s, 1, 2, 4 minutes) and jitter; 404 queues a removal, 403 goes straight to dead letters. A burst of 10,000 changes waits in the queue rather than hitting the embedding service; the nightly scan pauses above 20,000 waiting. Removing a whole source is a short saga: hide, remove rules, delete vector chunks (the point of no return), then keyword index, caches and audit.

**6.3 The question path's time budget (R-1, R-3).** Every call has a timeout and only one layer retries: access check 2 s, search 2 s including one retry, model 20 s with no retry after a timeout. Total 24 s, inside the chat app's 25 s limit. Retries on 429 and 5xx happen only in the question service's model client, at most 2, and only while the budget allows. When the model provider fails repeatedly, a circuit breaker opens and people get the most relevant documents with "answers are delayed". When the vector index fails, keyword results are used with a notice.

*Built from:* [Lesson 5.7](../m05-databases/5-7-vector-databases.md), [Lesson 5.8](../m05-databases/5-8-search-indexes.md), [data placement list](../../kit/data-placement.md), [Lesson 6.2](../m06-caching/6-2-cache-aside.md), [caching policy](../../kit/caching-policy.md), [Lesson 7.5](../m07-asynchronism/7-5-idempotent-operations.md), [Lesson 7.6](../m07-asynchronism/7-6-putting-it-together.md), [job template](../../kit/job-template.md), [Lesson 1.4](../m01-how-computers-talk/1-4-tcp-and-udp.md), [Lesson 12.5](../m12-reliability-patterns/12-5-compensating-transaction-and-saga.md).

## 7. Decisions and trade-offs

One line each; full records in Appendix C (below).

- **D-01** Content index keeps answering during a partition; permission checks do not. *Gives up:* some stale results and fewer results while access cannot be confirmed.
- **D-02** Hybrid search: vector and keyword, merged. *Gives up:* a second index to run and keep in step.
- **D-03** Ingestion made safe to run twice by content hash and chunk keys. *Gives up:* a processed record per document and a version check on every write.
- **D-04** Cache embeddings and retrieval results; no whole-answer cache yet. *Gives up:* some model cost on repeated questions.
- **D-05** Retries in one layer only, with a circuit breaker and a documents-only fallback on the model call. *Gives up:* a few answers that a second retry might have saved.
- **D-06** One region, one shared back end, no stamps, no event log. *Gives up:* regional isolation and a full history of what was searchable when.

Pattern choices, with the problem each solves, are in Appendix F (below).

*Built from:* [decision log](../../kit/decision-log.md), [Lesson 3.2](../m03-availability-and-consistency/3-2-the-cap-theorem.md), [Lesson 3.5](../m03-availability-and-consistency/3-5-replication.md), [Lesson 6.3](../m06-caching/6-3-write-through.md), [Lesson 8.5](../m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md), [pattern catalog](../../kit/pattern-catalog.md).

## 8. Risks and bottlenecks

1. **The availability target does not add up yet.** Using Lesson 3.6's promised example figures (chat service 99.9%, permission check 99.95%, index 99.9%, model 99.5%), the question path multiplies to about 99.25%, below R-3's 99.5%. A second model provider in parallel would bring it to about 99.75%. Open question Q-3.
2. **The model provider's limit.** We need about 94,000 tokens a minute at the busy hour; the limit is unknown (Q-1). Above it, answers queue however many copies we run.
3. **The embedding service is shared** by questions and documents. A big import could starve question embeddings; the document path gets at most a capped share (bulkhead).
4. **The metadata store and access check sit on both paths.** Their failure stops answers (by design, D-01). They need the most redundancy and a tested failover.
5. **Index growth.** Fine for years at 6 GB; splitting the index is the first scaling change if documents grow ten times.

Antipattern check: no step's calls grow with the number of chunks (chunk text fetched in one batch); no store holds clashing kinds of data; retry storm and noisy neighbor addressed by D-05 and the bulkhead. Reliability rows: Appendix E (below).

*Built from:* [Lesson 4.5](../m04-handling-traffic/4-5-horizontal-scaling.md), [Lesson 3.4](../m03-availability-and-consistency/3-4-failover.md), [Lesson 8.4](../m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md), [antipattern checklist](../../kit/antipattern-checklist.md), [reliability checklist](../../kit/reliability-checklist.md), [Module 12](../m12-reliability-patterns/README.md).

## 9. Monitoring

- **SLOs (proposals):** 99.5% of questions answered without error per 30 days; p95 whole answer under 8 s; canary document searchable within 30 minutes.
- **Overview dashboard rows:** health, performance, quality (test-set hit rate, no-answer rate, citations), freshness (canary lag, oldest job), cost (today against usual, month against budget), security (permission canary).
- **Pages (five):** questions failing, answers slow, known question failing, permission canary, runaway account. Everything else is a ticket or a dashboard.
- **Instrumentation:** a correlation ID created at the question service and passed to every call; one trace in ten kept, plus every slow or failed one; every job carries its document ID.

Signals with thresholds: Appendix G (below).

*Built from:* [Lesson 9.1](../m09-monitoring/9-1-health-and-availability-monitoring.md), [Lesson 9.5](../m09-monitoring/9-5-instrumentation-visualization-and-alerts.md), [monitoring plan](../../kit/monitoring-plan.md).

## 10. Open questions

1. **Q-1** What is the model provider's tokens-per-minute limit, and can we reserve 94,000 a minute for questions? *Owner:* pipeline team lead.
2. **Q-2** Does the ticket tool send change notifications, or must it be scanned? *Owner:* ticket tool owner.
3. **Q-3** Second model provider, or count documents-only replies as success? *Owner:* product owner, with budget owner.
4. **Q-4** How long are question logs kept, and is question text stored? *Owner:* legal and security contact.
5. **Q-5** What growth do content owners expect next year? *Owner:* content owners.

*Built from:* every "unsure", "guess (?)" and "unknown" in the design notes.

## Appendix A · Call map (selected rows)

| Caller → callee | Sends / gets back | Style | Sync | Path | Timeout | On 4xx / 429 / 5xx |
|---|---|---|---|---|---|---|
| Chat app → question service | question + identity / streamed answer | REST, streaming | Sync | Question | 25 s | Show error / "busy, try shortly" / "try again" |
| Question service → access check | person / groups | REST | Sync | Question | 2 s | Fail closed / wait once / fail closed |
| Question service → indexes | question vector + groups / top 20 chunks | RPC | Sync | Question | 1 s, one retry | Log / keyword only / keyword only |
| Question service → model provider (vendor) | question + 5 chunks / answer | REST, streaming | Sync | Question | 20 s | Log / up to 2 retries in budget / breaker |
| Worker → embedding service (vendor) | batch of chunks / vectors | REST | Sync | Document | 20 s a batch | Dead letter / backoff / backoff, then dead letter |

## Appendix B · Estimation working

| Step | Working (example inputs) | Result |
|---|---|---|
| Tokens per document | 4 pages × 500 words × 1.3 | about 2,600 |
| Chunks per document | 2,600 ÷ (400 − 50) | about 8 |
| Chunks in total | 50,000 × 8 | 400,000 |
| Vector storage | 400,000 × 1,024 × 4 bytes | about 1.6 GB |
| Text storage | 400,000 × 400 × 4 bytes | about 0.64 GB |
| Total with overhead | (1.6 + 0.64) × 2 | about 4.5 GB |
| Questions per day | 2,000 people × 3 | 6,000 |
| Busy-hour rate | 6,000 ÷ 100,000 × 10 | about 0.6 a second |
| Answers in progress | 0.6 × 6 s | about 4 |
| Tokens per question | 5 × 400 + 300 + 300 | 2,600 |
| Tokens a minute, busy hour | 0.6 × 2,600 × 60 | about 94,000 |
| Cost per question | 2,600 × $5 per million | about 1.3 cents |

Known: documents, people. Guesses (?): pages per document, questions per person, busy-hour factor, price.

## Appendix C · Decision log

**D-01 · Content index answers during a partition; permission checks do not.** *Accepted.* Context: R-4 tolerates minutes of staleness; R-6 does not. Options: AP for everything; CP for everything; AP for content, CP for permissions. Decision: the third. Trade-off: fewer or slightly stale results during a partition. Revisit when: a partition lasts more than 30 minutes.

**D-02 · Hybrid search.** *Accepted.* Context: people type exact terms (error codes, product names) that vector search misses. Options: vector only; keyword only; both, merged. Decision: both, merged by rank. Trade-off: a second index and two places for permission filters and deletions. Revisit when: the test set shows keyword adds under 2 points of hit rate (guess ?).

**D-03 · Idempotent ingestion.** *Accepted.* Context: the queue delivers at least once, so jobs repeat. Options: hope; a dedupe table only; content hash plus keyed upserts and a version check. Decision: the third. Trade-off: a processed record per document. Revisit when: never by itself; with any change to chunk keys.

**D-04 · No whole-answer cache yet.** *Accepted.* Context: R-6 makes answer caching risky; repeat rate unknown. Options: cache answers keyed by question and permission scope; cache embeddings and retrieval results only; no cache. Decision: the second, with permission scope in every key. Trade-off: model cost on repeats. Revisit when: the question log shows the top 20 questions above 20% of traffic (guess ?).

**D-05 · One retry layer, breaker on the model call.** *Accepted.* Context: retries at several layers multiply into a storm. Decision: only the question service's model client retries; breaker after 5 failures in 30 s; fallback to documents. Trade-off: a few lost answers. Revisit when: we add a second provider.

**D-06 · No stamps, no event sourcing, one back end.** *Accepted.* Context: one region, one team, no "as of" audit requirement, one main client. Decision: none of the three. Trade-off: no regional isolation, no replayable history. Revisit when: a second region, a history requirement, or a second client with different needs.

## Appendix D · Data placement and caching (summary)

| Data | Store | Truth or rebuilt | Consistency need |
|---|---|---|---|
| Source files, cleaned text | Object storage | Kept; can be re-fetched | Eventual |
| Chunks and embeddings | Vector and keyword index | Rebuilt from cleaned text | Eventual, R-4 |
| Metadata, permissions, processing records | Relational store, primary for permission reads | Truth | Strong |
| Job queue | Queue | Rebuilt by the nightly scan | One worker per job at a time |
| Question logs | Log store, retention to confirm (Q-4) | Truth | Append only |
| Cached embeddings, retrieval results | Key-value cache; key includes model, groups, index version | Rebuilt | TTL 30 min at most, invalidated on index version |

## Appendix E · Reliability rows

| If this fails | The person sees | We notice through | We recover by |
|---|---|---|---|
| Model provider | Relevant documents, "answers are delayed" | Model failure rate, known-question check | Breaker tests every 60 s, closes on success |
| Vector index | Keyword results, "may be less complete" | Deep health check, hit rate drop | Standby index; breaker closes |
| Access check | "Can't check permissions, try again shortly" | Error rate on questions | Owning team fixes it; never answer without it |
| Embedding service at its limit | Nothing at once; new documents later | Oldest job age, canary lag | Jobs wait; questions keep their reserved share |

## Appendix F · Pattern choices

| Pattern | Problem it solves here | Cost we accept |
|---|---|---|
| Queue-based load leveling, competing consumers | A burst of 10,000 changes would exceed the embedding limit | A queue to run; freshness delayed during bursts |
| Priority queue (two lanes) | Access changes and deletions waiting behind a bulk import would break R-6 | A rule so the bulk lane never starves |
| Claim check | Whole files in messages would be large and costly | A deletion rule for stored files |
| Gateway routing and offloading | Every service repeating sign-in and rate limits | The gateway must run in two or more copies |
| External configuration store | Chunk size, model name and top-k scattered across services | One more store; secrets kept out of it |
| Retry, circuit breaker, bulkhead, throttling | Short provider failures, retry storms, one path draining the other's allowance | Fallback messages to design and test |
| Saga (removing a source) | A half-finished removal leaving content searchable | A supervisor that looks for stuck runs |

**Deliberately not used:** event sourcing and CQRS as separate stores (no history requirement; D-06); choreography (one short workflow, a processed record is enough); sharding (4.5 GB fits on one machine); deployment stamps and geodes (one region, one team); backends for frontends (one main client); strangler fig (nothing old to replace); leader election (the nightly scan uses a lock per run instead).

## Appendix G · Monitoring signals

| Signal | Target or threshold (proposal) | Alert, who acts |
|---|---|---|
| Questions answered without error | 99.5% per 30 days; below 99% for 10 min | Page, on-call |
| p95 whole answer | Under 8 s; above 8 s for 10 min | Page, on-call |
| Canary document lag | Under 30 min; above 1 hour | Ticket, pipeline team |
| Answers citing a document the person may not see | Always zero | Page, security contact and on-call |
| Dead-letter messages | Above zero | Ticket, daily review |
| Cost today against usual | Above twice the usual (about $156) by midday | Message, team lead |

*Built from (appendix):* [call map](../../kit/call-map.md), [estimation sheet](../../kit/estimation-sheet.md), [decision log](../../kit/decision-log.md), [data placement list](../../kit/data-placement.md), [caching policy](../../kit/caching-policy.md), [reliability checklist](../../kit/reliability-checklist.md), [pattern catalog](../../kit/pattern-catalog.md), [Lesson 10.5](../m10-messaging-and-data-patterns/10-5-claim-check-and-asynchronous-request-reply.md), [Lesson 11.5](../m11-design-and-implementation-patterns/11-5-external-configuration-store.md), [Lesson 12.6](../m12-reliability-patterns/12-6-health-endpoint-monitoring-and-quarantine.md), [Lesson 12.7](../m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md), [monitoring plan](../../kit/monitoring-plan.md).
