# Key points · 12.4 Throttling and rate limiting

## What this lesson covers
at: two patterns that limit how fast work flows, seen from opposite ends
Two patterns that limit how fast work flows. **Throttling** protects our service from its callers. **Rate limiting** paces our own calls under a provider's limit.

## Two loaves, ten sacks
at: A popular bakery puts a sign on the door
"Two loaves per customer" means nobody takes the whole batch. The baker also spreads flour orders across the week, because the mill delivers **at most ten sacks** a day.

## Same arithmetic, opposite direction
at: The sign on the door is **throttling**
**Throttling** limits what callers may ask of us. **Rate limiting** limits what we ask of someone else. Same arithmetic, **opposite direction**.

## Callers do not coordinate
at: Our service has a capacity, and callers do not coordinate.
A script asking every second, a tool sending **5,000 questions** in a batch, everyone at 9:00. Without limits, one caller uses up what others need, or a rush overloads the service.

## Quotas and the token bucket
at: Measure what each caller uses
Give each caller a **quota**: 30 questions a minute per person, 600 per tool. A **token bucket** refills steadily and holds a few spare tokens for bursts. An empty bucket means "wait".

## 429 and graceful degradation
at: Return **429 Too Many Requests** with a
Past the quota, return **429** with **`Retry-After`**: "try again in 20 seconds". When the whole service is busy, drop optional work, such as written answers: **graceful degradation**.

## When to throttle, and its costs
at: Any service with more than one caller and a capacity
Use it for any service with several callers and costly capacity; it **buys time** while copies start. Avoid quotas so low that normal use hits them. Costs: some refused requests, quotas to explain, a way to ask for more.

## Spot throttling
at: 30 questions/min per person, 600/min per tool key, 429 + Retry-After
Look for a note at the entrance, often a gateway: *30 questions/min per person, 600/min per tool key, 429 + Retry-After*, and a **dashed arrow back** labelled 429.

## Workers that go over the limit
at: We call a provider with a limit
The provider allows **600 requests a minute**. Workers that don't know about each other go over, collect 429s, retry and **waste the allowance**. The question path starts failing too.

## Pace our own calls
at: so that, together, they stay under the provider's limit
All workers draw from **one shared token bucket** just below the limit; no token means wait. Bursts wait in a queue. **Reserve a share** for the question path, and still respect `Retry-After`.

## The limit lives in one place
at: Rate limiting enforces the pace even when work and speeds vary
Rate limiting enforces the pace as work varies: **the limit lives in one place**, not five. Use it for outside services with a published limit, and for bulk work like re-indexing.

## When not to pace
at: When the provider has no meaningful limit and our load is small.
Skip it with no real limit and small load. Don't make a person wait for a token while the allowance is idle. Spot it: a note like **"pace: 540/min shared (limit 600)"**, often next to a queue.

## Why it matters
at: Fairness is a design decision.
- **Fairness is a design decision**: otherwise the loudest wins.
- **A 429 with a time** tells callers what to do.
- **Pacing saves the allowance**: refused calls spend it on nothing.

## Throttling and degrading here
at: Throttling at the entrance.
Each person gets **30 a minute with a burst of 5**; tools get keys and larger quotas. The quota follows the person, not the address. When busy, batch tools get **search results only**; people keep written answers.

## Pacing and reading the 429
at: Pacing the document path.
Embedding workers and the re-index share **one token bucket** with a share reserved for questions: a long queue, not a wall of 429s. A provider 429 means our pacing is wrong: a **dashboard signal**.

## Questions for the team
at: Can one person or tool use up the provider's allowance for everyone?
Can one person or tool use up the provider's allowance for everyone? What are the provider's **actual limits**, and which part of the pipeline knows them?
