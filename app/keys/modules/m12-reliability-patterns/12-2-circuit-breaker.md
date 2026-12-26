# Key points · 12.2 Circuit breaker

## What this lesson covers
at: stop calling a part that keeps failing, fail fast, and test it now and then
Stop calling a part that keeps failing, **fail fast**, and test it now and then. The **closed, open and half-open** states, the fallback a person sees, and how a breaker works with retries.

## The fuse box
at: The fuse box in a house does not wait for a faulty kettle
When too much current flows, the switch **trips** and the circuit goes dead; the rest of the house keeps working. Flip it back while the fault is still there, and it trips again at once.

## What a breaker does
at: sits in front of a call to another part, counts failures
A **circuit breaker** sits in front of a call, counts failures, and when there are too many, **stops making the call** for a while. Michael Nygard's *Release It!* made it famous.

## Retries are not enough
at: When a part is down for minutes, every call waits for a time-out
When a part is down for minutes, every call waits, fails and is retried. People stare at a spinner for **twenty seconds**, each call holds a worker, and extra calls hit the part while it recovers.

## Three states
at: Put a small piece of logic in front of the call
- **Closed**: calls go through; trips at, say, half of at least 20 calls.
- **Open**: every call fails at once with a **fallback**, for say 10 seconds.
- **Half-open**: a few **trial calls** decide.

## Slow failure becomes fast
at: The breaker turns a slow failure into a fast one.
The breaker **turns a slow failure into a fast one**, and gives the failing part quiet time to recover. Use it where faults last more than seconds, waiting is costly and a **fallback** exists.

## When not to, and the costs
at: Calls to something local and fast
Not for local, fast calls, or with no fallback. It does **not replace retries**. Costs: settings to tune, an open period that may outlast recovery, and a state the **dashboard** must show.

## Spot it on a diagram
at: A small switch symbol, or a note such as
Look for a switch symbol or a note like *opens at 50% failures over 20 s, open 10 s, 3 trial calls*, plus a **dashed path to a fallback**.

![The circuit breaker state machine: closed, open and half-open, with what the person sees in each state](../../.gitbook/assets/diagrams/m12-circuit-breaker.png)

## Reading the diagram
at: Closed while calls succeed; open when failures reach the threshold
**Closed** while calls succeed, **open** when failures reach the threshold, **half-open** after the open period, when a few trial calls decide what comes next.

## Breaker and retries together
at: They answer different questions. The retry asks
Retry asks "was this failure **brief**?" The breaker asks "is this part **failing now**?" Every attempt passes the breaker. Treat "breaker open" as a **permanent fault** and go straight to the fallback.

## Design the fallback
at: The fallback is a design decision, not an afterthought.
The **fallback** is a design decision, not an afterthought. When the expensive part is missing, show something **useful, honest and fast**.

## Why it matters
at: Fast failure is kinder than slow failure.
- **Fast failure is kinder**: half a second beats twenty.
- It **protects the failing part** so it can recover.
- It **protects the caller**: workers stop piling up.

## The model provider breaker
at: The breaker on the model provider.
Retrieval usually works when the provider does not. So the fallback is to **show search results without a written answer**, with an honest note that written answers are unavailable.

## Settings and the index
at: count the last 20 seconds; open at 50% failures
Example: 20-second window, open at **50%** with at least 20 calls, open 10 seconds, 3 trial questions. Test each number. If the vector store fails, fall back to **keyword search**.

## The document path, and visibility
at: Nobody is waiting, so the fallback is
On the document path, leave messages in the queue and **pause the workers**, so retries don't fill the dead-letter queue. Alert on **"breaker open for more than 5 minutes"**.

## Questions for the team
at: When the model provider fails today, what does a person see
When the model provider fails today, what does a person see, and **after how long**? Is there a fallback good enough for a few minutes?
