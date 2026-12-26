# Lesson 2.2 · Latency vs throughput

**Covers:** what latency and throughput mean, how waiting time adds to working time, why a busy system gets slow long before it is full, the link between the two (Little's law), and approximate latency numbers every designer should know. **Does not cover:** why the average latency misleads (Lesson 2.4) or how queues are built into a design (Module 7).

## 1 · The idea

There are two ways to say a system is fast, and they are not the same thing.

- **Latency** is how long one piece of work takes, from start to finish, as the person waiting experiences it. "The answer came back in 4 seconds." It is measured in time: milliseconds or seconds.
- **Throughput** is how much work gets done per unit of time. "The pipeline processes 50 documents a second." It is measured in work per time: requests per second, documents per hour.

A motorway makes the difference concrete. Latency is how long your drive takes. Throughput is how many cars pass a point per hour. Adding lanes raises throughput a lot without making any single car faster. Raising the speed limit lowers latency for everyone. A traffic jam is when both get worse at once.

![Work waits in a queue, then a worker handles it; latency is waiting time plus working time](../../.gitbook/assets/diagrams/m02-latency-throughput.png)

*Latency is what one request experiences. Throughput is how many come out the end per second.*

**Latency is waiting plus working.** Most systems have a queue somewhere, even if nobody drew it: requests line up for a free worker, a free database connection, a free slot on the model. So the latency a person feels has two parts:

- **Working time** (also called service time): how long the work itself takes once someone starts on it.
- **Waiting time**: how long the request sat in line before anyone started on it.

When the system is quiet, waiting time is close to zero and latency equals working time. When the system is busy, waiting time grows, and it can easily become most of the latency.

**Busy systems get slow long before they are full.** This is the most surprising idea in the lesson. Say one worker can handle 10 requests a second. You might expect it to stay fast right up to 10 requests a second and then fall over. It does not. Because requests arrive unevenly (three at once, then nothing for a moment), a queue builds up whenever a few arrive together. The closer the average load gets to the worker's limit, the longer the queues get, and they grow faster and faster:

| How busy the worker is | Typical waiting time, compared with the working time |
|---|---|
| 50% | about equal to the working time |
| 80% | about 4 times the working time |
| 90% | about 9 times the working time |
| 95% | about 19 times the working time |

These figures come from the simplest textbook queue model, with requests arriving at random; real systems differ in the details but share the shape. The lesson is the shape: **leave headroom.** A system planned to run at 90% of its capacity at the busy hour will feel slow at the busy hour. Many teams aim for 50% to 70% at peak.

**The link between the two: Little's law.** There is one simple, reliable rule connecting latency and throughput:

> work in progress = throughput × latency

If a service handles 20 requests a second and each takes 3 seconds, then on average 60 requests are in progress at any moment. That number matters: it is how many connections, workers or model slots you need open at once. Flip it around: if the language model you use allows at most 10 answers in progress at a time and each answer takes 5 seconds, your answer step can deliver at most 2 answers a second, however many machines sit in front of it.

**Approximate latency numbers every designer should know.** You do not need to memorise exact figures, but the orders of magnitude shape every design. These are approximate and change with hardware; what matters is how many times bigger each step is than the one before.

| Operation | Approximate time |
|---|---|
| Read from the computer's memory | about 100 nanoseconds (0.0001 ms) |
| Random read from a fast solid-state disk | about 100 microseconds (0.1 ms) |
| Round trip within one data centre | about 0.5 milliseconds |
| Read 1 MB in sequence from a solid-state disk | about 1 millisecond |
| Round trip between continents | about 100 to 150 milliseconds |
| A language model writing a paragraph-long answer | typically several seconds |

Read the table as a set of distances. Memory is next door; the disk is down the street; another data centre is another city; another continent is a flight away. The model writing an answer is the slowest thing on the list by a wide margin, which is why, in a question-answering pipeline, it usually dominates the latency.

## 2 · Why it matters

- **Different people care about different numbers.** A person asking a question feels latency. The team running ingestion cares about throughput: can we process today's changes today? Requirements should state both.
- **Improving one does not improve the other.** Adding machines usually raises throughput, not the latency of one request. Making a step faster lowers latency and also raises throughput a little. Know which one you are trying to fix.
- **Headroom is not waste.** A system that looks "only 60% busy" is often exactly as busy as it should be. Pushing it to 95% to save money buys long waits at the worst moments.
- **Little's law sizes things.** It turns "how many requests a second" and "how long each takes" into "how many must be in progress at once", which is the number limits and costs are set by.

## 3 · In our pipeline

- **Question path: latency first.** A person waits for each answer. Typical contributors, from small to large: the network hops, the search in the index, then the language model's answer, usually the largest share by far. A requirement like "most answers within 5 seconds" is a latency requirement, and it mostly constrains the answer step.
- **Document path: throughput first.** Nobody watches one document being embedded. What matters is whether the pipeline processes changes as fast as they arrive, and how long a full rebuild takes. A requirement like "a day's changes processed within the same day" is a throughput requirement.
- **Shared limits.** Both paths may call the same outside services, for example an embedding service or a model with a rate limit (a cap on requests per minute). A big ingestion run can eat the capacity that questions need. Little's law and the headroom table both apply.

Questions to bring to the team:

- What latency do people expect for an answer, and what would they put up with?
- Do our outside services (embeddings, language model) have rate limits or limits on requests in progress? What are they?
- If a large source changes all at once, how long would ingestion take to catch up?

## 4 · Try it

Use Little's law and the headroom table. All numbers are examples.

1. An answer service handles 4 questions a second at the busy hour, and each answer takes 6 seconds. How many answers are in progress at once?
2. The model provider allows at most 20 answers in progress at once. Is that enough for question 1? What if the busy hour doubles to 8 questions a second?
3. One embedding worker handles 100 chunks a second. At the busy hour, 90 chunks a second arrive. Using the table, roughly how long does a chunk wait compared with how long it takes to process? What would a second worker change?

**What you should see:** (1) 4 × 6 = 24 in progress. (2) No: 24 is more than 20, so requests queue for a free slot and latency grows; at 8 a second you would need 48. (3) The worker is 90% busy, so waiting is about nine times the working time; with two workers each is about 45% busy and waiting drops to roughly the working time or less. Same throughput, much better latency.

## 5 · Check yourself

1. What is the difference between latency and throughput? **Latency is how long one piece of work takes; throughput is how much work is done per unit of time.**
2. Name the two parts of latency. **Waiting time (in a queue) and working time (being processed).**
3. A worker is 90% busy on average. Is it close to being "full"? **Effectively yes for latency: at that level, waiting time is many times the working time, so requests feel slow even though some capacity is left.**
4. A service does 10 requests a second and each takes 2 seconds. How many are in progress at once? **20, by Little's law (10 × 2).**
5. In a question-answering pipeline, which step usually dominates the latency? **The language model writing the answer.**

## 6 · Design note

In section 2 of your design document, write one latency requirement for the question path and one throughput requirement for the document path, with numbers (mark them as guesses if they are). In section 3, list every outside service the pipeline calls and, for each, any rate limit or limit on requests in progress you know of.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Latency vs Throughput" node.
- Donne Martin, *The System Design Primer*: "Latency vs throughput" and "Latency numbers every programmer should know".
- Jeff Dean, "Numbers Everyone Should Know" (talk, 2009), the origin of the latency table, updated many times since.
- John D. C. Little, "A Proof for the Queuing Formula: L = λW" (Operations Research, 1961).

All text and examples in this lesson are original. Latency figures are approximate orders of magnitude.

</details>

<details>

<summary>Video script</summary>

There are two ways to say a system is fast. They are not the same thing, and it helps to keep them apart.

The first is latency. Latency is how long one piece of work takes, from start to finish, as the person waiting experiences it. "The answer came back in four seconds." Latency is a time.

The second is throughput. Throughput is how much work gets done in a period of time. "The pipeline processes fifty documents a second." Throughput is work per time.

Think of a motorway. Latency is how long your drive takes. Throughput is how many cars pass a point every hour. Adding lanes raises throughput a lot, but no single car gets there faster. Raising the speed limit lowers latency for everyone. And a traffic jam is when both get worse at once.

Now let's look inside latency. Most systems have a queue somewhere, even if nobody drew it. Requests line up for a free worker, a free database connection, a free slot on the model. So the latency a person feels has two parts. Working time: how long the work takes once someone starts on it. And waiting time: how long the request sat in line before anyone started.

When the system is quiet, there is almost no waiting, and latency is just the working time. When the system is busy, waiting grows. It can easily become most of the latency.

Here is the most surprising idea in this lesson. Busy systems get slow long before they are full.

Say one worker can handle ten requests a second. You might expect it to stay fast right up to ten a second, and then fall over. It doesn't. Requests arrive unevenly. Three at once, then nothing for a moment. Whenever a few arrive together, a small queue forms. The closer the average load gets to the limit, the longer those queues get, and they grow faster and faster.

In the simplest textbook model, a worker that is half busy makes requests wait about as long as the work itself. At eighty percent busy, they wait about four times as long. At ninety percent, about nine times. At ninety-five percent, about nineteen times.

So the lesson is: leave headroom. A system planned to run at ninety percent at the busiest hour will feel slow at the busiest hour. Many teams aim for half to two thirds of capacity at peak. That spare capacity is not waste. It is what keeps the waiting short.

There is one simple rule that links latency and throughput. It is called Little's law. Work in progress equals throughput times latency.

If a service handles twenty requests a second, and each takes three seconds, then on average sixty requests are in progress at any moment. That number matters. It is how many connections, workers or model slots you need open at once.

Turn it around. If the model you use allows at most ten answers in progress, and each answer takes five seconds, your answer step can deliver at most two answers a second. It does not matter how many machines you put in front of it.

Finally, a few approximate numbers every designer should know. Exact values change with hardware. What matters is how many times bigger each step is than the one before.

Reading from a computer's memory takes about a tenth of a microsecond. A random read from a fast solid-state disk takes about a tenth of a millisecond. A round trip between two machines in the same data centre takes about half a millisecond. A round trip between continents takes about a hundred to a hundred and fifty milliseconds. And a language model writing a paragraph-long answer typically takes several seconds.

Think of them as distances. Memory is next door. The disk is down the street. Another machine in the data centre is across town. Another continent is a flight away. And the model writing an answer is the slowest thing on the list, by far.

That is why, in our pipeline, the question path is mostly about latency, and the answer step usually takes the biggest share. A requirement like "most answers within five seconds" is really a requirement on that step.

The document path is mostly about throughput. Nobody watches one document being embedded. What matters is whether ingestion keeps up with the changes, and how long a full rebuild takes.

And watch for shared limits. Both paths may call the same outside services, like an embedding service or a model with a rate limit. A big ingestion run can eat the capacity that questions need.

Next, we learn to put rough numbers on all of this, with back-of-the-envelope estimates.

</details>
