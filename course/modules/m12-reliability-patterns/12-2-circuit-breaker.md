# Lesson 12.2 · Circuit breaker

**Covers:** the circuit breaker pattern (stop calling a part that keeps failing, fail fast, and test it now and then), with its problem, solution, uses, costs and diagram signs; the closed, open and half-open states; what the person sees while it is open (a fallback); how a breaker and retries work together. **Does not cover:** retry rules (Lesson [12.1](12-1-retry.md)), keeping one workload from starving another (Lesson [12.3](12-3-bulkhead.md)), health checks that remove a broken copy from a load balancer (Lesson [4.2](../m04-handling-traffic/4-2-load-balancers.md)), or alerts that wake a person (Lesson [9.5](../m09-monitoring/9-5-instrumentation-visualization-and-alerts.md)).

## 1 · The idea

The fuse box in a house does not wait for a faulty kettle to set the wiring on fire. When too much current flows, the switch trips and the circuit goes dead. The rest of the house keeps working. Once the kettle is fixed, someone flips the switch back, and if the fault is still there, it trips again at once.

Software borrowed the idea, and Michael Nygard's book *Release It!* made it famous. A **circuit breaker** sits in front of a call to another part, counts failures, and when there are too many, stops making the call for a while.

**Circuit breaker**

- *The problem.* Retries handle brief faults. When a part is down for minutes, every call waits for a time-out, fails, and is retried. People stare at a spinner for twenty seconds and then see an error. Each waiting call holds a worker. And the extra calls land on the failing part just when it is trying to recover (Lesson [8.5](../m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md)).
- *The solution.* Put a small piece of logic in front of the call that works like a switch with three states:
  - **Closed** (normal). Calls go through. The breaker counts results over a recent window, for example the last 20 seconds. When failures reach a threshold (say half of at least 20 calls), it trips.
  - **Open.** Calls do not go through at all. Every attempt fails at once, without waiting, and the caller shows a **fallback**: a reduced but useful answer. No retries are sent; the breaker has already decided the fault is not brief. After a set time (say 10 seconds) it moves on.
  - **Half-open.** A few trial calls are let through; everyone else still gets the fallback. If the trials succeed, the breaker closes. If one fails, it opens again for another period.
- *What is new here.* The breaker turns a slow failure into a fast one. A person who would have waited twenty seconds for an error gets the fallback in a fraction of a second. And the failing part gets quiet time to recover, because nobody is calling it.
- *When to use it.* Calls to a part that can fail for longer than a few seconds, where waiting is costly and a fallback exists: an outside model provider, a search index, a source system.
- *When not to.* Calls to something local and fast, where failure is better handled directly. When there is no sensible fallback and no other work to protect. As a replacement for retries: brief faults should still be retried, or the breaker trips on every blip. The costs: settings to tune (a breaker that trips too easily throws away good answers; one that trips too late protects nothing), an open period that can last a little past the recovery, and a state that must be visible on the dashboard, since "the breaker is open" is something the team needs to know.
- *How to recognise it on a diagram.* A small switch symbol, or a note such as "breaker: opens at 50% failures over 20 s, open 10 s, 3 trial calls", on the arrow to an outside service. Look for a second, dashed path from the caller to a fallback.

![The circuit breaker state machine: closed, open and half-open, with what the person sees in each state](../../.gitbook/assets/diagrams/m12-circuit-breaker.png)

*Closed while calls succeed; open when failures reach the threshold; half-open after the open period, when a few trial calls decide what comes next. Numbers are examples.*

**How a breaker and retries work together.** They answer different questions. The retry asks "was this one failure brief?" The breaker asks "is this part failing right now?" The usual arrangement: every attempt, including each retry, passes through the breaker, so each failure is counted. While the breaker is closed, brief faults are retried with backoff. Once it opens, retries stop at once, because the breaker answers every attempt with "not now". Retrying an open breaker is pointless; the retry code should treat "breaker open" as a permanent fault and go straight to the fallback.

The fallback is a design decision, not an afterthought. What should a person see when the expensive part is missing? Something useful, honest and fast.

## 2 · Why it matters

- **Fast failure is kinder than slow failure.** A clear message and a partial answer in half a second beat a spinner and an error after twenty.
- **It protects the part that failed.** Calls stop, so the failing part can recover instead of being kept down by its own callers.
- **It protects the caller.** Workers stop piling up behind time-outs, so the rest of the caller's work keeps flowing.

## 3 · In our pipeline

- **The breaker on the model provider.** The question path needs two things from outside: retrieval (our own index) and a written answer (the model provider). Retrieval usually still works when the provider does not. So the fallback is natural: **show the search results without a written answer**, with a line such as "Written answers are unavailable right now; here are the most relevant passages." It is honest, fast and useful.
- **Choosing the settings.** For example: count the last 20 seconds; open at 50% failures, provided there were at least 20 calls (so three unlucky calls at night do not trip it); stay open 10 seconds; then let 3 trial questions through. Each number is a proposal to test, ideally in a simulation like Lab 15.
- **The breaker on the index.** If the vector store fails, the question path could fall back to keyword search only (Module 5): weaker results, but results.
- **On the document path.** Nobody is waiting, so the fallback is "leave the message in the queue and pause the workers". A breaker in front of the embedding service stops the workers from burning through their retries and filling the dead-letter queue during an outage.
- **Making it visible.** The breaker's state belongs on the dashboard, and "breaker open for more than 5 minutes" is a good symptom alert (Lesson 9.5): people are getting fallbacks.

Questions to bring to the team:

- When the model provider fails today, what does a person see, and after how long?
- Is there a fallback that would be good enough for a few minutes?

## 4 · Try it

Example numbers. Ten minutes.

> 10 questions a second. The model provider fails completely for 2 minutes. Without a breaker, each question waits for a 10-second time-out and makes 2 retries with short waits. With a breaker: opens at 50% of at least 20 calls over 20 seconds, stays open 10 seconds, 3 trial calls.

1. Without a breaker, how long does a person wait before seeing an error, and roughly how many calls a second reach the provider?
2. With the breaker, about how long after the outage starts does it open? (Hint: what is the first moment failures appear?)
3. While it is open, what does a person see, and how fast?
4. The provider recovers at minute 2:00 exactly. The breaker opened again at 1:58. When is the earliest written answer?
5. What goes wrong if the threshold is 10% with a minimum of 3 calls?

**What you should see:** (1) About 30 seconds (three tries of 10 seconds each), then an error, unless the person gave up first. Every question becomes three calls, so about 30 calls a second reach the provider, each holding a worker for 10 seconds: about 300 hang at once. (2) About 15 seconds: for the first 10 seconds no results arrive at all (calls are hanging), then failures pile up until they are half the window. Shorter time-outs make a breaker react faster. (3) Search results without a written answer, within a fraction of a second. (4) Shortly after 2:08, when the open period ends and the trial calls succeed; the breaker costs up to one open period after recovery. (5) It trips on ordinary blips, and people lose written answers they would have got.

## 5 · Check yourself

1. Name the three states and what happens to calls in each. **Closed: calls go through and results are counted. Open: calls fail at once with a fallback. Half-open: a few trial calls go through to test whether the part has recovered.**
2. What does the breaker change for the person waiting? **They get a fast, reduced answer (the fallback) instead of a long wait followed by an error.**
3. What is our pipeline's natural fallback when the model provider is down? **Show the retrieved search results without a written answer, with an honest message.**
4. Why should retries stop when the breaker is open? **The breaker has already decided the fault is not brief; retrying only adds delay, and the open breaker refuses every attempt anyway.**
5. What does a breaker cost? **Settings to tune, good answers thrown away if it trips too easily, a delay of up to one open period after recovery, and a state the team must watch.**

## 6 · Design note

In section 6 of your design document, for each outside service on the question path, write: the breaker's window, threshold, minimum number of calls, open period and number of trial calls; the fallback a person sees while it is open, in the exact words; and how the team will know it opened.

<details>

<summary>Sources and further reading</summary>

- Michael T. Nygard, *Release It!*, second edition (Pragmatic Bookshelf, 2018): the "Circuit Breaker" stability pattern, where the idea was named for software.
- Microsoft Azure Architecture Center, cloud design patterns: "Circuit Breaker pattern".
- Betsy Beyer and others (eds.), *Site Reliability Engineering* (O'Reilly, 2016): "Addressing Cascading Failures", on giving an overloaded service room to recover.
- Lessons 4.2, 8.5, 9.5 and 12.1 of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Think of the fuse box in a house. It doesn't wait for a faulty kettle to set the wiring on fire. When too much current flows, the switch trips, and that circuit goes dead. The rest of the house keeps working. Once the kettle is fixed, someone flips the switch back. And if the fault is still there, it trips again at once.

Software borrowed that idea. Michael Nygard's book, Release It, made it famous. It's called a circuit breaker.

[ pause ]

Here's the problem it solves. Retries handle brief faults. But when a part is down for minutes, every call waits for its time-out, fails, and gets retried. People stare at a spinner for twenty seconds, then see an error. Every waiting call holds a worker. And all those extra calls land on the failing part right when it's trying to recover.

The solution is a small piece of logic in front of the call. It works like a switch with three states.

Closed is normal. Calls go through, and the breaker counts the results over a recent window. Say the last twenty seconds. When failures reach a threshold, say half of at least twenty calls, it trips.

Open means calls don't go through at all. Every attempt fails at once, without waiting, and the caller shows a fallback. A reduced, but useful, answer. No retries. After a set time, say ten seconds, it moves on.

Half-open means a few trial calls are let through. Everyone else still gets the fallback. If the trials succeed, the breaker closes. If one fails, it opens again.

[ pause ]

What does that change? It turns a slow failure into a fast one. A person who would have waited twenty seconds for an error gets something useful in a fraction of a second. And the failing part gets quiet time to recover, because nobody's calling it.

When shouldn't you use one? For calls to something local and fast. When there's no sensible fallback. And never as a replacement for retries. Brief faults should still be retried, or the breaker trips on every blip.

It has costs. Settings to tune. Trip too easily and you throw away good answers. Trip too late and you protect nothing. The open period can last a little past the recovery. And the state has to be on the dashboard, because "the breaker is open" is something the team must know.

[ pause ]

How do retries and a breaker work together? They ask different questions. The retry asks, was this one failure brief? The breaker asks, is this part failing right now? Every attempt, including each retry, passes through the breaker, so every failure is counted. While it's closed, brief faults get retried with backoff. Once it opens, retries stop. Retrying an open breaker is pointless. The retry code should treat "breaker open" like a permanent fault, and go straight to the fallback.

On a diagram, look for a little switch symbol, or a note on the arrow. Something like: opens at fifty percent failures over twenty seconds, open ten seconds, three trial calls. And look for a second, dashed path to a fallback.

[ pause ]

In our pipeline, the question path needs two things. Retrieval, from our own index. And a written answer, from the model provider. Retrieval usually still works when the provider doesn't. So the fallback is natural. Show the search results, without a written answer, with an honest line. Something like: written answers are unavailable right now, here are the most relevant passages. Fast, honest, useful.

The same idea works elsewhere. If the vector store fails, fall back to keyword search. Weaker results, but results. On the document path nobody's waiting, so the fallback is to leave messages in the queue and pause the workers, instead of burning through retries and filling the dead-letter queue.

And put the breaker's state on the dashboard. "Open for more than five minutes" is a good alert, because it's a symptom. People are getting fallbacks.

One more thing to notice. A breaker reacts to results, and results arrive only when calls finish. If every call waits ten seconds for a time-out, the breaker sees nothing at all for those first ten seconds. Then failures pile up, and it opens a few seconds later. Shorter time-outs make a breaker react faster. And at the other end, if the provider recovers just after the breaker opened, people get fallbacks for up to one more open period. That's the price of the protection.

[ pause ]

For your design document, for each outside service on the question path, write the breaker's settings, the exact words of the fallback, and how the team will know it opened.

Next: how to stop one kind of work from starving another. The bulkhead.

</details>
