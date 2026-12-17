# Lesson 3.6 · Availability in numbers

**Covers:** how availability is written as a percentage ("nines"), what each level means in downtime per year, month and week, how to combine parts that work in sequence and parts that work in parallel, why the combined number is lower than any one part on a chain, and the words SLA, SLO and SLI. **Does not cover:** how to measure availability in production (Module 9) or reliability patterns such as retries and circuit breakers (Module 12).

## 1 · The idea

"The service is available 99% of the time" sounds excellent. Ninety-nine out of a hundred! But turn it into time. A year has 8,760 hours. One percent of that is 87.6 hours: more than three and a half days a year when the service is down. If that happened in one block, during the week of a big launch, nobody would call it excellent.

**Availability** as a number is the share of time a service works:

> availability = time it works ÷ total time

It is usually written as a percentage, and people describe it by counting the nines: 99.9% is "three nines", 99.99% is "four nines".

**The nines table.** Each extra nine cuts the allowed downtime by ten. A month here is one twelfth of a year (730 hours).

| Availability | Name | Downtime per year | Per month | Per week |
|---|---|---|---|---|
| 99% | two nines | 3.65 days (87.6 hours) | 7.3 hours | 1.7 hours |
| 99.9% | three nines | 8.8 hours | 43.8 minutes | 10.1 minutes |
| 99.95% | three and a half nines | 4.4 hours | 21.9 minutes | 5 minutes |
| 99.99% | four nines | 52.6 minutes | 4.4 minutes | 1 minute |
| 99.999% | five nines | 5.3 minutes | 26 seconds | 6 seconds |

Read the last two rows carefully. At four nines, a single failover that takes five minutes uses more than a month's allowance. At five nines, there is no time for a person to even notice a problem; everything must recover automatically. Each extra nine costs a lot more than the one before.

**Parts in sequence multiply.** A request that must pass through several parts succeeds only if *every* part works. So the availabilities multiply:

> availability of a chain = A₁ × A₂ × A₃ × ...

Take an example question path: an API at 99.9%, a search service at 99.9%, and a model service at 99.5%. Together: 0.999 × 0.999 × 0.995 ≈ 0.993, or **about 99.3%**. That is lower than any single part. Every part you add to a chain lowers the whole, a little each time. It is the same arithmetic as the slow parts in Lesson 2.4.

![Top: parts in sequence multiply to about 99.3%; bottom: two copies in parallel give 99.99%](../../.gitbook/assets/diagrams/m03-availability-math.png)

*Example numbers. A chain is weaker than its weakest part; two copies side by side are stronger than either copy alone.*

**Parts in parallel combine the other way.** If two copies can each do the job, and the request succeeds when *at least one* works, the whole fails only when *all* copies fail at once. So you multiply the chances of failure:

> availability of n parallel copies = 1 − (1 − A)ⁿ

Two copies at 99% each: each is down 1% of the time, both down at once 1% × 1% = 0.01% of the time, so together **99.99%**. Two ordinary copies give four nines. This is why failover and replicas (Lessons 3.4 and 3.5) are the main tool for availability.

**Three honest cautions about parallel copies.**

- **Failures must be independent.** The formula assumes the copies fail separately. Two copies in the same room, on the same power supply, running the same faulty update, often fail together. Then the real number is much closer to one copy's.
- **The switch must work.** Parallel copies help only if something notices the failure and routes around it. A failover that takes ten minutes, or does not work, eats into the gain.
- **Planned downtime counts too**, unless your promise says otherwise. Upgrades and maintenance windows are time when people cannot use the service.

**SLA, SLO, SLI.** Three short words appear whenever availability is discussed:

- **SLI** (service level indicator): what you actually measure, for example "share of questions answered without error, per month".
- **SLO** (service level objective): the target you set yourself, for example "99.5% per month".
- **SLA** (service level agreement): a promise to someone else, usually with a consequence (a refund, a penalty) if it is missed. Usually looser than the SLO, so you have a margin.

## 2 · Why it matters

- **It turns "always up" into a decision.** Nobody can build 100%. The real question is which number the business needs and what it is willing to pay for it. A table with downtime in hours makes that conversation possible.
- **Chains are weaker than they look.** A path through ten parts at 99.9% each is only about 99% overall. Knowing this keeps the question path short, or pushes for redundancy on its weakest parts.
- **Redundancy is the lever.** Parallel copies raise availability far more cheaply than making one part perfect. But only when their failures are truly independent.
- **Outside services set a ceiling.** If the model provider promises 99.5%, your question path cannot honestly promise more than that unless you have a fallback.

## 3 · In our pipeline

The two paths have different needs.

- **The question path** is where people wait. Every part on it multiplies: authentication, the chat service, the permission check, search, the model. The weakest link is often an outside model service. A fallback (a second model or region) is the parallel-copy move for that link.
- **The document path** runs in the background. If ingestion is down for an hour, search still works; it just gets a little staler. Its availability shows up as freshness, not as errors. A lower number can be fine here, as long as the freshness requirement from Lesson 3.3 is still met.
- **Shared parts count twice.** The metadata store and the permission data may sit on both paths. Their failure stops questions and documents alike, so they deserve the most redundancy.

Questions to bring to the team:

- What availability does each outside service we depend on promise, in writing?
- What availability would people actually notice and complain about? Per month, how many minutes of "the chat is down" is acceptable?
- Which parts on the question path have a second copy today?

## 4 · Try it

Use [Lab 6 · Count the nines](lab-06-count-the-nines.md) or a calculator. Example question path: chat service 99.9%, permission check 99.95%, search index 99.9%, model service 99.5%. About fifteen minutes.

1. What is the combined availability of the path, and how many hours of downtime per year does it allow?
2. Add a second, independent model service (also 99.5%) in parallel with the first. What is the new combined availability and yearly downtime?
3. Which single change helps more next: a second search index copy, or upgrading the chat service to 99.99%?
4. Why might the answer to step 2 be too optimistic?

**What you should see:** (1) 0.999 × 0.9995 × 0.999 × 0.995 ≈ 99.25%, about 66 hours a year (about 5.5 hours a month). (2) Two model services in parallel: 1 − 0.005² ≈ 99.9975%, so the path becomes about 99.75%, about 22 hours a year. Removing the weakest link cut the downtime to a third. (3) A second index copy takes search from 99.9% to 99.9999%, and the path to about 99.85% (13 hours a year); upgrading the chat service to 99.99% gives about 99.84% (14 hours). They are close; with these example numbers the index copy is slightly better, and the remaining weak spot is the chat service. (4) The two model services may share a failure, for example the same provider, the same region, or the same network route, so they are not truly independent.

## 5 · Check yourself

1. How much downtime per year does 99.9% allow? **About 8.8 hours.**
2. Three parts in a chain, each 99.9%. What is the combined availability? **About 99.7% (0.999 cubed).**
3. Two independent copies in parallel, each 99%. What is the combined availability? **99.99%: both must fail at once, which happens 1% × 1% of the time.**
4. What assumption makes the parallel formula dangerous? **That the copies fail independently; copies sharing power, location, network or software often fail together.**
5. What is the difference between an SLO and an SLA? **An SLO is your own target; an SLA is a promise to someone else, usually with a consequence if missed.**

## 6 · Design note

In section 2 of your design document (requirements), write an availability objective for the question path (for example "99.5% of questions answered without error each month") and one for the document path, written as freshness. In section 8 (risks), list every part on the question path with its availability (promised or guessed, marked "?") and the combined number. Circle the weakest link.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Availability in Numbers", "Availability in Sequence" and "Availability in Parallel" nodes.
- Donne Martin, *The System Design Primer*: "Availability in numbers".
- Microsoft Azure Architecture Center: reliability guidance on composite service level objectives and on defining availability targets.
- Google, *Site Reliability Engineering* (2016), chapter "Service Level Objectives".

All text and examples in this lesson are original. All availability figures are examples, not any provider's promise.

</details>

<details>

<summary>Video script</summary>

"Our service is available ninety-nine percent of the time." Sounds excellent, doesn't it? Ninety-nine out of a hundred.

Now turn it into time. A year has eight thousand, seven hundred and sixty hours. One percent of that is about eighty-eight hours. That's more than three and a half days a year when the service is down. If it all happened in one go, during the week of a big launch, nobody would call that excellent.

[ pause ]

Availability, as a number, is simple. It's the share of time a service works. Time it works, divided by total time. We usually write it as a percentage, and people describe it by counting the nines. Ninety-nine point nine percent is three nines. Ninety-nine point nine nine is four nines.

Each extra nine cuts the allowed downtime by ten.

Two nines: about three and a half days a year. Around seven hours a month.

Three nines: about nine hours a year. Around forty-four minutes a month.

Four nines: under an hour a year. About four minutes a month.

Five nines: about five minutes a year. Twenty-six seconds a month.

Think about what that means. At four nines, a single failover that takes five minutes uses up more than a month's allowance. At five nines, there isn't even time for a person to notice a problem. Everything has to recover by itself. And every extra nine costs much more than the one before.

[ pause ]

Now, real requests don't touch just one part. They pass through several. So how do we combine them?

When parts are in sequence, a request only succeeds if every part works. So the availabilities multiply.

Take an example. An A P I at ninety-nine point nine percent. A search service at ninety-nine point nine. A model service at ninety-nine point five. Multiply them together, and you get about ninety-nine point three percent. That's lower than any single part. Every part you add to a chain lowers the whole, a little each time. It's the same arithmetic we saw with slow requests in module two.

When parts are in parallel, it works the other way. If two copies can each do the job, the request only fails when both fail at the same time. So instead, you multiply the chances of failure.

Two copies, each available ninety-nine percent of the time. Each is down one percent of the time. Both down at once? One percent of one percent. That's one in ten thousand. So together, they reach ninety-nine point nine nine percent. Two ordinary copies give you four nines. That's why failover and replicas are the main tools for availability.

[ pause ]

But be honest about three things.

First, the copies must fail independently. The formula assumes they fail separately. Two copies in the same room, on the same power supply, running the same faulty update, often fail together. Then the real number is much closer to just one copy.

Second, the switch must work. Parallel copies only help if something notices the failure and routes around it.

Third, planned downtime usually counts too. Upgrades and maintenance are still time when people can't use the service.

You'll also hear three short terms. An S L I is what you measure. An S L O is the target you set yourself. And an S L A is a promise to someone else, usually with a penalty if you miss it.

[ pause ]

Let's try our own question path, with example numbers. A chat service at ninety-nine point nine. A permission check at ninety-nine point nine five. A search index at ninety-nine point nine. A model service at ninety-nine point five.

Multiply them, and you get about ninety-nine point two five percent. That allows about sixty-six hours of downtime a year. The weakest link is clearly the model service.

So add a second, independent model service in parallel. Now the model step is almost never down, and the whole path rises to about ninety-nine point seven five percent. That's about twenty-two hours a year. Removing the weakest link cut the downtime to a third.

The document path is different. It runs in the background. If ingestion stops for an hour, search still works. It just gets a little staler. So there, availability shows up as freshness, not as errors.

And a question for your team: what availability does each outside service we depend on actually promise, in writing? Your question path can't honestly promise more than its weakest link, unless you have a fallback.

Lab six lets you build these chains yourself, and watch the downtime change as you add parts and copies.

But first, a short capsule. Every choice in this module, consistency or availability, one copy or two, is a decision someone will question later. Next, we learn to record it, with the help of an AI assistant.

</details>
