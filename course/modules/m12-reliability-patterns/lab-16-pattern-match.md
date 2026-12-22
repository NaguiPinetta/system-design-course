# Lab 16 · Pattern match

**Kind:** matching exercise. **Time:** about 30 minutes. **No code, no installation.** Covers the patterns of
Modules [10](../m10-messaging-and-data-patterns/README.md), [11](../m11-design-and-implementation-patterns/README.md)
and 12.

## Goal
Read seventeen short stories from a knowledge pipeline, each describing a real problem with its evidence. For
each, pick the pattern that fits best from four choices, and optionally a second one that also fits. Then read
why, and why the most tempting wrong choice is wrong. In a few stories, the right answer is that no new pattern
is needed.

## Open the lab
Open the interactive lab page: **Lab 16 · Pattern match** (single offline page,
`labs/lab-16-pattern-match/index.html` in the course repository; a hosted link will be added here).

Each screen shows one story and four choices. A tap marks your **best fit**. Switch the toggle to **Also fits**
to mark a second choice, or tap it again to clear it; this is optional. You get one point per story for the best
fit, so seventeen points in all; a right "also fits" is counted separately as a bonus and a wrong one costs
nothing. All numbers are examples.

## Steps
1. **Find the problem first.** Read the story and say in one line what is actually going wrong: too much at
   once, too big, too slow, wrong order, half done, one caller taking too much, harm arriving from outside. Only
   then look at the choices.
2. **Pick the best fit.** Choose the pattern whose "problem in one line" in the
   [pattern catalog](../../kit/pattern-catalog.md) matches yours. Watch for the choice that sounds impressive but
   solves a different problem.
3. **Mark an "also fits" if you see one.** Some stories have two reasonable answers, one better than the other.
4. **Check.** Press **Check** and read all of the feedback: why the answer fits, why the tempting choice does not,
   and what else fits. Note the lesson number for anything that surprised you.
5. **Go through all seventeen** with **Next** (use **Back** to revisit a story).
6. **Copy your results.** On the results screen, look at your score per module, press **Copy results as text**
   and paste it into your notes. For each miss, write one sentence on what in the story should have led you to
   the answer.
7. **Bring it home.** Pick the two stories that sound most like our pipeline today. For each, write whether the
   pattern is already present in our design, would solve a problem we really have (with its evidence), or is not
   needed. Put anything you would adopt into the decision log.

## What you should see
The stories cover six patterns from Module 10 (load leveling, claim check, asynchronous request-reply, priority
queue, materialized view, and one "keep it simple"), three from Module 11 (strangler fig, ambassador, leader
election) and eight from Module 12 (circuit breaker, saga, bulkhead, quarantine, health endpoint monitoring, rate
limiting, deployment stamps, and one "keep it simple"). **Retry** is the most common tempting choice: it appears
as a wrong answer in five stories, because it sounds like a fix for any failure, yet in each of them it adds load
or duplicates work. The two "keep it simple" stories are easy to miss, because a pattern name feels like progress: a tiny message that does not
need a claim check, and a small single-office tool that does not need stamps. A score of 13 or more out of 17 is
good; the explanations are the point.

## Check yourself
1. In the Monday morning flood, why does retrying make things worse? **The embedding service is already refusing
   calls for being over its limit; retries add more calls against the same limit. A queue lets the burst wait and
   go through at a pace the service accepts.**
2. Why is a priority queue a better answer than more workers for the access change stuck behind a bulk import?
   **More workers make the line move faster, but the access change is still behind 50,000 jobs. The problem is
   order, so the fix is to let urgent work go first.**
3. In "one blip, every copy gone", what was wrong with the health check? **The load balancer used a deep check
   that tested the shared index, so one index blip failed every copy at once. The load balancer should use a
   shallow check, and the monitor the deep one.**
4. Why are stamps right for sixty customers but wrong for one office? **With many customers, a data-location rule
   and one customer's import hurting the others, stamps contain the blast radius and keep EU data in the EU. For
   one office, one team and no such problem, they multiply cost for no new protection.**
5. What question should you ask before adopting any pattern from this lab? **What is the problem, with its
   evidence, and is there a simpler option that solves it? No problem, no pattern.**
