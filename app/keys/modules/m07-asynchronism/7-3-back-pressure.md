# Key points · 7.3 Back pressure

## What this lesson covers
at: what happens when producers keep sending faster than
What happens when producers outrun consumers, how long work waits, and the ways to push back: a **bounded queue**, slowing producers, adding workers, and choosing what to drop or delay.

## A buffer only helps a burst
at: a buffer only helps with a burst
A queue helps with a short burst. If work arrives faster than it is done **on average**, no buffer is big enough: the queue grows until it runs out of space or its work is too old.

## Arrival rate versus throughput
at: Two numbers decide which case you are in
Compare the **arrival rate** with the **throughput**. Arrivals below throughput: any backlog drains. Arrivals above it: the queue grows by the difference every second, forever.

## How long work waits
at: wait ≈ queue length ÷ throughput
**Wait ≈ queue length ÷ throughput.** 6,000 documents at 8 a second means about 750 seconds, 12 to 13 minutes. That wait is the **freshness** of search.

## Pushing back upstream
at: is the name for the ways a busy part tells
**Back pressure**: a busy part tells upstream "slow down" or "not now" instead of silently piling up work. The name comes from pipes. Real designs often combine several answers.

![A bounded queue can refuse new work, make producers wait for room, or trigger more workers, up to the embedding service's limit](../../.gitbook/assets/diagrams/m07-back-pressure.png)

## Unbounded: nobody is told
at: Accept everything and let the queue grow.
An **unbounded queue** loses nothing and is often right for a short burst. But nobody is told: search silently gets staler, and if arrivals stay high the backlog never clears.

## Bounded: refuse when full
at: Give the queue a maximum length.
A **bounded queue** refuses new work when full, with 429 or 503 and a hint of when to retry. The wait stays capped, but the producer must keep and resend the work, or it is lost.

## Slowing moves the wait
at: Instead of refusing, make producers wait for room
A scanner pauses; a sync job sleeps. Nothing is lost, but the **wait moves upstream**: a change still takes as long to reach search. This works only for producers you control that can wait.

## More workers, up to a limit
at: Raise throughput instead of limiting arrivals
Adding workers is the **only answer that shortens the wait**. But workers take time to start and cost money. At 24 documents a second for the embedding service and 2 per worker, the 13th worker only collects 429s.

## Choose what matters
at: A fifth answer is to **choose what matters**
Do important work first; delay or skip the rest. Fast and bulk lanes are one form. **Merging** is another: if document 42 changes five times while waiting, only the last version needs embedding.

## Every answer moves a cost
at: Overload is a normal day, not a disaster.
Bursts are normal. **Unbounded queues hide problems**; watch the oldest message's age. Refusing, slowing and adding workers each move a cost somewhere. Back pressure keeps overload **contained** instead of cascading.

## Bursts and ceilings in our pipeline
at: The document path is where bursts happen.
Bursts hit the document path. The **embedding service** is the usual ceiling. Keep a share of its limit for questions, so document floods don't slow every question.

## Know which producers can wait
at: A nightly scanner the team runs can be slowed safely.
A nightly scanner can be slowed. An outside wiki's webhook cannot: refused, it may or may not be sent again. **Know which producers** can wait.

## Questions for the team
at: What is the largest burst the document path has seen
What is the largest burst so far, and how long did it take to clear? Which producers can be paused? If the queue holds **50,000 changes**, who notices?
