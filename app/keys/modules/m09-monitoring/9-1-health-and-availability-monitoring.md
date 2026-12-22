# Key points · 9.1 Health and availability monitoring

## What this lesson covers
at: what monitoring is for, health endpoints
What monitoring is for, **health endpoints** (alive and ready), **synthetic checks**, availability from real traffic, uptime targets, and SLI, SLO, SLA and the **error budget**, all on a knowledge pipeline.

## The night porter
at: A small hotel has a night porter
Every hour the porter walks the corridor. Once a night he also rings the front desk from the street, like a guest. That call tells him what the walk never could.

## Is it working at all?
at: means collecting numbers and events from a running system
**Monitoring** collects numbers and events from a running system, so people can tell whether it does its job, notice when it stops, and find out why. First question: **is it working at all?**

## Alive is not ready
at: There are two kinds worth telling apart
A **health endpoint**, often `/health`, answers "are you working?"
- **Alive:** the program runs and can answer. If not, restart it.
- **Ready:** it can reach what it depends on. If not, stop sending it work.

## Don't mix the two
at: Mixing them up causes trouble
If "alive" checks the model provider, a provider outage makes every copy look dead. They are **restarted in a loop** for a problem that is not theirs.

## Act like a person
at: is a small program that uses the system from the outside
A **synthetic check** uses the system from outside, on a schedule: sign in, ask a known question, check the reply. Every part can say "healthy" while the whole fails, because the fault sits **between parts**.

## Real traffic is the honest number
at: Health endpoints and synthetic checks are samples
Checks are only samples. The share of real questions in the last five minutes answered without an error is the most honest **availability** number, because it is what people experienced.

## Measure, target, promise
at: service level indicator) is the measurement
- **SLI:** the measurement, from real traffic.
- **SLO:** your target for it, say 99.5%, agreed by the team.
- **SLA:** a promise to someone else, with a consequence if missed. Many internal tools have none.

## The error budget
at: the amount of failure you have agreed to accept
The gap between 100% and the SLO. At 99.5% of 180,000 questions, that is **900 failed questions**. Burn 600 in an afternoon: time to fix, not ship. A budget never touched may mean the target is too strict.

## Count requests, not hours
at: 99.5% of a 30-day month allows about 3.6 hours down
**Uptime targets** say it in time: 99.5% allows about 3.6 hours down a month. Counting **requests** is usually better: an hour down at 3 a.m. hurts far fewer people than one at the busy hour.

## The module's signal map
at: The picture below is the map for this whole module
Which signals are measured at which part of the pipeline. This lesson covers the **synthetic checker** and the availability numbers; the next four lessons fill in the rest.

![The knowledge pipeline with the signals measured at each part](../../.gitbook/assets/diagrams/m09-signals-map.png)

## Why it matters
at: People should not be your monitoring.
- **People should not be your monitoring.**
- **"Every part is green" is not "it works".** Outages live between parts.
- An agreed target **ends arguments**.
- **Available is not useful:** check the answer, not just that one came back.

## Ready without the provider
at: The question service is ready when it can reach the index
Each part gets alive and ready endpoints. The question service is ready when it reaches the index, metadata store and access check. It does **not need the model provider**: it can still say "answers are delayed".

## The known question
at: Every minute, a test account asks a question
Every minute a test account asks a question from a known test document. It passes only if the answer comes in time, **retrieves that document** and cites it. One check covers sign-in, search, permissions, the provider and citations.

## The test set
at: A bigger version runs a
Once an hour, run 50 questions with known source documents and report the **retrieval hit rate**. A drop from 92% to 70% means search got worse, even though nothing is "down".

## The canary document
at: Every hour, a script edits a test document
A script writes the current time into a test document; another check records when it becomes searchable. That gap is the **freshness lag**: the whole document path, end to end, in one number.

## Keep test traffic apart
at: Mark the test account and test documents clearly
Mark the test account and test documents clearly, keep them **out of usage numbers**, and give them only the permissions they need.

## Decide what counts as failure
at: Two decisions to write down
Count, per minute, questions received and answered without error. Write down: does a **very slow answer** fail (often over 30 seconds)? "I could not find anything" counts as available, but is tracked as a **quality signal**.

## Example targets
at: 99% of checks over 7 days
Proposals to agree, not facts:
- Questions without error: **99.5%** over 30 days.
- Known question passing: 99% over 7 days.
- Retrieval hit rate: at least **85%**, hourly.
- Canary freshness lag: under 1 hour, 95% of the time.

## Count the provider separately
at: Count its failures and slow calls separately
Track the **model provider's** failures and slow calls on their own. Then a report can say "our part was fine; the provider was down for 40 minutes", and a second-provider decision rests on numbers.
