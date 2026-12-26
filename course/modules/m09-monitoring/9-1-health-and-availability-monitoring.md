# Lesson 9.1 · Health and availability monitoring

**Covers:** what monitoring is for, health endpoints (a quick "are you working?" address on each part), the difference between "alive" and "ready", synthetic checks (a robot that uses the system like a person, on a schedule), measuring availability from real traffic, uptime targets, and SLI, SLO, SLA and the error budget in plain words, all on a knowledge pipeline. **Does not cover:** the arithmetic of nines and of parts in a chain ([Lesson 3.6](../m03-availability-and-consistency/3-6-availability-in-numbers.md)), how a load balancer uses health checks ([Lesson 4.2](../m04-handling-traffic/4-2-load-balancers.md)), speed and saturation (Lesson 9.2), or how alerts reach a person (Lesson 9.5).

## 1 · The idea

A small hotel has a night porter. Every hour he walks the corridor: the lights are on, the lift answers, the front door locks. Once a night he also rings the front desk from the street, as if he were a guest, and asks for a room. If the phone rings out, he knows something a walk down the corridor would never tell him.

**Monitoring** means collecting numbers and events from a running system so that people can tell whether it is doing its job, notice when it stops, and find out why. This module covers what to measure and what to do with it. This first lesson asks the most basic question: **is it working at all?** There are two ways to find out, and the porter uses both.

**Health endpoints: asking each part.** A **health endpoint** is a special address on a service, often `/health`, that answers a tiny question: "are you working?" You met it in [Lesson 4.2](../m04-handling-traffic/4-2-load-balancers.md), where the load balancer asks it every few seconds. There are two kinds worth telling apart:

- **Alive** (sometimes called *liveness*): the program is running and can answer. If not, restart it.
- **Ready** (sometimes called *readiness*): the program can do real work, which usually means it can reach what it depends on: the index, the metadata store, the model provider. If not, stop sending it work, but restarting it will not help if the index is down.

Mixing them up causes trouble: if "alive" checks the model provider, a provider outage makes every copy look dead, and they are restarted in a loop for a problem that is not theirs.

**Synthetic checks: acting like a person.** A **synthetic check** is a small program that uses the system from the outside, the way a person would, on a schedule: sign in, ask a known question, check the reply. Every part can say "I am healthy" while the whole fails, because the fault sits between parts: an expired certificate, a wrong network rule, a permission setting that blocks everyone.

**Real traffic: counting what happened.** Health endpoints and synthetic checks are samples. The fullest answer is the share of real questions in the last five minutes that got an answer without an error: the most honest **availability** number, because it is what people experienced.

**SLI, SLO, SLA and the error budget.** [Lesson 3.6](../m03-availability-and-consistency/3-6-availability-in-numbers.md) introduced three words. Here is how they become monitoring:

- An **SLI** (service level indicator) is the measurement: "share of questions answered without an error, over 30 days". You compute it from real traffic.
- An **SLO** (service level objective) is your target for that measurement: "at least 99.5%". It is a proposal the team agrees, not a law of nature.
- An **SLA** (service level agreement) is a promise to someone else, with a consequence if missed. Many internal tools have none.

The gap between 100% and the SLO is the **error budget**: the amount of failure you have agreed to accept. With 99.5% and, say, 180,000 questions in a month, the budget is 900 failed questions (0.5% of 180,000). If a bad release burns 600 of them in an afternoon, the team knows, in numbers, that it is time to fix rather than ship more. A budget never touched may mean the target is stricter than anyone needs.

**Uptime targets** say the same in time: 99.5% of a 30-day month allows about 3.6 hours down. Counting requests is usually better, because an hour down at 3 a.m. hurts far fewer people than one at the busy hour.

The picture below is the map for this whole module: which signals are measured at which part of the pipeline. This lesson covers the synthetic checker and the availability numbers; the next four lessons fill in the rest.

![The knowledge pipeline with the signals measured at each part](../../.gitbook/assets/diagrams/m09-signals-map.png)

*Each orange card lists what is worth measuring at that part. The synthetic checker asks test questions every minute, the way a person would.*

## 2 · Why it matters

- **People should not be your monitoring.** Without checks, the first sign of an outage is a message saying "is the assistant down?", after many people have already given up.
- **"Every part is green" is not "it works".** Most painful outages live between parts. Only a check that goes all the way through, like a person, sees them.
- **An agreed target ends arguments.** "Is it reliable enough?" becomes a number, and the error budget turns "ship or fix?" into a measurement instead of a mood.
- **Availability is not the same as usefulness.** A pipeline that answers every question quickly with "I could not find anything" is fully up and completely useless. Health checks need to look at the answer, not just the fact that one came back.

## 3 · In our pipeline

**Health endpoints.** Each part gets an "alive" and a "ready" endpoint. The question service is ready when it can reach the index, the metadata store and the access check; it does not need the model provider to be up to be *ready*, because it can still say "answers are delayed" honestly. The document workers are ready when they can reach the job queue and the stores. The index answers a tiny test search.

**Synthetic checks.** Two are worth more than all the others:

1. **The known question.** Every minute, a test account asks a question whose answer is in a known test document, for example "What is the travel policy test phrase?" The check passes only if an answer comes back within a time limit, the known document is among the retrieved chunks, and the answer cites it. That one check covers sign-in, search, permissions, the model provider and citations together. A bigger version runs a **test set** of, say, 50 questions with known source documents once an hour, and reports the **retrieval hit rate**: the share of questions where the right document came back in the top results. A drop from 92% to 70% means search got worse, even though nothing is "down".
2. **The canary document.** Every hour, a script edits a test document in one of the sources, writing the current time into it. Another check searches for that time and records when it first appears. The gap is the **freshness lag**: the time from a document changing to it being searchable. It measures the whole document path end to end, in the one number people care about.

Mark the test account and test documents clearly, keep them out of usage numbers, and give them only the permissions they need.

**Availability from real traffic.** The question service counts, per minute, questions received and questions answered without an error. Two decisions to write down: does a very slow answer count as a failure (a common choice: anything over 30 seconds does), and does "I could not find anything" count as success? It counts as available, but it is tracked as a quality signal (Lesson 9.4).

**Example targets** (proposals to agree with the team, not facts about any pipeline):

| SLI | Example SLO | Measured by |
|---|---|---|
| Questions answered without error | 99.5% over 30 days | real traffic |
| Known-question check passing | 99% of checks over 7 days | synthetic check |
| Test-set retrieval hit rate | at least 85%, checked hourly | synthetic test set |
| Freshness lag of the canary document | under 1 hour, 95% of the time | canary check |

**The model provider.** Count its failures and slow calls separately, so a report can say "our part was fine; the provider was down for 40 minutes", and a decision about a second provider rests on numbers.

## 4 · Try it

Ten minutes. Here is an example month: 150,000 questions, an SLO of 99.5% answered without an error.

1. What is the error budget for the month, in failed questions?
2. On day 9, a release breaks sign-in for some people for two hours and 450 questions fail. On day 20, the model provider has a bad hour and 300 more fail. How much budget is left?
3. During the day-9 problem, every health endpoint was green. Which check would have caught it?

**What you should see:** (1) 0.5% of 150,000 = 750 failed questions. (2) 750 − 450 − 300 = 0. The budget is spent; a team using error budgets would pause risky changes until the month turns or reliability improves. (3) The known-question synthetic check, because it signs in as a person would; the health endpoints only ask each part about itself.

## 5 · Check yourself

1. What is the difference between an "alive" and a "ready" health endpoint? **Alive means the program is running and can answer; ready means it can do real work because it can reach what it depends on. Failing alive calls for a restart; failing ready calls for no traffic.**
2. What can a synthetic check catch that health endpoints cannot? **Faults between parts, such as an expired certificate, a wrong network rule or a broken sign-in, because it uses the system all the way through, like a person.**
3. Why is availability from real traffic more honest than uptime? **It counts what people actually experienced, so a failure at the busy hour weighs more than one at 3 a.m.**
4. What is an error budget? **The amount of failure the SLO allows, for example 0.5% of a month's questions; when it is spent, the team slows changes and fixes reliability.**
5. What does the canary document measure? **Freshness lag end to end: the time from a document changing in a source to it being searchable.**

## 6 · Design note

In section 9 of your design document (monitoring), write the availability part: the SLIs you will measure, a proposed SLO for each (marked as a proposal), whether a slow answer and an "I could not find anything" answer count as success, and the synthetic checks you will run, including what the known question and the canary document are and who owns them.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Monitoring and diagnostics guidance" (health monitoring and availability monitoring sections) and the "Health Endpoint Monitoring" pattern.
- Google, *Site Reliability Engineering* (the SRE book): the chapter on service level objectives, for SLIs, SLOs and error budgets.
- roadmap.sh, System Design roadmap: "Monitoring" section, "Health Monitoring" and "Availability Monitoring" nodes.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Picture a small hotel with a night porter. Every hour he walks the corridor. The lights are on. The lift answers its button. The front door locks.

That's useful. But once a night he does something cleverer. He goes out to the street and rings the front desk, as if he were a guest, and asks for a room. If the phone rings out, he knows something no walk down the corridor would ever tell him.

[ pause ]

This module is about monitoring. Monitoring means collecting numbers and events from a running system, so people can tell whether it's doing its job, notice when it stops, and find out why.

We start with the most basic question of all. Is it working?

There are two ways to find out, and the porter uses both.

The first is to ask each part. A health endpoint is a special address on a service that answers one tiny question. Are you working? We met it in module four, where the load balancer asks it every few seconds.

There are two kinds, and it's worth keeping them apart. Alive means the program is running and can answer. If it isn't, restart it. Ready means it can do real work, because it can reach what it depends on. If it isn't ready, stop sending it work. But restarting it won't help if the index is down.

Mix them up, and you get a nasty loop. If the alive check calls the model provider, then a provider outage makes every copy of the question service look dead. They all get restarted, again and again, for a problem that isn't theirs.

[ pause ]

The second way is to act like a person. A synthetic check is a small program that uses the system from the outside, on a schedule. It signs in, asks a known question, and checks the reply.

Why bother, if every part says it's healthy? Because the worst faults live between parts. An expired certificate. A wrong network rule. A permission setting that blocks everyone. Every part is green, and nobody can use it. The synthetic check is the porter ringing the front desk.

And then there's the fullest answer of all. Real traffic. Of all the questions people asked in the last five minutes, how many got an answer without an error? That's your most honest availability number, because it's what people actually lived through.

[ pause ]

Now three short words from module three. S L I, S L O, S L A.

The S L I is the measurement. The share of questions answered without an error, over thirty days.

The S L O is your target for it. Say, ninety-nine point five percent. It's a proposal the team agrees. Not a law of nature.

The S L A is a promise to someone else, with a consequence if you miss it. Plenty of internal tools don't have one, and that's fine.

The gap between a hundred percent and your target is called the error budget. Say you get a hundred and eighty thousand questions a month. Half a percent of that is nine hundred. That's how many failures you've agreed to accept. If one bad release burns six hundred of them in an afternoon, the team knows, in numbers, that it's time to fix things rather than ship more.

[ pause ]

In our pipeline, two synthetic checks are worth more than all the rest.

The first is the known question. Every minute, a test account asks a question whose answer lives in a known test document. It passes only if an answer comes back in time, the right document was retrieved, and the answer cites it. One check covers sign-in, search, permissions, the model, and citations, all at once.

A bigger version runs a test set of, say, fifty questions every hour, and reports the retrieval hit rate. How often the right document came back near the top. If that drops from ninety-two percent to seventy, search got worse. Even though nothing is down.

The second is the canary document. Every hour, a script writes the current time into a test document in one of the sources. Another check searches for that time and notes when it shows up. The gap is the freshness lag. How long from a document changing to it being searchable. The whole document path, measured in the one number people care about.

One more thing. Availability isn't usefulness. A pipeline that answers every question instantly with "I couldn't find anything" is fully up, and completely useless. So health checks have to look at the answer, not just the fact that one came back.

For your design document, write the availability part. Your S L Is, a proposed target for each, whether slow or empty answers count as success, and which synthetic checks you'll run.

Next: is it fast enough, and is it about to run out of room?

</details>
