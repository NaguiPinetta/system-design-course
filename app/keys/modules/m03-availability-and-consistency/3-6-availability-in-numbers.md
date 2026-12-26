# Key points · 3.6 Availability in numbers

## What this lesson covers
at: how availability is written as a percentage ("nines")
Availability as **nines** and the downtime each allows, combining parts in sequence and in parallel, why chains score lower than any part, and **SLA, SLO and SLI**.

## 99% is not excellent
at: The service is available 99% of the time
A year has 8,760 hours. One percent is 87.6 hours: more than **three and a half days** down a year. In one block during a big launch, nobody would call it excellent.

## Counting the nines
at: availability = time it works ÷ total time
**Availability** = time it works ÷ total time, as a percentage. 99.9% is "three nines", 99.99% is "four nines". Each extra nine cuts allowed downtime by ten.

## The nines table
at: Availability | Name | Downtime per year | Per month | Per week
- **99%:** 3.65 days a year, 7.3 hours a month.
- **99.9%:** 8.8 hours a year, 43.8 minutes a month.
- **99.99%:** 52.6 minutes a year.
- **99.999%:** 5.3 minutes a year.

## Each nine costs more
at: At four nines, a single failover that takes five minutes
At four nines, one five-minute failover uses more than a month's allowance. At five nines, everything must **recover automatically**. Each extra nine costs a lot more than the last.

## Chains multiply
at: Parts in sequence multiply.
A request through several parts succeeds only if **every** part works, so availabilities multiply: A₁ × A₂ × A₃. One weak part drags the whole chain down.

## A chain is weaker than any part
at: Take an example question path
API 99.9% × search 99.9% × model 99.5% ≈ **99.3%**, lower than any single part. Every part added to a chain lowers the whole.

![Top: parts in sequence multiply to about 99.3%; bottom: two copies in parallel give 99.99%](../../.gitbook/assets/diagrams/m03-availability-math.png)

## Parallel copies combine
at: Parts in parallel combine the other way.
If one working copy is enough, the whole fails only when all fail at once: **1 − (1 − A)ⁿ**. Two copies at 99% give **99.99%**. That is why failover and replicas matter.

## Three cautions
at: Failures must be independent.
- Copies must **fail independently**, not share a room, power or faulty update.
- The **switch must work**; a slow failover eats the gain.
- **Planned downtime** counts too.

## SLI, SLO, SLA
at: what you actually measure, for example
**SLI:** what you measure.

**SLO:** your own target, such as 99.5% a month.

**SLA:** a promise to others with a consequence, usually looser than the SLO for margin.

## Always up is a decision
at: It turns "always up" into a decision.
Nobody builds 100%. Which number does the business need, at what price? Ten parts at 99.9% give only about **99%**, so keep the question path short or add redundancy.

## Redundancy and ceilings
at: Redundancy is the lever.
Parallel copies raise availability more cheaply than a perfect part, if failures are independent. An **outside service sets a ceiling**: a 99.5% model provider caps you without a fallback.

## Question path and document path
at: is where people wait. Every part on it multiplies
The **question path** multiplies every part; a second model or region is the parallel move. The **document path** shows downtime as **staleness**, not errors. Shared parts count twice and need the most redundancy.

## Questions for the team
at: What availability does each outside service we depend on promise
What does each outside service promise in writing? How many minutes of "the chat is down" a month are acceptable? Which question-path parts have a second copy?
