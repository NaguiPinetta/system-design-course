# Module 3 · Availability and consistency

What happens when data lives in more than one place: why a system sometimes has to choose between answering
now and answering correctly, how copies are kept and switched when a part fails, and how to put numbers on
"always up". The module question: **how fresh must search results be after a document changes?**

| | Page | Time |
|---|---|---|
| 3.1 | [Availability vs consistency](3-1-availability-vs-consistency.md) | 20 min |
| 3.2 | [The CAP theorem](3-2-the-cap-theorem.md) | 30 min |
| 3.3 | [Weak, eventual and strong consistency](3-3-weak-eventual-and-strong-consistency.md) | 25 min |
| 3.4 | [Failover: active-passive and active-active](3-4-failover.md) | 30 min |
| 3.5 | [Replication: one leader or several](3-5-replication.md) | 30 min |
| 3.6 | [Availability in numbers](3-6-availability-in-numbers.md) | 30 min |
| 3.7 | [Designing with AI: recording a decision](3-7-designing-with-ai-recording-a-decision.md) | 15 min |
| Lab 5 | [Cut the network](lab-05-cut-the-network.md) | 30 min |
| Lab 6 | [Count the nines](lab-06-count-the-nines.md) | 30 min |

**By the end of this module** you can explain why replicated data forces a choice between availability and
consistency during a network partition, say which choice fits each kind of data in a knowledge pipeline, name
a consistency pattern and a freshness time for search results, compare failover and replication options by
recovery time and recovery point, compute the availability of a request path, and record each choice as a
decision with its trade-off.

**Adds to the design kit:** the [decision log](../../kit/decision-log.md).

**Design review (optional, about an hour):** agree on the freshness requirement for content and for
permissions, decide CP or AP per store using your Lab 5 notes, compute the question path's availability with
Lab 6 (marking every guessed figure), and write the first two or three records in the decision log.
