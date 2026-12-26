# Key points · 2.2 Latency vs throughput

## What this lesson covers
at: what latency and throughput mean, how waiting time adds to working time
**Latency** and **throughput**, how waiting adds to working time, why busy systems slow early, Little's law, and latency numbers to know.

## Two kinds of fast
at: is how long one piece of work takes, from start to finish
**Latency**: how long one piece of work takes, like 4 seconds. **Throughput**: work per unit of time, like 50 documents a second. More lanes raise throughput; a higher speed limit lowers latency.

![Work waits in a queue, then a worker handles it; latency is waiting time plus working time](../../.gitbook/assets/diagrams/m02-latency-throughput.png)

## Waiting plus working
at: Most systems have a queue somewhere, even if nobody drew it
Latency is **working time** plus **waiting time** in a queue. Quiet system: almost no waiting. Busy system: waiting can become **most of the latency**.

## Slow long before full
at: This is the most surprising idea in the lesson.
Requests arrive unevenly, so queues build. At **50%** busy, waiting equals working time. At **90%**, about 9 times. At **95%**, about 19 times.

## Leave headroom
at: These figures come from the simplest textbook queue model
The figures come from a simple model, but real systems share the shape: **leave headroom**. Planned for 90% at the busy hour feels slow. Many teams aim for **50% to 70%** at peak.

## Little's law
at: work in progress = throughput × latency
**Work in progress = throughput × latency.** 20 requests a second at 3 seconds each means 60 in progress. A model allowing 10 at once at 5 seconds each caps you at **2 answers a second**.

## Orders of magnitude
at: Read the table as a set of distances.
Memory is next door, disk down the street, another data centre another city, another continent a flight away. The **language model** is slowest by far, so it usually **dominates latency**.

## Why the difference matters
at: Different people care about different numbers.
- People feel **latency**; ingestion cares about **throughput**. State both.
- More machines raise throughput, not one request's latency.
- **Headroom is not waste.**
- Little's law sizes limits and costs.

## Each path, its own number
at: Question path: latency first.
The **question path** is latency first, mostly the answer step. The **document path** is throughput first. Both may share **rate-limited** outside services, so ingestion can eat the capacity questions need.

## Questions for the team
at: What latency do people expect for an answer
What answer latency do people expect and tolerate? Do our outside services have **rate limits**? How long would ingestion take to catch up after a big change?
