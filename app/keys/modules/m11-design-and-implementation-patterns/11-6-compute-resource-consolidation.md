# Key points · 11.6 Compute resource consolidation

## What this lesson covers
at: running several small jobs or services on one shared compute unit
Running several small jobs on **one shared compute unit** instead of one each: when to use it, when not to, how to spot it, and how to group jobs so one does not **starve** the others.

## The community centre
at: A small town can give every club its own building
One hall per club means empty buildings and many caretakers. **One community centre** with a booking sheet saves heating. The catch: the choir wants the hall every evening before a concert.

## What a compute unit is
at: A **compute unit** is whatever runs your code
A **compute unit** is whatever runs your code: a virtual machine, container host, cluster or serverless plan. Each costs money **even when idle**, and each must be patched and watched.

## A dozen idle units
at: a pipeline grows small jobs one at a time
Each small job got its own unit because that was simplest. Soon a dozen units sit **idle most of the day**. You pay for all that time, and each needs its own updates and alerts.

## Group jobs that fit
at: group jobs that fit together onto one shared compute unit
Put jobs that fit onto **one shared unit**. They stay separate code with their own schedules, logs and alerts. Good groups are busy at **different times**, need similar resources and tolerate each other's failures.

## When to use it
at: many small or occasional jobs; low average use of each unit
Use it for many small or occasional jobs, **low average use** of each unit, a growing patching burden, and jobs with **similar security needs** and owners.

## The four costs of sharing
at: jobs whose load is large or unpredictable
Avoid it for heavy, unpredictable, latency-felt or sensitive jobs. Costs: **contention** (noisy neighbor), **shared fate**, **coupled scaling** and **coupled releases**.

## Efficiency against isolation
at: The pattern is a **trade of efficiency against isolation**.
On a diagram: one host box holding several job boxes, each with a schedule. It is a **trade of efficiency against isolation**; the skill is choosing which jobs can safely share.

## Why it matters
at: Idle capacity is the quietest cost in a pipeline.
- A unit busy **twenty minutes a night** is paid for all twenty-four hours.
- **Fewer units**, fewer things to forget.
- **Bad grouping creates outages**: a noisy neighbor on purpose.
- Easy to **revisit** if jobs are separate pieces.

## Five housekeeping jobs
at: The first five are a textbook case for consolidation.
The change detector, dashboard refresh, clean-up, link checker and freshness report are **light**, owned by one team, and no person waits on them. One **"housekeeping" unit** replaces five machines.

## Two jobs that must stay apart
at: The last two are textbook cases *against*.
**Embedding workers** are heavy and bursty and must scale alone. The **question service** has people waiting. On the shared unit, a runaway clean-up filling the disk would stop answers.

## Three guard rails
at: Three guard rails make the housekeeping unit safe.
- A **limit** on processor and memory per job.
- Each job keeps its **own logs, metrics and alerts**.
- An **overlap guard** for jobs that must not overlap.

## Questions for the team
at: How many compute units does the pipeline run
How many compute units run, and how busy is each? Has one shared job ever slowed the others? If the shared host failed, **who would notice first**?
