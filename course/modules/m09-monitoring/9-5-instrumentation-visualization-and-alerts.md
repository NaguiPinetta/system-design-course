# Lesson 9.5 · Instrumentation, visualization and alerts

**Covers:** how a system is made to report on itself (instrumentation), the three kinds of record (logs, metrics and traces), correlation IDs that follow one question across every part, dashboards built for a purpose, and alerts that people trust: alerting on symptoms, paging a person only when action is needed, and avoiding noisy alerts. **Does not cover:** which signals to measure (Lessons 9.1 to 9.4), choosing monitoring products (this course recommends none), or reliability patterns such as circuit breakers (Module 12).

## 1 · The idea

A hospital ward has three ways of knowing how a patient is doing. The monitor by the bed shows a few numbers continuously: heart rate, oxygen, blood pressure. The chart at the foot of the bed holds written notes: "11:40, complained of pain, gave medicine". And when something goes wrong, a doctor can follow one event from start to finish: when the call came, who answered, which test was ordered, how long each step took. The monitor sounds an alarm only for a few things, and only when a nurse needs to come now. If it beeped for everything, the nurses would learn to ignore it.

**Instrumentation** means adding code to a system so that it reports what it is doing. Without it, the signals of the last four lessons do not exist. It produces three kinds of record, like the ward's three.

**Metrics: numbers over time.** A **metric** is a number recorded at regular intervals: questions per minute, p95 latency, queue length, cost per day. Metrics are small and cheap to keep for months, easy to chart and easy to alert on. They tell you *that* something changed, not *why*. Monitoring a metric for a whole system usually means counting at each copy and adding up.

**Logs: events with details.** A **log** is a record of one event, written when it happens: "question received", "search returned 20 chunks, 3 filtered by permission", "model call failed: too many requests". Logs are best written as **structured** records, with named fields (time, part, correlation ID, outcome, duration), rather than free sentences, so they can be searched and counted. They tell you *what happened* in detail, but they are large: keep them for days or weeks, not forever, and never put secrets in them (Lesson 9.3).

**Traces: one request's journey.** A **trace** follows one request through every part it touches, recording each step (called a *span*) with its start and duration. It answers "where did the time go in *this* question?", which neither metrics nor logs answer well on their own.

**Correlation IDs.** The thread that ties the three together is a **correlation ID**: a unique label created when a question arrives (say, `q-7f3a`) and passed along to every part that works on it: the access check, the embedding call, the search, the metadata store, the model call. Every log line and every span carries it. Then, when a person reports "my answer at 10:42 was wrong and slow", you search for one ID and see the whole story in order. On the document path, the job ID or document ID plays the same role.

![One question traced across the pipeline with a single correlation id](../../.gitbook/assets/diagrams/m09-trace.png)

*Every step carries the same id. Search and the other lookups take tens of milliseconds; the model call takes about 94% of the 3.3 seconds. Times are examples.*

**Dashboards: pictures with a purpose.** A **dashboard** is a page of charts. A good one answers a question for a specific audience; a bad one shows everything that can be charted. Two kinds cover most needs:

- **An overview** for anyone: are we meeting our targets? The top row shows the SLOs from Lesson 9.1 (availability, p95 latency, freshness), then quality (test-set hit rate, no-answer rate), then cost per day against budget. If the overview is all green, nobody needs to look further.
- **A working dashboard** per part, for the people who fix it: the four golden signals for that part and the causes behind them (workers busy, cache hit rate, retries, dead letters).

**Alerts: when to interrupt a person.** An **alert** is a rule that sends a message when a signal crosses a threshold. The hardest lesson of monitoring is that **too many alerts is as bad as too few**. When alerts fire often and nothing needs doing, people stop reading them (often called *alert fatigue*), and the one that matters gets missed. Three rules, all from the SRE book's practice:

1. **Alert on symptoms, not causes.** A **symptom** is something people feel: answers failing, slow, wrong or stale. A **cause** is something behind it: a busy processor, a full disk, a cache miss. Causes go on the working dashboard, where they help diagnose; only symptoms alert. A busy processor that nobody feels is not a problem yet.
2. **Page a person only when action is needed now.** Paging (waking someone, interrupting their evening) is for problems that will get worse or will not fix themselves. Everything that can wait becomes a ticket for working hours.
3. **Every alert has an owner, a threshold with a duration, and a note on what to do.** "p95 above 8 seconds *for 10 minutes*" ignores a single slow minute. The note on what to do (often called a *runbook*) says what to check first.

![Who hears about a signal that crosses its threshold](../../.gitbook/assets/diagrams/m09-alert-flow.png)

*A page needs people to feel the problem and someone to act now. Causes go on a dashboard; problems that can wait become a ticket.*

## 2 · Why it matters

- **You cannot measure what nobody recorded.** Instrumentation is cheapest when a part is built and expensive to add during an incident.
- **Correlation IDs turn hours into minutes.** Without them, matching a person's complaint to log lines across five parts is guesswork.
- **Trust is the whole value of an alert.** An alert people ignore is worse than none: it gives a false sense of safety.
- **Dashboards shape attention.** Whatever is on the top row is what the team will care about. Put people's experience there.

## 3 · In our pipeline

**Instrumentation plan, by path.**

- *Question path:* the question service creates the correlation ID and passes it to every call. Each step logs one structured record with the ID, its duration and its outcome; the service records metrics for traffic, errors and latency per step; a share of questions (say 1 in 10, plus every slow or failed one) is kept as a full trace, which keeps storage reasonable.
- *Document path:* every job carries the document ID and a job ID; each step logs them. Metrics: changes detected, jobs finished, queue length, oldest job, dead letters, embedding tokens.
- *Audit log:* separate, as in Lesson 9.3.

**One overview dashboard,** example layout: health (availability against SLO, synthetic check), performance (p95 whole answer, time to first words), quality (test-set hit rate, no-answer rate, citation presence), freshness (canary lag, oldest job), cost (today against usual, month against budget), security (permission canary, failed sign-ins).

**A small set of alerts** (thresholds are proposals):

| Alert | Fires when | Who | How |
|---|---|---|---|
| Questions failing | availability below 99% for 10 minutes | on-call person | page |
| Answers slow | p95 whole answer above 8 s for 10 minutes | on-call person | page |
| Known question failing | 3 synthetic checks in a row fail | on-call person | page |
| Permission canary | any answer cites a document the person may not see | security contact and on-call | page |
| Search stale | canary lag above 2 hours | pipeline team | ticket |
| Quality drop | test-set hit rate below 80% for 2 hourly runs | pipeline team | ticket |
| Cost spike | today above twice the usual by midday | pipeline team lead | message, same day |
| Runaway account | one account asks 10 times its usual for an hour | security contact | page |

Eight alerts, five of which page. Each page is something people feel, or a risk that grows by the minute, and someone must act on it now. Processor use, cache hit rate, retries and queue length stay on dashboards.

## 4 · Try it

Fifteen minutes. A colleague proposes these alerts. For each, decide: **page**, **ticket**, **dashboard only** or **delete**, and fix the threshold if needed.

1. Processor above 80% on any copy of the question service.
2. Any single question takes more than 10 seconds.
3. Dead-letter queue above zero.
4. Thumbs-down share of rated answers above 30% this week.
5. Availability below 99.5% for 10 minutes.
6. A daily email listing every error from the last day.

**What you should see:** (1) Dashboard only: a cause, not a symptom; people may feel nothing. (2) Delete or rewrite: one slow question is normal; use p95 over 10 minutes. (3) Ticket: a person must look at the stuck documents, but in working hours. (4) Ticket, reviewed weekly: a symptom, but not urgent. (5) Page, if the team agrees the threshold: people are failing to get answers right now. (6) Delete: a list nobody reads is not an alert; put error rates on the dashboard instead.

## 5 · Check yourself

1. What are the three kinds of record, and what does each answer? **Metrics (numbers over time: that something changed), logs (events with details: what happened) and traces (one request's journey: where the time went).**
2. What is a correlation ID for? **It labels one question across every part, so all its log lines and steps can be found and put in order.**
3. What is the difference between a symptom and a cause, and which should alert? **A symptom is something people feel (failing, slow, wrong, stale answers); a cause is behind it (busy processor, full disk). Alert on symptoms; show causes on dashboards.**
4. When should an alert page a person? **Only when people feel the problem and someone must act now; anything that can wait becomes a ticket.**
5. Why does an alert need a duration, such as "for 10 minutes"? **So a single bad minute or slow request does not wake anyone; only a lasting problem fires.**

## 6 · Design note

In section 9 of your design document, write the instrumentation and alert part: where the correlation ID is created and which parts pass it on; what each step logs; what share of questions is traced; the overview dashboard's rows; and the list of alerts, each with its threshold and duration, owner, page or ticket, and a one-line note on what to check first.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Monitoring and diagnostics guidance" (instrumentation, collecting and storing data, visualization and alerting sections).
- Google, *Site Reliability Engineering* (the SRE book): the chapters on monitoring distributed systems (symptoms versus causes, the four golden signals) and on practical alerting.
- roadmap.sh, System Design roadmap: "Monitoring" section, "Instrumentation", "Visualization and Alerts" nodes.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Think about a hospital ward. There are three ways of knowing how a patient is doing.

The monitor by the bed shows a few numbers all the time. Heart rate. Oxygen. Blood pressure. The chart at the foot of the bed holds written notes. Eleven forty, complained of pain, gave medicine. And when something goes wrong, a doctor can follow one event from start to finish. When the call came, who answered, which test was ordered, how long each step took.

And the monitor only sounds an alarm for a few things, when a nurse needs to come now. If it beeped for everything, the nurses would learn to ignore it.

[ pause ]

Instrumentation means adding code to a system so it reports what it's doing. Without it, none of the signals in this module exist. And it produces three kinds of record, just like the ward.

Metrics are the monitor. A number, recorded at regular intervals. Questions per minute. Latency. Queue length. Cost per day. They're small, cheap to keep for months, and easy to chart and alert on. They tell you that something changed. Not why.

Logs are the chart. A record of one event, written when it happens. Question received. Search returned twenty chunks, three filtered by permission. Model call failed. Write them with named fields, like time, part, outcome and duration, so they can be searched and counted. They tell you what happened, in detail. But they're big, so you keep them for days or weeks. And never with secrets in them.

Traces are the doctor following one event. A trace follows one request through every part it touches, and records how long each step took. It answers, where did the time go in this question?

[ pause ]

The thread that ties all three together is a correlation ID. A unique label, created when a question arrives, and passed along to every part that works on it. The access check. The embedding call. The search. The model. Every log line carries it.

So when someone says, my answer at ten forty-two was wrong and slow, you search for one ID and see the whole story, in order.

In our example trace, the access check, embedding, search and fetching text each take tens of milliseconds. The model takes about three seconds out of three point three. Ninety-four percent of the time. Now you know where to look first.

You don't have to keep a full trace of every question. A common choice is to keep, say, one in ten, plus every question that was slow or failed. That keeps storage reasonable, and you still have the ones you'll want to look at.

[ pause ]

Next, dashboards. A good dashboard answers a question for a specific audience. A bad one shows everything that can be charted.

Two kinds cover most needs. An overview, for anyone. Are we meeting our targets? The top row shows availability, latency and freshness. Then quality, then cost against budget. If it's all green, nobody needs to look further. And a working dashboard for each part, for the people who fix it, with the causes behind the numbers.

[ pause ]

And then alerts. The hardest lesson in monitoring is this. Too many alerts is as bad as too few. When alerts fire often and nothing needs doing, people stop reading them. And the one that matters gets missed.

So, three rules.

Alert on symptoms, not causes. A symptom is something people feel. Answers failing, slow, wrong, or stale. A cause is something behind it. A busy processor. A full disk. Causes go on the working dashboard, to help diagnose. Only symptoms alert.

Page a person only when action is needed now. If it can wait, it becomes a ticket for working hours.

And every alert has an owner, a threshold with a duration, and a note on what to do. P ninety-five above eight seconds, for ten minutes. So one bad minute doesn't wake anyone.

In our pipeline, that comes to about eight alerts. Five page someone. Questions failing. Answers slow. The known question failing. The permission canary. And one account suddenly asking ten times its usual, which is either a looping tool or someone copying content out. Stale search, a quality drop and a cost spike become tickets or same-day messages. Processor use, cache hit rate and queue length stay on dashboards.

For your design document, write where the correlation ID is created, what each step logs, your overview dashboard, and your alert list, with owners and what to check first.

Next, a short capsule. How to get an AI assistant to help write a monitoring plan, and how to check what it gives you.

</details>
