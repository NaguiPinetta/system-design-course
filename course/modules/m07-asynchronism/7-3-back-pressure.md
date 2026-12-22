# Lesson 7.3 · Back pressure

**Covers:** what happens when producers keep sending faster than consumers can finish, how long work then waits, and the main ways to push back: a bounded queue that refuses, slowing the producers, adding workers, and choosing what to drop or delay. **Does not cover:** how queues and task queues work (Lessons 7.1 and 7.2), retries and the dead-letter queue (Lesson 7.6), or rate limits at the front door for questions (Lesson 4.3).

## 1 · The idea

A queue is a buffer, and a buffer only helps with a burst: a short time when work arrives faster than it is done. If work arrives faster than it is done **on average**, no buffer is big enough. The queue grows, minute after minute, until something gives way: the queue runs out of space, the work it holds becomes too old to be useful, or the cost of storing it becomes a problem.

Two numbers decide which case you are in: the **arrival rate** (changed documents a second coming in) and the **throughput** (documents a second the workers finish). If arrivals are below throughput, any queue that builds up drains again. If arrivals are above throughput, the queue grows by the difference every second, forever.

How long does work wait? A rule of thumb from Little's law (Lesson 2.2): **wait ≈ queue length ÷ throughput**. With 6,000 documents in the queue and workers finishing 8 a second, the last one in line waits about 750 seconds, 12 to 13 minutes. That wait is the freshness of search: a page edited now appears in answers only after it.

**Back pressure** is the name for the ways a busy part tells the parts upstream "slow down" or "not now", instead of silently piling up work. The word comes from pipes: when water cannot flow out fast enough, pressure builds back towards the source.

![A bounded queue can refuse new work, make producers wait for room, or trigger more workers, up to the embedding service's limit](../../.gitbook/assets/diagrams/m07-back-pressure.png)

*Three ways to push back when producers outrun the workers. Adding workers helps only until a shared limit, here the embedding service, is reached. The queue size is an example.*

There are four main answers. Real designs often combine them.

1. **Do nothing: an unbounded queue.** Accept everything and let the queue grow. Nothing is lost, which is a real advantage, and for a short burst it is often the right answer. The cost is that nobody is told anything: search silently gets staler, and if arrivals stay above throughput, the backlog never clears.
2. **A bounded queue that refuses.** Give the queue a maximum length. When it is full, new work is refused with a clear "try later" answer, such as HTTP status 429 "too many requests" or 503 "unavailable", ideally with a hint of when to try again (Lesson 1.3). The queue and the wait stay capped. The cost moves to the producer: it must keep the refused work and send it again, or that change is lost.
3. **Slow the producers.** Instead of refusing, make producers wait for room: a scanner pauses its scan, a sync job sleeps until the queue is shorter. Nothing is lost and the queue stays bounded. But notice what really happens: the waiting has not gone away, it has moved upstream. A change still takes just as long to reach search; it simply waits at the source instead of in the queue. This only works for producers you control and that can afford to wait.
4. **Add workers.** Raise throughput instead of limiting arrivals: start more workers when the queue is long, stop them when it is empty. This is the competing consumers idea (Lesson 7.1) with automatic scaling. It is the only answer that actually shortens the wait. Its limits: new workers take time to start, they cost money, and they help only until a shared part becomes the bottleneck. If the embedding service accepts 24 documents a second, the 13th worker (at 2 a second each) only collects "too many requests" answers (Lesson 4.5).

A fifth answer is to **choose what matters**: when overloaded, do the important work first and delay or skip the rest. Fast and bulk lanes (Lesson 7.2) are one form of this. Another is merging: if document 42 changes five times while waiting, only the last version needs embedding.

## 2 · Why it matters

- **Overload is a normal day, not a disaster.** Bulk imports, a source that re-sends everything after an upgrade, a nightly scan finding a moved folder: every pipeline sees bursts. The question is which part takes the strain, and whether anyone can see it.
- **Unbounded queues hide problems.** A queue that grows for days looks fine until it does not. The oldest message's age is the warning sign worth watching (Module 9).
- **Every answer moves a cost.** Refusing moves it to producers, slowing moves it upstream, adding workers moves it to the bill and the shared limits. Deciding which cost you prefer is the design decision.
- **Back pressure prevents cascades.** Without it, an overloaded part keeps accepting work it cannot do, gets slower, times out, triggers retries, and drags its neighbours down. With it, the overload stays contained and visible.

## 3 · In our pipeline

- **The document path is where bursts happen.** Changes trickle in on a normal day and arrive in floods when a source is reorganised or a rebuild runs. The job queue absorbs short bursts; a clear policy is needed for long ones.
- **The embedding service is the usual ceiling.** Adding workers helps until the service's limit; past it, the only ways forward are a higher limit (a conversation with the provider, and a cost), fewer documents (skip unchanged ones, Lesson 7.5), or patience.
- **The question path needs protection from the document path.** If both share the embedding service (questions are embedded too, to search the vector index), a flood of document work can slow every question. Keeping a share of the limit for questions, or a separate allowance, is a back pressure decision.
- **Producers differ.** A nightly scanner the team runs can be slowed safely. A webhook from an outside wiki cannot: if it is refused, the wiki may or may not send it again. Know which producers can wait and which cannot.

Questions to bring to the team:

- What is the largest burst the document path has seen, and how long did it take to clear?
- Which producers can be paused, and which send once and never again?
- If the queue holds 50,000 changes, who notices, and how?

## 4 · Try it

Open Lab 11 (the [queue and back pressure lab](lab-11-queue-and-back-pressure.md)). About 15 minutes. Keep the default sliders.

1. With **Do nothing**, press **Skip 1 min**, the burst button, then **Skip 10 min**. Note the queue, the oldest waiting time and refused.
2. Choose **Bounded queue: refuse** and repeat. Then **Slow the producers**, and repeat. Then **Add workers**, and repeat. (Each choice starts again with the same documents.)
3. With **Add workers**, press **Skip 1 min** a few more times and read the line under the chart and the log.
4. Back on **Do nothing**, set the arrival rate to 10 a second and press **Skip 10 min**. Then choose **Add workers**, set the rate to 10 again and press **Skip 10 min**.

**What you should see:** doing nothing keeps all 10,000 documents and makes them wait (about 20 minutes for the oldest, and close to an hour to clear). The bounded queue keeps the queue at 1,000 and the wait short, but refuses about 9,000 documents. Slowing the producers also keeps the queue at 1,000 and refuses nothing, but about 9,000 changes are held at the source (still about 7,000 after 10 minutes) and the oldest waits just as long as doing nothing: the wait moved upstream. Adding workers is the only choice that clears the burst quickly, in about 10 minutes, and the log shows the embedding service limit stopping it from going faster. At 10 a second, doing nothing grows the queue without end; adding workers catches up.

## 5 · Check yourself

1. Why can no queue fix arrivals that are above throughput on average? **The queue grows by the difference every second, so it never drains, however large it is.**
2. With 4,000 documents waiting and workers finishing 10 a second, how long does the last one wait? **About 400 seconds, nearly 7 minutes (queue length divided by throughput).**
3. What does a bounded queue that refuses cost? **Refused work must be kept and resent by the producer, or it is lost.**
4. Slowing the producers loses nothing. Why is it not a free fix? **The waiting moves upstream: changes still take just as long to reach search.**
5. Why do extra workers stop helping at some point? **They share outside limits, such as the embedding service's; past that limit they only get "too many requests" answers.**

## 6 · Design note

In section 8 of your design document (risks and bottlenecks), write the job queue's back pressure policy in four lines: the largest burst you plan for, what happens when the queue passes a set length (refuse, slow, add workers, or a mix), the most workers you allow and the shared limit that sets it, and who is alerted when the oldest waiting change gets older than a time you choose.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Back Pressure" node.
- Donne Martin, *The System Design Primer*: "Asynchronism", section on back pressure.
- Microsoft Azure Architecture Center: "Queue-Based Load Leveling" pattern, "Competing Consumers" pattern and "Throttling" pattern.

All text and examples in this lesson are original. Rates, queue sizes and limits are examples.

</details>

<details>

<summary>Video script</summary>

A queue is a buffer. And a buffer only helps with a burst. A short time when work arrives faster than it gets done.

If work arrives faster than it gets done on average, no buffer is big enough. The queue grows, minute after minute, until something gives. It runs out of space. Or the work inside gets too old to be useful.

So two numbers decide everything. How fast work arrives, and how fast workers finish it. If arrivals are below that, any queue drains again. If they're above it, the queue grows by the difference, every second, forever.

[ pause ]

How long does work wait? Here's a rule of thumb. Wait is roughly the queue length divided by how fast the workers finish. Six thousand documents waiting, workers finishing eight a second: the last one waits about seven hundred and fifty seconds. Twelve or thirteen minutes. And that wait is the freshness of search. A page edited now shows up in answers only after it.

Back pressure is the name for the ways a busy part tells the parts upstream: slow down, or not now. Instead of silently piling up work. The word comes from pipes. When water can't flow out fast enough, pressure builds back towards the source.

[ pause ]

There are four main answers.

One: do nothing. Accept everything, let the queue grow. Nothing is lost, and for a short burst that's often fine. But nobody is told anything. Search quietly gets staler. And if arrivals stay too high, the backlog never clears.

Two: a bounded queue that refuses. Give the queue a maximum length. When it's full, new work gets a clear answer: try later. A four twenty-nine, too many requests. The queue stays capped, and so does the wait. But the cost moves to the producer. It has to keep that work and send it again. Or the change is lost.

Three: slow the producers. Don't refuse, make them wait for room. The scanner pauses. The sync job sleeps. Nothing is lost, the queue stays bounded. But look closely at what happened. The waiting didn't disappear. It moved upstream. A change still takes just as long to reach search. It just waits at the source instead of in the queue.

Four: add workers. Raise the speed instead of limiting the arrivals. Start workers when the queue is long, stop them when it's empty. This is the only answer that actually shortens the wait. But workers take time to start. They cost money. And they only help until a shared part becomes the bottleneck. If the embedding service accepts twenty-four documents a second, and each worker does two, then the thirteenth worker just collects "too many requests" answers.

[ pause ]

And there's a fifth idea: choose what matters. Do the important work first. Fast and bulk lanes do that. Or merge: if document forty-two changes five times while it's waiting, only the last version needs embedding.

Every one of these moves a cost somewhere. Refusing moves it to the producer. Slowing moves it upstream. Adding workers moves it to the bill, and to the shared limits. Picking which cost you prefer is the design decision.

[ pause ]

In our pipeline, bursts happen on the document path. A source gets reorganised, a rebuild runs, and suddenly ten thousand changes arrive at once. The embedding service is usually the ceiling.

And watch the question path. Questions get embedded too, to search the vector index. If both paths share the same service, a flood of document work can slow every question. Keeping a share of the limit for questions is a back pressure decision.

Also, know your producers. A nightly scanner you run can be paused safely. A notification from an outside wiki might be sent once and never again. If you refuse it, it may be gone.

[ pause ]

And whichever you choose, watch one number above all: the age of the oldest change still waiting. A queue can look calm while that number quietly climbs for days.

In lab eleven, press the burst button under each strategy and compare. Doing nothing keeps every document, and makes them wait nearly an hour to clear. The bounded queue stays short, but refuses about nine thousand. Slowing the producers loses nothing, but the oldest change waits just as long. Adding workers clears it in about ten minutes, until the embedding limit stops it going faster.

For your design document, write the back pressure policy: the biggest burst you plan for, what happens when the queue gets long, the most workers you allow, and who gets told when changes get too old.

Next: background jobs. What starts them, and how does anyone find out they're done?

</details>
