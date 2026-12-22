# Lesson 2.4 · Percentiles

**Covers:** why the average latency misleads, what percentiles are (p50, p95, p99), how to read them, why slow requests get more common when one request touches many parts, and how to write latency requirements with percentiles. **Does not cover:** how to collect and chart these numbers in practice (Module 9) or how to cut the slow tail with caching and timeouts (Modules 6 and 12).

## 1 · The idea

Suppose someone tells you "the average answer takes 2 seconds". It sounds fine. But it could mean that every answer takes about 2 seconds. Or it could mean that most answers take 1 second and one in ten takes 11 seconds. The average is the same in both cases. The experience is completely different: in the second system, a person asking ten questions a day sits through an 11-second wait every day.

The average hides the **spread**: how different individual requests are from each other. And for latency, the spread is where the pain is. People do not remember the typical fast answer; they remember the slow one.

![A latency histogram with a long tail to the right, and the p50, p95 and p99 marks](../../.gitbook/assets/diagrams/m02-latency-distribution.png)

*A typical latency shape: most requests are fast, a few are much slower. The slow ones form the "tail". Bar heights use a square-root scale so the thin tail shows; the shaded tail holds only 5 in 100 requests.*

**Percentiles describe the spread.** Line up all the requests from fastest to slowest. A **percentile** says how long the request at a given position took.

- **p50**, the median: half the requests were faster than this, half slower. It is the "typical" experience.
- **p95**: 95 out of 100 requests were faster than this; 5 out of 100 were slower.
- **p99**: 99 out of 100 were faster; 1 in 100 was slower.

"p95 is 4 seconds" means: one request in twenty takes 4 seconds or more. That is a statement a person can feel: if you ask twenty questions a week, you will probably hit one of those.

**The tail.** Latency distributions are rarely symmetrical. Requests cannot be faster than the work itself, but they can be much slower: a queue at a busy moment, a slow disk, a retry after a network hiccup, a longer-than-usual answer from the model. So the shape is a tall hump of fast requests with a long thin **tail** stretching to the right. The higher percentiles (p95, p99) measure that tail. The average gets pulled towards the tail but describes neither the hump nor the tail well.

**Why the tail gets worse when one request touches many parts.** One question in our pipeline might touch the chat service, the permission check, the vector index, the keyword index and the language model. Say each of those parts is slow for 1 request in 100. How often is the whole question slow?

The chance that a request avoids a slow moment in one part is 99 in 100. To avoid it in all five parts, it must be lucky five times: 0.99 × 0.99 × 0.99 × 0.99 × 0.99, about 0.95. So about **1 question in 20** hits at least one slow part, not 1 in 100. With 20 parts it is about 1 in 5. In general:

> chance of at least one slow part = 1 − (chance a part is not slow) raised to the number of parts

This is why large systems care so much about the p99 of each part: a part's rare slowness becomes the whole request's common slowness.

**Writing latency requirements with percentiles.** A good latency requirement names a percentile and a time, and often two pairs:

- "p50 under 3 seconds and p95 under 8 seconds, measured over each hour."

The p50 promises a good typical experience. The p95 limits how bad the bad days get. Measuring "over each hour" matters too: a single number for a whole month hides the Monday morning that went wrong.

**Two cautions.** First, you need enough requests for a percentile to mean anything: a p99 from 50 requests is really just "the slowest one". Second, you cannot average percentiles. The p95 of a whole day is not the average of 24 hourly p95s; it has to be computed from all the requests. Monitoring tools handle this; it is still worth knowing when you read their charts.

## 2 · Why it matters

- **The average flatters.** A dashboard showing only the average can look healthy while a fifth of people have a poor experience.
- **The tail is where people complain.** Percentiles connect directly to complaints: "it's usually fine but sometimes it takes forever" is a p95 problem.
- **Many parts multiply the tail.** Every part a request touches adds a chance of slowness. Fewer parts in the path, or parts with tight p99s, give a calmer whole.
- **Requirements become testable.** "Fast" cannot be checked. "p95 under 8 seconds each hour" can, and vendors can be held to it.

## 3 · In our pipeline

- **The question path is long.** A question can pass through several parts before the model starts writing: authentication, permission check, one or two searches, sometimes a re-ranking step (a second, finer pass to order results). Each adds its own tail. Lesson 2.2's latency table says the model usually dominates the typical time; the tails can come from anywhere.
- **The model's tail is wide.** Answer length varies, and so does the time to write it. A short answer and a long answer can differ by many seconds. Limiting answer length is a direct lever on p95.
- **Ingestion has percentiles too.** "p95 of documents searchable within 30 minutes of a change" is a much better freshness requirement than "documents are refreshed regularly".

Questions to bring to the team:

- What p50 and p95 would feel acceptable for an answer? Ask a few users, not only the team.
- How many separate parts does one question touch today?
- Do we measure latency per request anywhere yet, or only averages?

## 4 · Try it

Ten answer times, in seconds, from an example system: 1.2, 1.4, 1.1, 1.3, 9.8, 1.2, 1.5, 1.3, 1.2, 1.4.

1. Work out the average.
2. Sort them and find the median (with ten values, take the average of the 5th and 6th).
3. Which number better describes what most people experienced? What does the 9.8 tell you?
4. Each question in this example touches 4 parts, each slow 2% of the time. Roughly what share of questions hit at least one slow part?

**What you should see:** (1) The average is 2.14 seconds. (2) Sorted, the middle values are 1.3 and 1.3, so the median is 1.3 seconds. (3) The median describes the typical experience; the average is pulled up by one slow answer and describes nobody's experience. The 9.8 is the tail: with only ten values you cannot compute a reliable p95, but it tells you a tail exists. (4) 1 − 0.98⁴ is about 0.08, so roughly 1 question in 13.

## 5 · Check yourself

1. What does "p95 is 6 seconds" mean? **95 out of 100 requests took less than 6 seconds; 5 in 100 took 6 seconds or more.**
2. Why is the average a poor summary of latency? **Latency has a long tail of slow requests, so the average is pulled up by a few slow ones and describes neither the typical case nor the slow case.**
3. A request touches 10 parts, each slow 1% of the time. About how often is the request slow? **About 1 in 10 (1 − 0.99¹⁰ is about 0.096).**
4. Write a latency requirement for an answer using percentiles. **For example: "p50 under 3 seconds and p95 under 8 seconds, measured each hour." Any answer naming percentiles, times and a measuring window is right.**
5. Can you average hourly p95 values to get the daily p95? **No. Percentiles must be computed from all the requests, not averaged.**

## 6 · Design note

Rewrite the latency requirement you wrote in Lesson 2.2 using percentiles: a p50 and a p95, each with a time, and a measuring window. Do the same for the document path's freshness requirement. In section 9 (monitoring), note: "measure p50 and p95, not only the average".

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: performance and monitoring nodes.
- Jeffrey Dean and Luiz André Barroso, "The Tail at Scale" (Communications of the ACM, 2013), the classic account of why tails multiply across many parts.
- Google, *Site Reliability Engineering* (2016), chapter "Service Level Objectives", on percentile-based targets.

All text and examples in this lesson are original. The sample answer times are examples.

</details>

<details>

<summary>Video script</summary>

Someone tells you the average answer takes two seconds. Sounds fine, right?

But it could mean two very different things. Maybe every answer takes about two seconds. Or maybe most answers take one second, and one in ten takes eleven seconds. The average is the same. The experience is not. In the second system, someone who asks ten questions a day sits through an eleven-second wait every single day.

The average hides the spread. How different one request is from the next. And with latency, the spread is where the pain is. People don't remember the typical fast answer. They remember the slow one.

So instead of the average, we use percentiles.

Here is how they work. Take all the requests, and line them up from fastest to slowest. A percentile tells you how long the request at a certain position took.

The fiftieth percentile, which we call p fifty, is the median. Half the requests were faster, half were slower. It is the typical experience.

P ninety-five means ninety-five out of a hundred requests were faster than this. Five out of a hundred were slower.

And p ninety-nine means ninety-nine out of a hundred were faster. One in a hundred was slower.

So if someone says "p ninety-five is four seconds", it means one request in twenty takes four seconds or more. That is something a person can feel. Ask twenty questions a week, and you will probably hit one of those.

Latency rarely has a neat, symmetrical shape. A request cannot be faster than the work itself, but it can be much slower. A queue at a busy moment. A slow disk. A retry after a network hiccup. A longer answer from the model. So the picture is a tall hump of fast requests, with a long thin tail stretching to the right. The high percentiles measure that tail. The average gets dragged towards it, and ends up describing nobody.

Now here is something that surprises most people. The tail gets worse when one request touches many parts.

A single question in our pipeline might go through the chat service, a permission check, a vector search, a keyword search, and the language model. Five parts. Say each one is slow for one request in a hundred.

How often is the whole question slow?

To avoid every slow moment, the request has to be lucky five times in a row. Ninety-nine percent, five times over, comes to about ninety-five percent. So about one question in twenty hits at least one slow part. Not one in a hundred. One in twenty. With twenty parts, it would be about one in five.

That is why large systems care so much about the p ninety-nine of each part. A part's rare slowness becomes the whole request's common slowness.

So how do we write a good latency requirement? Name a percentile and a time. Often two of them. For example: p fifty under three seconds, and p ninety-five under eight seconds, measured every hour.

The p fifty promises a good typical experience. The p ninety-five limits how bad the bad moments get. And measuring every hour matters, because one number for a whole month hides the Monday morning that went wrong.

Two cautions. First, a percentile needs enough requests to mean anything. A p ninety-nine from fifty requests is really just the slowest one. Second, you cannot average percentiles. The p ninety-five of a day is not the average of the hourly ones. It has to be worked out from all the requests. Your monitoring tools will do this, but it is good to know when you read their charts.

In our pipeline, the question path is long, and every part adds its own tail. The model's tail is wide, because answer length varies, and longer answers take longer to write. Limiting answer length is a direct way to improve p ninety-five.

And the document path has percentiles too. "Ninety-five percent of documents are searchable within thirty minutes of a change" is a far better requirement than "documents are refreshed regularly".

In Lab four, you can watch all of this happen, with a simulator that shows how a few slow requests move the average but not the median.

Next, we bring this module together, and see how to get estimates from an AI assistant that you can actually check.

</details>
