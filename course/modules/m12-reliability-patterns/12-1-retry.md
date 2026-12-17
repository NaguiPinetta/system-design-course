# Lesson 12.1 · Retry

**Covers:** the retry pattern (trying a failed call again because many faults are brief), with its problem, solution, uses, costs and diagram signs; transient and permanent faults; backoff with jitter; retry budgets; why only idempotent operations may be retried; why only one layer should retry; what to do with a 429 or a 503 from the model provider. **Does not cover:** what a retry storm looks like from the outside (Lesson [8.5](../m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md)), timeouts (Lesson [1.4](../m01-how-computers-talk/1-4-tcp-and-udp.md)), how to make work safe to repeat (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)), stopping calls during a long fault (Lesson [12.2](12-2-circuit-breaker.md)), or pacing our own calls under a provider's limit (Lesson [12.4](12-4-throttling-and-rate-limiting.md)).

## 1 · The idea

You phone a shop and get a busy tone. You do not give up on the shop forever; you wait a minute and call again, and usually you get through. If the shop's number has been disconnected, calling again every minute for an hour is pointless. And if everyone who heard the busy tone calls back at exactly the same second, the line is busy again.

That is the whole retry pattern: try again when the fault is brief, not when it is permanent, and do not all come back at once. Module 8 showed retries going wrong (the retry storm); this lesson turns the fix into rules you can write into a design.

Module 12 is about **reliability patterns**: named answers to the question "what happens when a part fails?" Like Module 10, each pattern gets five questions: the problem, the solution, when to use it, when not to, and how to recognise it.

**Retry**

- *The problem.* Calls between parts fail, and many failures are **transient**: brief and likely to fix themselves. A dropped connection, a server restarting, a moment of overload. If the caller gives up at the first failure, a person sees an error for a fault that would have gone away a second later.
- *The solution.* When a call fails with a fault that is likely to pass, wait a little and try again, a limited number of times. The pattern has four parts:
  1. **Sort the faults.** A **transient fault** can succeed later: a time-out, a 503 ("service unavailable, overloaded"), a 429 ("too many requests"), a dropped connection (Lesson [1.3](../m01-how-computers-talk/1-3-http.md)). A **permanent fault** never will: a 400 (the request is wrong), a 403 (not allowed), a 404 (not found). Retry the first kind, never the second.
  2. **Wait, and wait longer each time.** Immediate retries hit the same fault. **Exponential backoff** doubles the wait: up to 2 seconds, then 4, then 8. **Jitter** picks a random wait within that range, so that callers who failed together do not return together. If the service says how long to wait (a `Retry-After` header on a 429 or 503), wait at least that long.
  3. **Set a budget.** Cap the number of tries (often 2 or 3 retries), and cap the total time: past a deadline, stop and tell the person. A **retry budget** goes further: retries may be at most a small share of all calls, say 10%. When a service is mostly failing, a budget stops retries from multiplying the load.
  4. **Retry in one place.** Choose the one layer that retries, usually the one closest to the failing service. Every other layer passes the error up.
- *A precondition: only idempotent operations.* A time-out does not tell you whether the call failed or only the reply was lost. Retrying "write chunk 42-3" is harmless if the write is an upsert; retrying "add one to the usage counter" counts twice. Retry only work that is safe to repeat, or make it safe first with an idempotency key (Lesson 7.5).
- *When to use it.* Calls across a network that can have brief faults: the model provider, the embedding service, the index, the sources.
- *When not to.* Permanent faults. Long outages, where retries only add load; that is the circuit breaker's job (Lesson 12.2). Work that is not safe to repeat. A person who is waiting, once the time budget is spent. The costs: slower failures (the person waits through the retries), extra load at the worst moment, and settings to keep consistent.
- *How to recognise it on a diagram.* A note on an arrow such as "retry 3× on 429/503/time-out, backoff 2–4–8 s with jitter, 20 s budget". If an arrow to an outside service has no such note, ask. If two arrows on the same path both say "retry", that is the Module 8 warning sign.

![Two callers retry a refused call with waits drawn at random from ranges that double, and a twenty-second budget marks where retrying stops](../../.gitbook/assets/diagrams/m12-retry.png)

*Each wait is drawn at random from a range that doubles. Two callers following the same rules come back at different moments. Past the time budget, the caller stops and says so. All numbers are examples.*

**Backoff spreads retries; it does not remove them.** This is the part most often misunderstood. If the provider fails for a whole minute, each question still makes its three retries, just later and more spread out. The load during that minute is still close to four times normal. Backoff and jitter are for brief faults and for breaking up synchronised waves. For long faults you need a budget or a breaker.

## 2 · Why it matters

- **Most errors people see are avoidable.** A good retry policy hides the brief faults that every outside service has.
- **A bad one turns a blip into an outage.** Lesson 8.5 showed how three tries in two layers become nine calls per question.
- **It is a contract with the provider.** A 429 or 503 asks callers to slow down; retrying at once ignores it.

## 3 · In our pipeline

- **The model provider, on the question path.** The question service is the one layer that retries; the chat app does not. A sensible starting policy, for example: retry on time-out, 429 and 503 only; at most 2 retries; waits drawn from 0–2 s and 0–4 s; respect `Retry-After`; give up after 20 seconds in total and show search results with "answers are slow right now". A 400 or 403 is never retried: it is a bug or a permission, and trying again changes nothing.
- **The embedding service, on the document path.** A person is not waiting, so the budget can be longer: more retries, longer waits, and then the message goes back to the queue or to the dead-letter queue (Lesson [7.6](../m07-asynchronism/7-6-putting-it-together.md)). Writes are upserts keyed on document id and chunk number, so a repeated write is harmless.
- **The sources.** A wiki answering 503 during maintenance is transient; a document answering 404 was deleted and should leave the index, not be retried.
- **The usage counter.** "Add this question's cost to today's total" is not idempotent. Either it carries an idempotency key, or it is not retried.

Questions to bring to the team:

- Which layers retry calls to the model provider today, with what waits and what limits?
- Does any client library retry on its own, without anyone having chosen to?

## 4 · Try it

Example numbers. Ten minutes.

> 10 questions a second reach the question service. The model provider refuses everything for 4 seconds (a blip), then works again. Policy A: 3 retries, no wait. Policy B: 3 retries, waits drawn from 0–2, 0–4 and 0–8 seconds. A separate scenario: the provider is down for 60 seconds.

1. Under policy A, how many calls does one question make during the blip, and how many of those can succeed?
2. Under policy B, a question fails at the start of the blip. When might its retries happen, and is it likely to be answered?
3. During the 60-second outage, roughly how many calls a second reach the provider under each policy?
4. Which of these calls should never be retried: a 403 from the model provider, a time-out writing chunk 42-3, a time-out adding to the usage counter, a 503 from a wiki?

**What you should see:** (1) Four calls within a fraction of a second, all inside the blip, so none succeed: the person sees an error and the provider saw four times the load. (2) The first retry comes within 2 seconds (probably still inside the blip), the second within a further 4, the third within a further 8; at least one is very likely to land after the blip, so the question is answered. (3) About 40 a second under both: four calls per question, spread out under B but not fewer. That is why long faults need a budget or a breaker. (4) The 403 (permanent) and the usage counter (not idempotent, unless it carries an idempotency key). The chunk write is an upsert and the wiki's 503 is transient.

## 5 · Check yourself

1. What is the difference between a transient and a permanent fault? **A transient fault is brief and can succeed if tried again later (time-out, 429, 503); a permanent fault will fail every time (400, 403, 404).**
2. What do exponential backoff and jitter each add? **Backoff makes each wait longer than the last; jitter makes the wait random, so callers who failed together do not return together.**
3. Why does backoff alone not protect a provider during a long outage? **Each request still makes all its retries, only later; the total load stays several times normal. A retry budget or a circuit breaker reduces it.**
4. Why must a retried operation be idempotent? **A time-out does not say whether the work happened; if it did, a retry does it again, which is harmless only if repeating has no extra effect.**
5. Why should only one layer retry? **Retries in several layers multiply: three tries in two layers is up to nine calls for one request.**

## 6 · Design note

In section 6 of your design document, write a retry policy for every call to an outside service: which errors are retried, how many times, the waits (with jitter), the total time budget, which layer retries, and why the operation is safe to repeat. Mark every number as a proposal.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Retry pattern", and the guidance on transient fault handling.
- Betsy Beyer and others (eds.), *Site Reliability Engineering* (O'Reilly, 2016): chapters "Handling Overload" and "Addressing Cascading Failures", on retry budgets and retry amplification.
- Michael T. Nygard, *Release It!*, second edition (Pragmatic Bookshelf, 2018): stability patterns, on timeouts and retries.
- Lessons 1.3, 1.4, 7.5 and 8.5 of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

You phone a shop and get a busy tone. You don't give up on the shop forever. You wait a minute and call again, and usually you get through. But if the number has been disconnected, calling every minute for an hour is pointless. And if everyone who heard the busy tone calls back at exactly the same second, the line is busy again.

That's the whole retry pattern, in three sentences. Try again when the fault is brief. Don't try again when it's permanent. And don't all come back at once.

[ pause ]

This module is about reliability patterns. Named answers to one question: what happens when a part fails? Same five questions as in module ten. The problem, the solution, when to use it, when not to, and how to spot it on a diagram.

The problem first. Calls between parts fail. And many failures are transient. That means brief, and likely to fix themselves. A dropped connection. A server restarting. A moment of overload. If the caller gives up at the first failure, a person sees an error for a fault that would have gone away a second later.

The solution has four parts.

One. Sort the faults. A time-out, a five hundred and three that means overloaded, a four hundred and twenty-nine that means too many requests. Those can succeed later. A four hundred, a four hundred and three, a four hundred and four. Those will fail every time. Retry the first kind. Never the second.

Two. Wait, and wait longer each time. That's exponential backoff. Up to two seconds, then four, then eight. And add jitter, which means the wait is picked at random inside that range. So callers who failed together don't return together. If the service tells you how long to wait, wait at least that long.

Three. Set a budget. Two or three retries at most. A total time limit, after which you stop and tell the person. And ideally a retry budget, a rule that retries may only be a small share of all calls. Say ten percent.

Four. Retry in one place only. Pick the layer closest to the failing service. Everyone else passes the error up.

[ pause ]

There's a precondition. Only retry work that is safe to repeat. A time-out doesn't tell you whether the call failed, or only the reply got lost. Writing chunk forty-two dash three as an upsert, fine. Adding one to a usage counter, not fine. It counts twice. Make it safe first, with an idempotency key, from lesson seven point five.

When not to retry? Permanent faults. Work that isn't safe to repeat. A person who has already waited past the time budget. And long outages.

That last one deserves a moment, because it's the most misunderstood point in this lesson. Backoff spreads retries out. It doesn't remove them. If the provider is down for a whole minute, every question still makes its three retries. Just later, and more spread out. The load during that minute is still about four times normal. Backoff and jitter are for brief faults, and for breaking up waves of callers who return together. For long faults, you need a budget, or the next pattern: the circuit breaker.

[ pause ]

On a diagram, look for a note on an arrow. Something like: retry three times on four twenty-nine, five oh three and time-outs, backoff two, four, eight seconds with jitter, twenty-second budget. If an arrow to an outside service has no such note, ask. If two arrows on the same path both say retry, that's the warning sign from module eight.

In our pipeline, the question service is the one layer that retries the model provider. The chat app doesn't. A starting policy might be: two retries, random waits up to two and then four seconds, respect the provider's retry-after, and after twenty seconds in total, show search results with a note that answers are slow right now. A four hundred and three is never retried. It's a permission, and trying again changes nothing.

On the document path, nobody is waiting, so the budget can be longer, and a message that keeps failing goes to the dead-letter queue. Chunk writes are upserts, so repeating them is harmless. A wiki answering five oh three during maintenance is transient. A document answering four oh four has been deleted. Remove it from the index. Don't retry it.

For your design document, write a retry policy for every call to an outside service. Which errors, how many times, what waits, what total budget, which layer, and why the work is safe to repeat.

Next: what to do when retrying stops making sense. The circuit breaker.

</details>
