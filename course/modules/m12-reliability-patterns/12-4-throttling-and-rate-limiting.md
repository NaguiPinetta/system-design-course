# Lesson 12.4 · Throttling and rate limiting

**Covers:** two patterns that limit how fast work flows, seen from opposite ends. Throttling: protecting our service from its callers, with per-user quotas, a 429 answer with `Retry-After`, and reduced service instead of refusal. Rate limiting: pacing our own calls so they stay under a provider's limit. Each with its problem, solution, uses, costs and diagram signs. **Does not cover:** queues that absorb bursts (Lesson [10.1](../m10-messaging-and-data-patterns/10-1-queue-based-load-leveling-and-competing-consumers.md)), back pressure on a growing queue (Lesson [7.3](../m07-asynchronism/7-3-back-pressure.md)), where in the request path the limit is enforced (gateway offloading, Lesson [11.3](../m11-design-and-implementation-patterns/11-3-gateway-routing-offloading-and-aggregation.md)), or retry rules (Lesson [12.1](12-1-retry.md)).

## 1 · The idea

A popular bakery puts a sign on the door: "Two loaves per customer." Nobody is turned away; one customer simply cannot buy the whole morning's batch. Down the road, the same bakery orders flour from a mill that delivers at most ten sacks a day. The baker does not phone the mill fifty times on Monday; she spreads her orders across the week so that every order is accepted.

The sign on the door is **throttling**: limiting what callers may ask of us. The careful ordering is **rate limiting**: limiting what we ask of someone else. Same arithmetic, opposite direction.

**Throttling**

- *The problem.* Our service has a capacity, and callers do not coordinate. One person pastes a script that asks a question every second; a team connects a tool that sends 5,000 questions in a batch; the whole company opens the chat at 9:00. Without limits, one caller can use up what everyone else needs (the noisy neighbor of Lesson [8.4](../m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md)), or a sudden rush can overload the service before more capacity can be added.
- *The solution.* Measure what each caller uses, and when a caller goes past its share, do something deliberate instead of letting the service fall over. The usual pieces:
  - **A quota per caller.** For example, 30 questions a minute per person, 600 a minute per connected tool, each identified by who is signed in or by its key. A common way to count is a **token bucket**: each caller has a bucket that refills at a steady rate (say one token every 2 seconds) and holds a few spare tokens for short bursts; each request takes a token; an empty bucket means "wait".
  - **A clear answer when the quota is used.** Return **429 Too Many Requests** with a **`Retry-After`** header that says when to come back (Lesson [1.3](../m01-how-computers-talk/1-3-http.md)). A well-behaved caller waits that long; a person sees "you are asking very fast; try again in 20 seconds".
  - **Reduced service instead of refusal.** When the whole service is busy, drop optional work: search results without a written answer, no follow-up suggestions, people served before batch tools. The SRE book calls this **graceful degradation**.
- *When to use it.* Any service with more than one caller and a capacity that costs money or cannot grow instantly. It also buys time while more copies start (Lesson [4.5](../m04-handling-traffic/4-5-horizontal-scaling.md)): throttle the excess for a minute rather than fall over.
- *When not to.* A quota so low that normal use hits it, which turns protection into a daily annoyance. Throttling as a substitute for capacity that is simply missing. The costs: some legitimate requests are refused or reduced, quotas must be chosen and explained, and callers need a way to ask for more.
- *How to recognise it on a diagram.* A note at the entrance (often on a gateway): "30 questions/min per person, 600/min per tool key, 429 + Retry-After". A dashed arrow back to the caller labelled 429.

**Rate limiting (the pattern)**

- *The problem.* We call a provider with a limit: for example 600 requests a minute and a cap on the amount of text processed per minute. Our many workers do not know about each other; each sends as fast as it can, and together they go over the limit, collect 429s, retry, and waste part of the allowance on refused calls. The question path, sharing the same allowance, starts failing too.
- *The solution.* **Pace our own calls** so that, together, they stay under the provider's limit. All workers draw from one shared counter or token bucket sized just below the limit; a worker that finds no token waits instead of calling. Bursts wait in a queue in front of the workers (Lesson 10.1), not in a pile of refused calls. Reserve part of the allowance for the question path (the bulkhead of Lesson [12.3](12-3-bulkhead.md)), and still handle the occasional 429 with a retry that respects `Retry-After`.
- *What is new here.* Lesson 10.1 sized workers to match the limit. Rate limiting enforces the pace even when work and speeds vary: the limit lives in one place, not as an assumption in five.
- *When to use it.* Any outside service with a published limit, especially a shared one. Bulk work such as re-indexing, where finishing later is fine but wasting the allowance is not.
- *When not to.* When the provider has no meaningful limit and our load is small. Do not pace a person's question so tightly that they wait for a token while the allowance is idle; give the question path its reserved share instead. The costs: one more shared part (the counter), work that waits on purpose, and a limit to update when the contract changes.
- *How to recognise it on a diagram.* A box or note between our workers and the provider such as "pace: 540/min shared (limit 600)", often next to a queue.

## 2 · Why it matters

- **Fairness is a design decision.** Without throttling, the loudest caller gets the most.
- **A 429 with a time is a kindness.** It tells callers what to do and makes retry storms less likely.
- **Pacing saves the allowance for real work.** Every refused call is part of the limit spent on nothing.

## 3 · In our pipeline

- **Throttling at the entrance.** The question service (or the gateway in front of it) gives each signed-in person a quota, for example 30 questions a minute with a burst of 5, and each connected tool its own key and a larger quota. Past it: 429, `Retry-After`, and a plain message in the chat. Access control already knows who is asking, so the quota can follow the person, not the network address.
- **Degrading when the whole service is busy.** If the model provider is the bottleneck, the question service can give search results without a written answer to low-priority callers (a batch tool), and keep written answers for people. The same fallback as the circuit breaker in Lesson 12.2, used on purpose.
- **Pacing the document path.** The embedding workers and the re-index share one token bucket sized below the provider's limit, with a fixed share reserved for questions. A source reorganised overnight produces a long queue, not a wall of 429s.
- **Reading the provider's 429.** If the provider still answers 429, our pacing is wrong or the limit changed: a signal for the dashboard, not only something to retry.

Questions to bring to the team:

- Can one person or tool use up the provider's allowance for everyone?
- What are the provider's actual limits, and which part of our pipeline knows them?

## 4 · Try it

Example numbers. Ten minutes.

> The model provider allows 600 requests a minute for our whole account. At the busy hour, people ask about 300 questions a minute. A re-index job has 6 workers that can each send 100 requests a minute. One person runs a script that asks 120 questions a minute.

1. With no limits at all, how many requests a minute could reach the provider at the busy hour? What happens?
2. Propose a per-person quota. Does it stop the script without bothering normal users?
3. Size a shared pace for the re-index that leaves room for questions.
4. What should the script's owner see, and what should a well-written script do?
5. Which of the two patterns protects us, and which protects the provider?

**What you should see:** (1) 300 + 600 + 120 = 1,020 a minute against a limit of 600: about 420 are refused, question and re-index alike; retries add more. (2) For example 30 questions a minute with a burst of 5: a person rarely asks more than a few a minute, so only the script is slowed, to 30. (3) Questions now need at most about 300 + 30 = 330; pace the re-index at about 200 a minute, which keeps the total near 530, under 600 with headroom. The re-index takes longer; questions are not refused. (4) A 429 with `Retry-After` and a clear message; the script should wait the stated time, not retry at once. (5) Throttling protects our service from callers; rate limiting protects the provider (and our allowance) from us.

## 5 · Check yourself

1. What is the difference between throttling and rate limiting in this lesson? **Throttling limits what callers may ask of our service; rate limiting paces the calls we make to someone else's, to stay under their limit.**
2. What should a throttled caller receive? **A 429 Too Many Requests with a Retry-After that says when to try again, and for a person, a plain message.**
3. Name one alternative to refusing a request when the service is busy. **Reduced service: for example, search results without a written answer, or serving people before batch tools.**
4. Why do many workers need a shared pace instead of each pacing itself? **Each worker alone stays under the limit, but together they go over it; only a shared counter knows the total.**
5. How does rate limiting relate to queue-based load leveling? **The queue holds the burst; the shared pace decides how fast the workers drain it, so the provider's limit is never exceeded.**

## 6 · Design note

In section 6 of your design document, write the quotas you propose for people and for connected tools, what each sees when it reaches its quota, and how the team can raise a quota. Then write the shared pace for each outside service with a limit, and the share reserved for the question path.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Throttling pattern" and "Rate Limiting pattern".
- Betsy Beyer and others (eds.), *Site Reliability Engineering* (O'Reilly, 2016): "Handling Overload", on per-customer limits, graceful degradation and client-side throttling.
- Michael T. Nygard, *Release It!*, second edition (Pragmatic Bookshelf, 2018): stability patterns, on shedding load and protecting a service from its callers.
- Lessons 1.3, 7.3, 10.1, 11.3 and 12.3 of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A popular bakery puts a sign on the door. Two loaves per customer. Nobody's turned away. One customer just can't buy the whole morning's batch. Down the road, the same bakery orders flour from a mill that delivers at most ten sacks a day. The baker doesn't phone the mill fifty times on Monday. She spreads her orders across the week, so every one is accepted.

The sign on the door is throttling. Limiting what callers may ask of us. The careful ordering is rate limiting. Limiting what we ask of someone else. Same arithmetic. Opposite direction.

[ pause ]

Throttling first. Our service has a capacity, and callers don't coordinate. One person runs a script that asks a question every second. A team connects a tool that sends five thousand questions in one batch. The whole company opens the chat at nine. Without limits, one caller can use up what everyone else needs. Or a sudden rush can overload the service before more capacity arrives.

The solution: measure what each caller uses, and when a caller goes past its share, do something deliberate. Instead of letting the service fall over.

That starts with a quota per caller. Say thirty questions a minute per person. A common way to count is a token bucket. Each caller has a bucket that refills at a steady rate, with a few spare tokens for short bursts. Each request takes a token. An empty bucket means wait.

When the quota's used up, answer clearly. A four hundred and twenty-nine, too many requests, with a retry-after that says when to come back. A good caller waits exactly that long. A person sees a plain message: you're asking very fast, try again in twenty seconds.

And when the whole service is busy, refusal isn't the only option. You can reduce the service instead. Search results without a written answer. Or people first, batch tools second. That's called graceful degradation.

The costs? Some real requests get refused or reduced. Quotas have to be chosen, and explained. And callers need a way to ask for more. A quota so low that normal use hits it is just a daily annoyance.

[ pause ]

Now rate limiting, the other direction. We call a model provider with a limit. Say six hundred requests a minute for our whole account. Our calls come from many workers that don't know about each other. Each one sends as fast as it can. Together they go over the limit, collect four twenty-nines, retry, and waste part of the allowance on refused calls. And the question path, sharing that allowance, starts failing too.

The solution: pace our own calls. All workers draw from one shared counter, sized just below the provider's limit. A worker that finds no token waits instead of calling. Bursts wait in a queue in front of the workers, like in lesson ten point one, instead of piling up as refused calls. Reserve a share for the question path. That's the bulkhead again. And still handle the odd four twenty-nine with a retry that respects retry-after.

Why a shared counter? Because each worker on its own stays under the limit. Only the total goes over. And only a shared counter knows the total.

On a diagram, throttling shows up as a note at the entrance, often on a gateway. Thirty a minute per person, four twenty-nine plus retry-after. Rate limiting shows up between our workers and the provider. Pace, five hundred and forty a minute, shared.

[ pause ]

In our pipeline, each signed-in person gets a quota, and each connected tool gets its own key and a bigger one. Access control already knows who's asking, so the quota follows the person. When the provider is the bottleneck, batch tools get search results only, and people keep their written answers. The embedding workers and the re-index share one paced allowance, with a slice kept for questions. And if the provider still answers four twenty-nine, our pacing is wrong, or the limit changed. That belongs on the dashboard.

For your design document, write the quotas, what callers see when they hit them, how to raise them, and the shared pace for every outside service with a limit.

That completes the first four reliability patterns: retry, circuit breaker, bulkhead, and throttling. Now is a good moment to open Lab fifteen, the retry storm and circuit breaker simulator, and watch them work together. Then, in lesson twelve point five, we turn to a different kind of failure. When a job with several steps fails halfway, how do you undo the steps that already happened? Compensating transactions, and the saga.

</details>
