# Pattern catalog

A short reference to the cloud design patterns in this course: what problem each one solves, when it fits, when
it does not, and where it could appear in our knowledge pipeline. It answers: **which known pattern fits this
problem, what will it cost, and is there a simpler option?** Use it when you name parts of a design, when you
review a design, and as the list of names an AI assistant may use
([capsule 10.9](../modules/m10-messaging-and-data-patterns/10-9-designing-with-ai-naming-the-patterns.md),
[capsule 11.8](../modules/m11-design-and-implementation-patterns/11-8-designing-with-ai-choosing-between-patterns.md)).
Part 1 comes from [Module 10](../modules/m10-messaging-and-data-patterns/README.md), part 2 from
[Module 11](../modules/m11-design-and-implementation-patterns/README.md) and part 3 from [Module 12](../modules/m12-reliability-patterns/README.md).

A pattern is a named, well-known answer to a recurring problem. **No problem, no pattern:** every pattern below
adds parts, copies or rules, and earns its place only when the problem it solves is real in your design.

## Part 1 · Messaging and data patterns (Module 10)

### Messaging and coordination

| Pattern | Problem in one line | Use when | Avoid when | Where it could appear in our pipeline | Lesson |
|---|---|---|---|---|---|
| Queue-based load leveling | Bursts of work overwhelm a slower part or a limited outside service | Work arrives in spikes and can wait a little | The caller needs the result now; the queue would only hide a permanent shortage of capacity | The job queue between the change detector and the embedding workers, protecting the embedding service's limit | [10.1](../modules/m10-messaging-and-data-patterns/10-1-queue-based-load-leveling-and-competing-consumers.md) |
| Competing consumers | One worker cannot keep up with the messages | Messages are independent and can be handled in any order | Strict order matters; the part downstream cannot take more parallel work | Several embedding workers taking jobs from the same queue | [10.1](../modules/m10-messaging-and-data-patterns/10-1-queue-based-load-leveling-and-competing-consumers.md) |
| Publisher/subscriber | Several independent parts need to hear about the same event | Many listeners, added or removed without changing the sender | There is only one listener; the sender needs a reply | A "document changed" event heard by the indexer, the audit log and a freshness tracker | [10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md) |
| Priority queue | Urgent work waits behind bulk work | There are clear classes of urgency | Everything is "urgent"; low-priority work could wait forever | Access changes and deletions first, then single edits, then bulk re-imports | [10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md) |
| Pipes and filters | One big process is hard to change, scale or retry step by step | Steps have different costs or speeds and can run separately | Steps share a lot of state; the extra hand-offs cost more than they save | Fetch, clean, chunk, embed and index as separate steps | [10.3](../modules/m10-messaging-and-data-patterns/10-3-pipes-and-filters-and-sequential-convoy.md) |
| Sequential convoy | Some messages must be handled in order, but not all of them | Order matters within a group (one document) but not across groups | Order does not matter; one group is so large it becomes a bottleneck | Changes to the same document in order, different documents in parallel | [10.3](../modules/m10-messaging-and-data-patterns/10-3-pipes-and-filters-and-sequential-convoy.md) |
| Choreography | A central coordinator becomes a bottleneck or ties services together | A few steps owned by different teams, each reacting to events | The flow is long or needs an overview and a way to undo half-finished work | Each step reacting to the previous step's event ("document cleaned", "chunks ready") | [10.4](../modules/m10-messaging-and-data-patterns/10-4-choreography-and-scheduler-agent-supervisor.md) |
| Scheduler agent supervisor | A multi-step job across several services can fail halfway | Long workflows that call unreliable or slow services | The job is a single step; a queue with retries is enough | One recorded run per changed document, with a supervisor that notices and restarts stuck steps | [10.4](../modules/m10-messaging-and-data-patterns/10-4-choreography-and-scheduler-agent-supervisor.md) |

### Files, requests and data

| Pattern | Problem in one line | Use when | Avoid when | Where it could appear in our pipeline | Lesson |
|---|---|---|---|---|---|
| Claim check | Large items are too big or too costly to carry in messages | Items are large or vary widely in size; several steps pass the message on | Messages are small; no one owns the deletion rule for stored items | Source files in object storage; job messages carry the file's path, size and hash | [10.5](../modules/m10-messaging-and-data-patterns/10-5-claim-check-and-asynchronous-request-reply.md) |
| Asynchronous request-reply | A request takes too long to hold a connection open | Work takes more than a few seconds; the caller cannot receive a callback | The answer comes in a second or two; nobody will clean up job records | "Summarise this folder" returns 202 and a status address to check | [10.5](../modules/m10-messaging-and-data-patterns/10-5-claim-check-and-asynchronous-request-reply.md) |
| Valet key | Files passing through a service waste its workers and network | Large downloads or uploads; storage can check signed, time-limited links | The service must inspect or change the content on the way; a link that cannot be taken back is not acceptable | Five-minute, read-only download links to cited source documents, issued after a permission check | [10.6](../modules/m10-messaging-and-data-patterns/10-6-valet-key-and-static-content-hosting.md) |
| Static content hosting | Servers spend effort serving files that are the same for everyone | App code, styles, images and public pages that change only with a release | Content differs per person or needs a permission check on every read | The chat app's files in storage behind a CDN; servers handle only API calls | [10.6](../modules/m10-messaging-and-data-patterns/10-6-valet-key-and-static-content-hosting.md) |
| Sharding | One store cannot hold the data or keep up on one machine | Tuning, caching and read copies are no longer enough | Before then: questions without the shard key must ask every shard, and the key is hard to change | Processed-document records split by hashing the document id, chunks with their document | [10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md) (and [5.3](../modules/m05-databases/5-3-sharding-and-federation.md)) |
| Materialized view | A frequent question is expensive to compute every time | The answer may be a few minutes old | The answer must be exactly current (permissions); a good index makes the question cheap anyway | Documents per source, failures and freshness for the operations dashboard, refreshed every few minutes | [10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md) |
| Index table | Records can only be found quickly by their main key | Frequent lookups by another field in a store that cannot index it, or across shards | The store can index the field itself; nobody owns keeping the two in step | Documents by owner for administration and clean-up | [10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md) |
| Event sourcing | Overwriting records loses history and limits how derived data can be rebuilt | History is a real requirement (audit, "as of" questions) | Simple records; data must be fully deletable; the team cannot take on event versions, snapshots and replays | A log of document-change events, if history of what was searchable, and by whom, is required | [10.8](../modules/m10-messaging-and-data-patterns/10-8-event-sourcing-and-cqrs.md) |
| CQRS | One model of the data serves changes and questions badly | Reads and writes differ greatly in shape or volume | One model serves both well; nobody can accept the read side lagging | Ingestion writes the metadata store; retrieval reads the vector and keyword indexes | [10.8](../modules/m10-messaging-and-data-patterns/10-8-event-sourcing-and-cqrs.md) |

## Part 2 · Design and implementation patterns (Module 11)

### Shaping and replacing services

| Pattern | Problem in one line | Use when | Avoid when | Where it could appear in our pipeline | Lesson |
|---|---|---|---|---|---|
| Strangler fig | Replacing an old system all at once is too risky | A large, working system must be replaced while it keeps running | The old system is small enough to replace in one step; nobody owns retiring the old parts | A new ingestion service takes over one source at a time, behind a router, until the old one is switched off | [11.1](../modules/m11-design-and-implementation-patterns/11-1-strangler-fig-and-anti-corruption-layer.md) |
| Anti-corruption layer | An old or outside system's model leaks into the new design | The new system must talk to one whose data and terms do not fit its own | Both sides already share a model; the translation layer would have no owner | A translator that turns an old ticket tool's fields into the pipeline's document and metadata model | [11.1](../modules/m11-design-and-implementation-patterns/11-1-strangler-fig-and-anti-corruption-layer.md) |
| Sidecar | Every service re-implements the same supporting tasks | Shared tasks (logging, certificates, settings) across services in different languages | Few services, one language, where a shared library is simpler; nobody can run twice the parts | A helper beside each worker that ships logs and refreshes certificates | [11.2](../modules/m11-design-and-implementation-patterns/11-2-sidecar-and-ambassador.md) |
| Ambassador | Calls to outside services need the same retries, limits and checks everywhere | Many callers of one outside service, or code that cannot easily be changed | One caller with simple needs; the extra hop's delay matters | A local proxy for the embedding provider that applies the rate limit and retries for every worker | [11.2](../modules/m11-design-and-implementation-patterns/11-2-sidecar-and-ambassador.md) |
| Gateway routing | Clients must know the address of every service | Several services behind one address; services move or split over time | One service and one client; a reverse proxy rule is enough | One front door sending `/ask` to the question service and `/admin` to the admin service | [11.3](../modules/m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md) |
| Gateway offloading | Every service repeats sign-in checks, encryption and limits | Several services need the same cross-cutting checks | The gateway would hold business logic; one team cannot run it reliably | Sign-in and rate limits checked once at the front door before any pipeline service | [11.3](../modules/m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md) |
| Gateway aggregation | A client makes many calls to build one screen | Chatty clients over slow networks; calls that can run in parallel | The calls are few or already combined; the gateway would become a bottleneck | One call that returns an answer, its citations and the sources' freshness together | [11.3](../modules/m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md) |
| Backends for frontends | One general back end serves very different clients badly | Two or more kinds of client (web, mobile, tools) that need different shapes of data | There is only one client, or clients want the same thing; nobody can own one back end per client | A slim back end for a future mobile app beside the web chat app's back end | [11.4](../modules/m11-design-and-implementation-patterns/11-4-backends-for-frontends.md) |

### Settings, machines and coordination

| Pattern | Problem in one line | Use when | Avoid when | Where it could appear in our pipeline | Lesson |
|---|---|---|---|---|---|
| External configuration store | Settings are scattered, disagree and need a redeploy to change | Several services share settings; values change between releases; changes need an audit trail | One small service with rarely changing settings; values that are really logic. Never for secrets | Chunk size, model name, top-k and source schedules in one versioned store; keys referenced from a secret store | [11.5](../modules/m11-design-and-implementation-patterns/11-5-external-configuration-store.md) |
| Compute resource consolidation | Many small jobs each pay for a mostly idle compute unit | Light, occasional jobs with similar needs, owners and security | Heavy or bursty jobs, jobs people wait on, jobs that must scale alone or need stronger isolation | Housekeeping jobs (dashboard refresh, clean-up, link checks) on one shared unit with per-job limits | [11.6](../modules/m11-design-and-implementation-patterns/11-6-compute-resource-consolidation.md) |
| Leader election | Several copies of a service would all do a once-only task | Copies exist for availability and one must own an ongoing coordination duty | A single scheduled start (a lock per run is simpler); work that splits across a queue | One of three scheduler copies holds a lease and assigns sources to workers all day | [11.7](../modules/m11-design-and-implementation-patterns/11-7-leader-election.md) |

## Part 3 · Reliability patterns (Module 12)

### Handling faults and load

| Pattern | Problem in one line | Use when | Avoid when | Where it could appear in our pipeline | Lesson |
|---|---|---|---|---|---|
| Retry | Short, passing faults turn into failed requests | Errors that can succeed a moment later (timeouts, 429, 5xx) on calls that are safe to repeat | The error will not go away (denied, bad request); the call is not safe to repeat; another layer already retries | The question service retries the model provider twice with growing, random waits, in that one layer only, within a retry budget | [12.1](../modules/m12-reliability-patterns/12-1-retry.md) |
| Circuit breaker | Callers keep hammering a service that is down, wasting time and slowing its recovery | A dependency can fail for minutes and there is a useful fallback while it is out | Faults are short and a retry is enough; there is nothing sensible to do while it is open | A breaker on the model provider; while open, people get the most relevant documents with "answers are delayed" | [12.2](../modules/m12-reliability-patterns/12-2-circuit-breaker.md) |
| Bulkhead | One busy or failing part uses up a shared pool and takes everything down with it | Paths of different importance share workers, connections or an allowance | Little is shared, or the split would leave each pool too small to be useful | Separate worker pools and a reserved share of the model allowance for questions, so a bulk import cannot starve them | [12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md) |
| Throttling | Demand above capacity slows everyone or brings the service down | Load can exceed what the system can serve, and some work can be slowed, delayed or turned down | Capacity can simply grow to meet demand at acceptable cost; throttling would hide a design problem | At the busy hour, bulk re-indexing slows down and low-priority tools get "try later" before questions are affected | [12.4](../modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting.md) |
| Rate limiting | One caller sends too much, or we send more than a provider allows | Shared services with many callers; outside services with published limits | A single trusted caller with steady traffic; limits nobody monitors or explains | Per-person and per-tool limits on questions; workers kept under the embedding provider's requests per minute | [12.4](../modules/m12-reliability-patterns/12-4-throttling-and-rate-limiting.md) |

### Multi-step work, health and scale

| Pattern | Problem in one line | Use when | Avoid when | Where it could appear in our pipeline | Lesson |
|---|---|---|---|---|---|
| Compensating transaction | A step in multi-step work succeeded, a later one failed, and there is no shared rollback | Steps across several stores whose effects can be undone well enough | One store's transaction covers the work; the step cannot be undone (then move it later) | "Unhide source" and "restore access rules" undo the first steps of removing a source | [12.5](../modules/m12-reliability-patterns/12-5-compensating-transaction-and-saga.md) |
| Saga | Work across several services must finish or be cleanly undone, with no transaction covering all of them | Multi-step changes where a half-done state is wrong or unsafe (access, deletion) | A single store; a half-done state is harmless and the next run fixes it; writing the new version beside the old avoids undo | Removing a source: hide, remove rules, then (the pivot) delete chunks, then keyword entries, caches and audit, retried until done | [12.5](../modules/m12-reliability-patterns/12-5-compensating-transaction-and-saga.md) (and [10.4](../modules/m10-messaging-and-data-patterns/10-4-choreography-and-scheduler-agent-supervisor.md)) |
| Health endpoint monitoring | A part runs but cannot do its work, and nobody knows until people complain | Almost every part that serves traffic or does background work | Never skip it; avoid deep checks in the load balancer, deep checks run too often, and endpoints that reveal internals to anyone | Shallow checks for the load balancer; a deep check (test search, metadata read, access check) called by the monitor every minute | [12.6](../modules/m12-reliability-patterns/12-6-health-endpoint-monitoring-and-quarantine.md) (and [9.1](../modules/m09-monitoring/9-1-health-and-availability-monitoring.md)) |
| Quarantine | New content or a big change harms the live system the moment it arrives | Content from sources you do not control; a new embedding model or chunking rule | Content already checked by a trusted step; no one will review rejected items | Outside files held and scanned before entering storage; a new model's index tested against the old one before searches switch | [12.6](../modules/m12-reliability-patterns/12-6-health-endpoint-monitoring-and-quarantine.md) |
| Deployment stamps | One deployment hits hard limits, and one failure reaches every user | Many tenants or regions, data that must stay in a region, or a promise to contain one tenant's problems | One team, one region, a modest number of users: every stamp pays the full fixed cost and the operations work | An EU stamp and a US stamp, each a full copy of the pipeline, with a small test stamp that gets every release first | [12.7](../modules/m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md) |
| Geode | Users far from the one site get slow answers, and a regional outage stops everyone | Users on several continents; mostly reading; a need to survive a region failing with no switch-over | Data must stay in one region; changes must be seen everywhere at once; frequent writes from many regions | A read-only geode: question service and index read copies in a second region, ingestion kept in one place | [12.7](../modules/m12-reliability-patterns/12-7-deployment-stamps-and-geodes.md) |

## How to use it on a design

1. **Name what is already there.** Walk the diagram box by box and arrow by arrow. Where a pattern is present,
   write its name next to the part, and the cost the design pays for it (from "avoid when").
2. **Start new patterns from problems.** List the design's real problems, each with evidence ("the dashboard
   takes 20 seconds"). Only then look for a pattern whose "problem in one line" matches.
3. **Try the simpler option first.** An index, a cache, a scheduled job or a higher limit often solves the
   problem without a new pattern. Write down why it is not enough before adopting one.
4. **Record each adopted pattern** in the [decision log](decision-log.md): the problem, the pattern, its cost,
   and what would make you remove it.

## Checks before a review

1. Every pattern named on the diagram points at a real box or arrow, and matches its description here.
2. Every pattern adopted has a written problem with evidence, and a cost.
3. Every copy of data (views, index tables, read models) has a refresh rule, an allowed staleness and a check.
4. Every pattern that copies data or hands out links says how permissions stay correct.
5. Event sourcing, CQRS, choreography and sharding, if present, each have a decision log entry with a strong
   reason.
