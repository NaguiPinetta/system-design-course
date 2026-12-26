# Lesson 11.2 · Sidecar and ambassador

**Covers:** the sidecar (a helper process deployed next to each service to do shared chores such as logging, metrics and checking who is calling) and the ambassador (a helper that handles a service's outgoing calls: retries, keys, rate limits), each with its problem, solution, uses, costs and diagram signs. **Does not cover:** what logs, metrics and correlation IDs are (Lesson [9.5](../m09-monitoring/9-5-instrumentation-visualization-and-alerts.md)), why careless retries cause a retry storm (Lesson [8.5](../m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md)), retry and throttling as reliability patterns in depth (Module 12), or the shared front door for outside traffic (Lesson [11.3](11-3-gateway-routing-offloading-and-aggregation.md)).

## 1 · The idea

A rally driver focuses on the road. Beside her sits a co-driver who reads the notes, keeps time and talks to the organisers. The co-driver travels in the same car, starts and stops with it, and does the same job whichever driver is at the wheel. The driver never has to learn timekeeping.

**Sidecar**

The name comes from the small seat bolted to the side of a motorbike: attached, travelling everywhere with it, but a separate thing.

- *The problem.* Every service needs the same chores: write structured logs with a correlation ID, report metrics, check that a caller really is who it claims to be, encrypt traffic between services. Built into each service, the chores are written several times, in several languages, and drift apart. Updating the logging format means changing and releasing every service.
- *The solution.* Run the chores as a **separate helper process** deployed alongside each copy of the service, on the same machine, started and stopped with it. The service talks to its sidecar over a local connection, which is fast and never leaves the machine. The sidecar ships logs and metrics to monitoring and checks incoming callers. The service code only does its own job.
- *When to use it.* Many services, especially in different languages; chores owned by a platform or operations team rather than each service team; chores that must change without releasing every service.
- *When not to.* One or two services in one language: a shared code library does the same job with fewer moving parts. The costs: a sidecar for every copy, so 40 worker copies mean 40 sidecars using memory and processor time; a small delay on each local hop; and one more thing that can fail. If the sidecar dies, the worker may lose its logs or refuse callers it can no longer check, so a sidecar needs its own health check (Lesson [9.1](../m09-monitoring/9-1-health-and-availability-monitoring.md)).
- *How to recognise it on a diagram.* A small box attached to every copy of a service, inside the same outline, with arrows from it to monitoring or security parts rather than to other services.

**Ambassador**

An ambassador is a sidecar with one specific job: representing the service to a **remote** service. The service makes a plain local call; the ambassador makes the real one.

- *The problem.* Calls to an outside service, such as a model provider, need care: attach the secret key, wait and retry when the provider says "too many requests", give up after a set time, stay under the provider's limit, record each call. Done in every caller, this is repeated, inconsistent, and puts the secret key into every program.
- *The solution.* Route outgoing calls through an ambassador next to the service. It holds the key, so the service code never sees it. It retries with growing, slightly random waits so many callers do not retry in step (Lesson 8.5). It enforces a timeout and a local rate limit, and reports every call.
- *When to use it.* Several services call the same outside service; the calling rules must be the same everywhere; secrets should live in as few places as possible.
- *When not to.* When retry decisions depend on what the caller is doing. A person waiting for an answer may prefer a fast "try again" message to three silent retries. The costs: another component per copy; retries hidden from the caller, which make failures slower to notice; and **retries that multiply**. If the worker retries three times and the ambassador also retries three times, one failure becomes nine calls. Decide which layer retries, and only that one. A per-copy ambassador also sees only its own traffic: keeping a limit shared by all copies needs a split budget or a shared counter.
- *How to recognise it on a diagram.* A box on the outgoing arrow between a service and an outside system, labelled with retries, keys or limits.

![An embedding worker with two helpers deployed next to it: a sidecar that ships logs and metrics and checks callers, and an ambassador that adds the key, retries and keeps under the model provider's limit](../../.gitbook/assets/diagrams/m11-sidecar-ambassador.png)

*The worker does only its job. The sidecar handles chores every service shares; the ambassador handles every call to the outside service.*

## 2 · Why it matters

- **Shared chores stay identical.** One logging helper means every log line has the same fields and the same correlation ID, which is what makes tracing a question across parts possible (Lesson 9.5).
- **Secrets live in fewer places.** A key held only by the ambassador cannot leak from a worker's logs or error messages.
- **The cost is per copy.** Helpers are cheap for one service and expensive across a large fleet. That multiplication is the real decision.

## 3 · In our pipeline

**Sidecars next to the workers.** Say the fetch, clean, chunk, embed and index workers are written by two teams in two languages. A sidecar next to each copy collects their logs and adds the correlation ID from the job message if a worker forgot it, reports how many jobs each copy finished and how long they took, and checks that calls to the worker's small status endpoint come from monitoring and nothing else. When the operations team adds a field to every log line, they update the sidecar, not five workers.

**An ambassador for the model provider.** The embedding workers and the answer service both call the model provider, which allows, for example, 600 calls a minute. An ambassador next to each copy holds the key, sets a timeout of, say, 20 seconds, and retries a "too many requests" or a server error at most twice, with growing waits. Because there are several copies, each ambassador gets a share of the limit: with five embedding copies and two answer copies, a split such as 60 a minute per embedding copy and 150 per answer copy keeps the total at 600 and gives questions priority. The answer path's ambassador retries once at most: a person is waiting.

A modest alternative: if all workers share one language, a well-kept library can do the same jobs without extra processes. The pattern earns its place when languages, teams or release speeds differ.

Questions to bring to the team:

- Where does the model provider's key live today, and how many programs can read it?
- If a worker retries a failed model call, does anything underneath it retry too?

## 4 · Try it

Example numbers: 6 embedding worker copies, each with an ambassador. The model provider allows 900 calls a minute. Each ambassador retries a failed call up to 3 times; the worker code also retries a failed job up to 2 times. Ten minutes.

1. During an outage, how many calls can one failed chunk cause at most?
2. What happens to the total calls a minute if every copy keeps retrying during an outage?
3. How would you share the 900-call limit across the copies, and what changes if 3 more copies start?
4. Which retry layer would you remove, and why?

**What you should see:** (1) Each of 3 job attempts (1 try plus 2 retries) makes up to 4 calls (1 plus 3 retries): 12 calls for one chunk. (2) It multiplies the load just when the provider is struggling: a retry storm (Lesson 8.5). Growing, random waits and a retry cap soften it; Module 12 adds the circuit breaker, which stops calling altogether for a while. (3) 900 ÷ 6 = 150 a minute each. With 9 copies, either lower each share to 100, or the total exceeds the limit. Shares must follow the number of copies, so the budget belongs in configuration (Lesson [11.5](11-5-external-configuration-store.md)). (4) Usually keep one layer: the ambassador for short, automatic retries of single calls, and the job queue's own retry and dead-letter queue for whole jobs (Lesson [7.6](../m07-asynchronism/7-6-putting-it-together.md)), with the worker's in-code retries removed.

## 5 · Check yourself

1. What is a sidecar? **A helper process deployed alongside each copy of a service, started and stopped with it, that handles shared chores such as logs, metrics and checking callers.**
2. When is a shared library a better choice than a sidecar? **With few services written in one language, where a library does the same job with fewer processes to run.**
3. How is an ambassador different from a general sidecar? **It is a sidecar for outgoing calls: it represents the service to a remote service, adding keys, retries, timeouts and rate limits.**
4. Why can retries in an ambassador be dangerous? **They multiply with retries in other layers and hide failures; one failure can become many calls during an outage.**
5. Why does a per-copy ambassador make a shared limit harder? **Each sees only its own traffic, so the shared limit must be split into per-copy shares or tracked by a shared counter.**

## 6 · Design note

In section 6 of your design document (deep dives), list every outside service the pipeline calls. For each, write where the key lives, which single layer retries and how many times, the timeout, and how the provider's limit is shared between the parts that call it.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Sidecar pattern" and "Ambassador pattern".
- Lessons 8.5, 9.1 and 9.5 of this course; Module 12 for retry, circuit breaker and throttling.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Think of a rally car. The driver focuses on the road. Beside her sits a co-driver, who reads the route notes, keeps time, and talks to the organisers. The co-driver rides in the same car, starts and stops with it, and does the same job whoever is driving. The driver never has to learn timekeeping.

That's a sidecar.

[ pause ]

The name comes from the little seat bolted to the side of a motorbike. Attached, going everywhere with it, but a separate thing.

The problem it solves: every service needs the same chores. Writing logs with a correlation ID. Reporting metrics. Checking that a caller really is who it says it is. If each service does those chores itself, they get written five times, in two languages, and slowly drift apart. And changing the log format means releasing every service.

The solution: run the chores as a separate helper process, deployed next to each copy of the service. Same machine. Started and stopped together. The service talks to its sidecar over a local connection that never leaves the machine. The sidecar ships the logs, reports the metrics, checks the callers. The service code only does its own job.

[ pause ]

But be honest about the cost. Every copy gets its own sidecar. Forty worker copies means forty sidecars, all using memory. Each local hop adds a little delay. And the sidecar can fail. If it dies, the worker might lose its logs, or refuse callers it can't check any more. So the sidecar needs a health check of its own.

And if you only have two services, in one language? A shared code library does the same job with fewer moving parts. The sidecar earns its place when there are many services, different languages, or a separate team that owns the chores.

On a diagram, look for a small box attached to every copy of a service, inside the same outline, with arrows going to monitoring or security.

[ pause ]

The second pattern is the ambassador. An ambassador is a sidecar with one specific job: representing the service to a remote service.

The problem: calls to an outside service, like a model provider, need care. Attach the secret key. Wait and retry when the provider says too many requests. Give up after a set time. Stay under the provider's limit. Done in every caller, that's repeated, it's inconsistent, and the secret key ends up in every program.

So the service makes a plain local call to its ambassador, and the ambassador makes the real one. It holds the key, so the worker never sees it. It retries with waits that grow, and are a little random, so many callers don't retry in step. It sets a timeout. It keeps under a rate limit. And it records every call.

[ pause ]

Two traps.

The first: retries multiply. If the worker retries three times, and the ambassador underneath also retries three times, one failure becomes nine calls. Right when the provider is struggling. That's the retry storm from lesson eight point five. So decide which layer retries. Only one.

The second: each ambassador only sees its own traffic. Say the provider allows six hundred calls a minute, and seven copies call it. No single ambassador knows what the others are doing. So you split the limit into shares, for example sixty a minute for each embedding copy and a hundred and fifty for each answer copy. And when you add copies, the shares have to change.

One more thing. The answer path should retry once at most. A person is waiting, and a quick "please try again" beats a long silence.

On a diagram, an ambassador sits on the outgoing arrow, between a service and an outside system, labelled with retries, keys or limits.

[ pause ]

In our pipeline: sidecars next to the fetch, clean, chunk, embed and index workers, so every log line looks the same and carries the correlation ID. Say two teams write those workers, in two different languages. When the operations team wants a new field on every log line, they change the sidecar once. Not five workers, not two codebases. The sidecar can also check that calls to each worker's small status page come from monitoring, and from nothing else.

And an ambassador next to everything that calls the model provider, holding the key and keeping each copy to its share.

For your design document, list every outside service the pipeline calls. Where the key lives, which single layer retries, the timeout, and how the limit is shared.

Next: one front door for everything outside, and what it should and shouldn't do.

</details>
