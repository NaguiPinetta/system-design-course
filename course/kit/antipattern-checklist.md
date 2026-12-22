# Antipattern checklist

Ten questions to ask of a design before it meets real load, one per performance antipattern. It answers: **where
will this design get slow or fall over as use grows, even though it works today?** Copy it into section 8 of your
design document (risks and bottlenecks) and answer each question for our pipeline, marking each answer as
**fine**, **at risk** or **open**, with the part of the diagram it is about. Method and reasoning:
[Module 8](../modules/m08-performance-antipatterns/README.md). Practice spotting them:
[Lab 13](../modules/m08-performance-antipatterns/lab-13-find-the-antipattern.md).

## The checklist

| Antipattern | Question to ask of the design | Warning signs | Usual fix | Lesson |
|---|---|---|---|---|
| Busy database | Does any store do work other than storing, filtering and finding data (formatting, scoring, building reports)? | The database's processor is busy most of the time; simple lookups slow down; everything slows together | Keep finding and filtering in the store; move processing to a service that scales out; run reports on a copy or a schedule | [8.1](../modules/m08-performance-antipatterns/8-1-busy-database-and-busy-front-end.md) |
| Busy front end | Does the service that answers people do heavy work they do not need to wait for? | Everyone gets slow while a few heavy requests run; light requests slow at the same moments | Accept, queue a job, answer at once; let background workers do the work (Module 7) | [8.1](../modules/m08-performance-antipatterns/8-1-busy-database-and-busy-front-end.md) |
| Chatty I/O | On any arrow, does the number of calls per user action grow with the number of items (one call per chunk)? | Many tiny requests per question; a slow step made of fast calls; high request rates on a store for modest traffic | Batch items into one call; store together what is used together; send independent calls at the same time | [8.2](../modules/m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md) |
| Extraneous fetching | Does any step fetch more items or fields than the next step uses? | Large responses for small results; memory spikes; a step that slows as the data grows, with no code change | Ask only for the fields and number of items needed; filter at the store; set limits and fetch in pages | [8.2](../modules/m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md) |
| Synchronous I/O | Does a worker sit idle while it waits for a slow call (above all, the model)? | Idle processors but queued and timed-out requests; throughput flat at a low number in progress | Asynchronous calls for slow I/O; take work off the request path; a timeout on every call | [8.3](../modules/m08-performance-antipatterns/8-3-synchronous-io-and-improper-instantiation.md) |
| Improper instantiation | Is any expensive object (connection, client, large table, model) created per request instead of once? | A fixed extra delay on every call; a new connection per request; running out of connections or ports at the busy hour | Create once at start-up and share; use a connection pool; check which clients are safe to share | [8.3](../modules/m08-performance-antipatterns/8-3-synchronous-io-and-improper-instantiation.md) (and [1.4](../modules/m01-how-computers-talk/1-4-tcp-and-udp.md)) |
| Monolithic persistence | Does one store hold kinds of data with clashing use (records, logs, job queue, files, search data, cache)? | One database is everyone's bottleneck; slow periods match one activity; huge tables nobody reads | Give each kind of data a store that fits its use ([data placement list](data-placement.md)); separate where patterns clash, not everywhere | [8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md) |
| Noisy neighbor | Which resources and allowances are shared between paths, teams or tools, and what stops one from taking it all? | Slowness at times that match someone else's busy times; "too many requests" for callers who sent little | Measure use per tenant; limits and reserved shares; separate very different workloads; batch work at quiet hours, low priority | [8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md) |
| Retry storm | For each outside call, who retries, how many times, with what waits, and on which errors? | Calls far above real requests during an incident; a short fault becomes a long outage; recovery in waves | Retry in one layer; two or three tries; growing waits with jitter; only errors that can succeed later; a time budget; a circuit breaker | [8.5](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md) (and [1.3](../modules/m01-how-computers-talk/1-3-http.md)) |
| No caching | Is any expensive result recomputed or re-fetched though it repeats often and changes slowly? | The same requests and answers again and again; bills that track traffic for unchanged work; slow every time | Keep the result with a key that includes everything that changes it, permissions included; skip unchanged work (hashes); see the [caching policy](caching-policy.md) | [8.5](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md) |

## How to use it on a design

1. Take the design's diagram and [call map](call-map.md). For each row, point to the box or arrow the question is about. If you
   cannot point to one, the answer is probably "fine"; write why.
2. For every **at risk** answer, write the evidence: the number, the arrow, the setting. "Might be chatty" is not
   evidence; "20 calls per question to the metadata store" is.
3. Check the rows against each other. Fixing one can create another: batching too much becomes extraneous
   fetching; moving all filtering out of the database to cure a busy database fetches too much.
4. Put each **at risk** item with a fix into the [decision log](decision-log.md), and each **open** one into section 10 (open
   questions).

## Checks before a review

1. Every outside call on the question path has a written retry rule and a timeout.
2. No step's number of calls grows with the number of chunks.
3. No heavy work runs inside the request unless the person needs its result to continue.
4. Every resource shared by the document path and the question path has a limit that protects questions.
5. Every expensive, repeated result is either cached (with its staleness rule) or has a written reason not to be.
