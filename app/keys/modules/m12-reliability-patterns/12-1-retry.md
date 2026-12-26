# Key points · 12.1 Retry

## What this lesson covers
at: the retry pattern (trying a failed call again because many faults are brief)
Trying a failed call again, because many faults are brief. **When** to retry, **how long** to wait, **how many** times, and **which work** is safe to repeat.

## A busy tone
at: You phone a shop and get a busy tone
Busy tone? Wait a minute and call again. Number disconnected? Stop calling. And if everyone calls back at the same second, the line is busy again.

## The whole pattern
at: That is the whole retry pattern
Try again when the fault is **brief**, not when it is **permanent**, and don't all come back at once.

## The problem
at: Calls between parts fail, and many failures are
Many failures are **transient**: brief and likely to fix themselves. Give up at the first one, and a person sees an error that would have gone away a second later.

## Sort the faults
at: A **transient fault** can succeed later
A **transient** fault can succeed later. A **permanent** one never will.

**Retry:** time-out · 503 · 429 · dropped connection

**Never:** 400 · 403 · 404

## Wait longer, with jitter
at: Exponential backoff** doubles the wait
**Exponential backoff** doubles the wait: 2, then 4, then 8 seconds. **Jitter** picks a random wait in that range, so callers who failed together don't come back together. A `Retry-After` header? Wait at least that long.

## Budget, and one layer
at: Cap the number of tries
Cap the tries (2 or 3) and the total time. A **retry budget** keeps retries under a small share of calls, say 10%. Only **one layer** retries; every other layer passes the error up.

## Only work that is safe to repeat
at: A time-out does not tell you whether the call failed
A time-out doesn't say whether the call failed or only the reply was lost. Writing a chunk as an upsert: safe to repeat. Adding one to a counter: counts twice. Retry only **idempotent** work.

## When to use it, when not
at: Calls across a network that can have brief faults
Use it for calls across a network: the model provider, the embedding service, the index, the sources. Not for permanent faults, long outages or work that isn't safe to repeat.

## Spot it on a diagram
at: A note on an arrow such as
Look for a note on the arrow: *retry 3× on 429/503/time-out, backoff 2–4–8 s with jitter, 20 s budget*. No note on an arrow to an outside service? Ask.

![Two callers retry a refused call with waits drawn at random from ranges that double, and a twenty-second budget marks where retrying stops](../../.gitbook/assets/diagrams/m12-retry.png)

## Backoff spreads retries
at: Backoff spreads retries; it does not remove them.
**Backoff spreads retries; it does not remove them.** In a one-minute outage the load is still close to **4× normal**. Long faults need a budget or a circuit breaker.

## Why it matters
at: Most errors people see are avoidable.
- Good retries **hide the brief faults** every outside service has.
- Bad ones **turn a blip into an outage**: 3 tries in 2 layers = 9 calls.
- A 429 or 503 means **slow down**.

## The question path
at: The model provider, on the question path.
Only the question service retries: time-out, 429 and 503, **at most 2 retries**, waits from 0–2 s and 0–4 s. After **20 seconds**, give up and show search results. A 400 or 403 is never retried.

## The document path and the counter
at: The embedding service, on the document path.
Nobody is waiting, so the budget is longer, then the **dead-letter queue**. Writes are upserts, so repeats are harmless. A wiki's 503: retry. A 404: remove it from the index. The usage counter: an idempotency key, or no retry.

## Questions for the team
at: Questions to bring to the team
Which layers retry calls to the model provider today, with what waits and limits? Does any client library retry on its own, without anyone choosing to?
