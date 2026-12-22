# Lesson 2.1 · Performance vs scalability

**Covers:** what performance and scalability each mean, how to tell a performance problem from a scalability problem, scaling up versus scaling out, and why a system can be fast and still not scale. **Does not cover:** how to measure speed (Lessons 2.2 and 2.4), how to estimate load (Lesson 2.3), or the machinery of scaling out, such as load balancers (Module 4).

## 1 · The idea

Two words get mixed up constantly in design discussions: **performance** and **scalability**. They sound similar, and both are about "fast enough", but they ask different questions.

- **Performance** asks: *how well does the system handle one piece of work?* How long does one question take to answer? How long does one document take to process?
- **Scalability** asks: *what happens to performance as the amount of work grows?* If ten times as many people ask questions, or ten times as many documents arrive, does the system keep up, and what does it cost to make it keep up?

A simple test separates them:

- If the system is **slow for a single user**, with nothing else going on, you have a **performance problem**.
- If the system is **fast for one user but slow under load**, you have a **scalability problem**.

**An everyday picture.** Think of a small bakery with one excellent baker. A loaf takes 40 minutes from dough to shelf. That is its performance: one loaf, 40 minutes. On a quiet Tuesday, everyone gets bread. On a holiday morning, the queue reaches the street. The baker is no slower than on Tuesday; there is simply more work than one baker can do in a morning. That is a scalability problem. Making the baker faster (a better oven) helps both days a little. Adding a second baker helps the holiday a lot and the Tuesday not at all.

**Two ways to scale.** When a system needs to handle more work, there are two broad moves.

- **Scale up** (also called vertical scaling): use a bigger machine. More processor cores, more memory, faster disks. It is simple, because nothing about the design changes. But machines only get so big, the biggest ones are expensive, and one machine is still one machine: if it fails, everything stops.
- **Scale out** (horizontal scaling): use more machines of the same size and share the work between them. In principle it has no ceiling, and losing one machine is survivable. But the design must allow it: the work must be splittable, and something must decide which machine does what. Module 4 covers how.

**Fast does not mean scalable.** A design can be quick at small sizes and fall apart at large ones. A classic example is a design where every new document must be compared with every existing document, for instance to find duplicates. With 1,000 documents that is about half a million comparisons: instant. With 1,000,000 documents it is about half a trillion: the same code, now hopeless. The design was fine for performance and wrong for scalability, because its work grows much faster than its data.

**Some work does not split.** Scaling out only helps with the parts of the work that can run side by side. If one step must happen in strict order, one item after another, adding machines does not speed it up. A design that scales well keeps those strictly ordered steps small and rare.

**Scalability includes cost.** "Can it handle ten times the load?" is only half the question. The other half is "for how much?" A design where cost grows in step with load (ten times the questions, roughly ten times the bill) is usually acceptable. A design where cost grows much faster than load is a warning sign, even if it technically keeps up.

## 2 · Why it matters

- **It points you at the right fix.** Throwing more machines at a performance problem rarely helps: if one answer takes 30 seconds because one step is slow, ten machines give you ten slow answers at once. Making a slow step faster rarely solves a scalability problem either.
- **It changes the questions you ask a vendor.** "How fast is it?" is a performance question. "How fast is it with our data size and our peak traffic, and what does that cost?" is the scalability question, and the one that matters.
- **It warns you early.** Designs that are fine today but whose work grows faster than their data are easy to spot on paper and expensive to fix later. Lesson 2.3 shows how to put rough numbers on "later".
- **Scaling up is a respectable first answer.** For many internal systems, one bigger machine is cheaper and simpler than a scaled-out design for years. Knowing when that is true saves real effort.

## 3 · In our pipeline

The two paths through our pipeline (Lesson 0.4) have different pressures.

- **The question path** is mostly about **performance**: how long one person waits for one answer. The usual suspect is the answer step, because a language model writing a reply often takes several seconds. Many people asking at once then becomes a scalability question for the retrieve and answer parts.
- **The document path** is mostly about **scalability**: can ingestion keep up with the rate of new and changed documents, and how long does a full rebuild take as the collection grows? The work here splits naturally (each document can be cleaned, chunked and embedded independently), which is good news: it can scale out.

Questions to bring to the team:

- When someone says the pipeline is "slow", is it slow for one person, or slow when many use it?
- Is any step in our design comparing everything with everything (for example, duplicate detection across the whole collection)?
- If the number of documents grew tenfold, which part would we have to change first?

## 4 · Try it

For each situation, decide whether it describes a performance problem or a scalability problem, and write one sentence on what would help. Spend about ten minutes.

1. A colleague tests the chat alone on a Sunday. Every answer takes 25 seconds.
2. Answers take 3 seconds most of the day, but 20 seconds between 9:00 and 10:00 on Mondays.
3. A full rebuild of the index took 2 hours last year and takes 9 hours now. The collection grew from 20,000 to 60,000 documents.
4. Ingesting one large PDF takes 15 minutes, even when nothing else is running.

**What you should see:** 1 and 4 are performance problems: slow with no load, so the fix is inside the slow step (find which part of the 25 seconds or 15 minutes dominates). 2 is a scalability problem: fast alone, slow under the Monday peak, so more capacity or spreading the work helps. 3 is the interesting one: the data tripled but the rebuild time more than quadrupled, so the work is growing faster than the data, a design warning, not just a capacity one.

## 5 · Check yourself

1. One user, no other traffic, and the system is slow. Performance or scalability problem? **Performance. Load is not the cause, so the slowness is inside the work itself.**
2. What is the difference between scaling up and scaling out? **Scaling up means a bigger machine; scaling out means more machines sharing the work.**
3. Give one advantage of scaling out over scaling up. **There is no hard ceiling on size, and losing one machine does not stop the whole system. (Either answer is right.)**
4. Why can a design be fast with little data and still not scale? **Its work can grow much faster than its data, for example comparing every item with every other item.**
5. True or false: scalability is only about whether the system keeps up. **False. It is also about how cost grows as load grows.**

## 6 · Design note

In section 2 of your design document (requirements), add one line for each path saying which matters more today, performance or scalability, and why. Add any step that might do "everything against everything" work to section 8 (risks) with a question mark.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Performance vs Scalability" node.
- Donne Martin, *The System Design Primer*: "Performance vs scalability".
- Werner Vogels, "A Word on Scalability" (All Things Distributed, 2006).

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Two words come up in almost every design discussion. Performance, and scalability. They sound alike. Both seem to mean "fast enough". But they ask different questions, and mixing them up leads to the wrong fix.

Performance asks how well the system handles one piece of work. How long does one question take to answer? How long does one document take to process?

Scalability asks what happens when the work grows. If ten times as many people ask questions, does the system keep up? And what does it cost to make it keep up?

Here is a simple test. If the system is slow for one person, with nothing else going on, that is a performance problem. If it is fast for one person, but slow when many people use it at once, that is a scalability problem.

Picture a small bakery with one very good baker. A loaf takes forty minutes, from dough to shelf. That is its performance. On a quiet Tuesday, everyone gets bread. On a holiday morning, the queue reaches the street. The baker is not any slower than on Tuesday. There is simply more work than one baker can do in a morning. That is a scalability problem.

Notice what helps. A better oven makes every loaf a little faster, on both days. A second baker helps a lot on the holiday, and not at all on Tuesday. Different problems, different fixes.

When a system needs to handle more work, there are two broad moves.

The first is to scale up. Use a bigger machine, with more processors, more memory, faster disks. It is simple, because the design does not change. But machines only get so big. The biggest ones are expensive. And one machine is still one machine. If it fails, everything stops.

The second is to scale out. Use more machines of the same size, and share the work between them. In principle there is no ceiling, and losing one machine is survivable. But the design has to allow it. The work must be splittable, and something has to decide which machine does what. We will see how in module four.

Now, an important point. Fast does not mean scalable.

Imagine a design where every new document is compared with every existing document, to find duplicates. With a thousand documents, that is about half a million comparisons. Instant. With a million documents, it is about half a trillion. Same code. Now hopeless. The design was fine for performance, and wrong for scalability, because its work grows much faster than its data.

Some work does not split at all. If one step must happen in strict order, one item after another, adding machines will not speed it up. Designs that scale well keep those strictly ordered steps small and rare.

And scalability includes cost. "Can it handle ten times the load?" is only half the question. The other half is: for how much? If ten times the questions means roughly ten times the bill, that is usually fine. If the bill grows much faster than the load, that is a warning sign, even if the system technically keeps up.

So why does this matter for us?

First, it points you at the right fix. If one answer takes thirty seconds because one step is slow, ten machines give you ten slow answers at once. And making a slow step faster rarely solves a problem that only appears under load.

Second, it changes what you ask a vendor. "How fast is it?" is a performance question. "How fast is it with our data and our busiest hour, and what does that cost?" is the scalability question. That is the one that matters.

Third, scaling up is a respectable first answer. For many internal systems, one bigger machine is cheaper and simpler than a scaled-out design, for years.

Let's look at our pipeline. The question path is mostly about performance: how long one person waits for one answer. The usual suspect is the answer step, because a language model writing a reply often takes several seconds.

The document path is mostly about scalability. Can ingestion keep up with new and changed documents? How long does a full rebuild take as the collection grows? The good news is that each document can be cleaned, chunked and embedded on its own. That work splits naturally, so it can scale out.

Here is a question to take to your team. When someone says the pipeline is slow, is it slow for one person, or slow when many use it? The answer tells you which kind of problem you have.

Next, we look at two ways to measure speed: latency and throughput.

</details>
