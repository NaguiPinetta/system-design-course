# Key points · 9.5 Instrumentation, visualization and alerts

## What this lesson covers
at: how a system is made to report on itself (instrumentation)
How a system reports on itself (**instrumentation**), logs, metrics and traces, **correlation IDs** that follow one question, dashboards with a purpose, and **alerts people trust**.

## Monitor, chart and story
at: A hospital ward has three ways of knowing
A ward has a bedside monitor of numbers, a chart of notes, and the story of one event start to finish. The monitor alarms only when **a nurse must come now**; beeping for everything teaches nurses to ignore it.

## Instrumentation makes the signals
at: means adding code to a system so that it reports
**Instrumentation** is code that makes a system report what it does. Without it, the signals of the last four lessons **do not exist**. It produces three kinds of record.

## Metrics say that, not why
at: is a number recorded at regular intervals
A **metric** is a number recorded at intervals: questions per minute, p95, queue length. Small, cheap to keep for months, easy to chart and alert on. It tells you **that** something changed, not why.

## Logs say what happened
at: is a record of one event, written when it happens
A **log** records one event in detail. Write it **structured**, with named fields (time, part, correlation ID, outcome, duration), so it can be searched. Logs are large: keep days or weeks, never secrets.

## Traces follow one request
at: follows one request through every part it touches
A **trace** records each step (a **span**) of one request, with start and duration. It answers "where did the time go in **this** question?", which metrics and logs answer poorly alone.

## One ID ties it together
at: The thread that ties the three together
A **correlation ID** (say `q-7f3a`) is created when a question arrives and passed to every part. Every log line and span carries it. Search one ID, see the whole story. Jobs use the job or document ID.

![One question traced across the pipeline with a single correlation id](../../.gitbook/assets/diagrams/m09-trace.png)

## The model takes the time
at: the model call takes about 94% of the 3.3 seconds
In the traced example, search and lookups take tens of milliseconds. The **model call** takes about 94% of the 3.3 seconds. Times are examples.

## Dashboards answer a question
at: A good one answers a question for a specific audience
A good **dashboard** answers a question for one audience.
- **Overview:** SLOs on top, then quality, then cost. All green means nobody looks further.
- **Working dashboard** per part: golden signals and their causes.

## Too many alerts is too few
at: too many alerts is as bad as too few
An **alert** fires when a signal crosses a threshold. When alerts fire often and nothing needs doing, people stop reading them (**alert fatigue**), and the one that matters gets missed.

## Three rules for alerts
at: A **symptom** is something people feel
1. **Alert on symptoms** people feel, not causes; causes go on dashboards.
2. **Page only when action is needed now**; the rest becomes a ticket.
3. Every alert has an **owner**, a threshold **with a duration**, and a runbook.

![Who hears about a signal that crosses its threshold](../../.gitbook/assets/diagrams/m09-alert-flow.png)

## Why it matters
at: You cannot measure what nobody recorded.
- **Instrument when you build**; adding it mid-incident is expensive.
- **Correlation IDs turn hours into minutes.**
- **Trust is the whole value** of an alert.
- **Dashboards shape attention**: put people's experience on top.

## Instrument both paths
at: the question service creates the correlation ID
The question service creates the ID; each step logs one structured record and metrics per step. Keep a **full trace** for 1 in 10 questions plus every slow or failed one. Jobs carry document and job IDs. The **audit log** stays separate.

## One overview dashboard
at: example layout: health (availability against SLO
One page, six groups: **health** (availability against SLO, synthetic check), **performance**, **performance**, **quality**, **freshness**, **cost** (today against usual, month against budget) and **security** (permission canary, failed sign-ins).

## Eight alerts, five pages
at: availability below 99% for 10 minutes
Pages: questions failing, answers slow, known question failing, **permission canary**, runaway account. Tickets: search stale, quality drop. Cost spike: a same-day message. Each page is felt by people or **a risk growing by the minute**.
