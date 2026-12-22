# 9.6 · Designing with AI: writing a monitoring plan

**Capsule.** Short and practical: how to get an AI assistant to draft a monitoring plan for a design, so that it covers people's experience, answer quality, freshness and cost, with few alerts and honest thresholds, instead of a long list of everything that can be measured. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "what should we monitor in our knowledge pipeline?" and you will get forty metrics, twenty alerts and a confident threshold on each. It reads like expertise. Most of it is about processors and memory, none of it is about whether answers are any good, and every number in it was made up.

Give it the material a plan needs, and the shape you want back:

- **The design**: the diagram as a list of parts and arrows, both paths, the stores, the outside providers, and where permissions are checked.
- **What people expect**: the non-functional requirements from section 2 of the design document (how fast, how fresh, how reliable), and any SLOs already agreed.
- **The numbers you have**: busy-hour questions, tokens per question, documents and changes per day, the monthly budget, from the [estimation sheet](../../kit/estimation-sheet.md). Say which are guesses.
- **The [monitoring plan](../../kit/monitoring-plan.md) template**, so every signal comes back with what, why, where measured, target, dashboard, alert, who acts and review cadence.
- **The rules**: cover health, performance, quality, freshness, security, usage and cost; alert only on symptoms people feel; page only when someone must act now; mark every threshold as a proposal and say what it is based on; no product names.

## A worked conversation

A shortened example. The prompt:

> Draft a monitoring plan for this design using the attached template. Cover every section of the template.
> Design (excerpt, examples): a question service calls an embedding service, a vector and keyword index, a
> metadata store and an outside model provider. A document path collects changes from four sources through a
> job queue into chunking and embedding workers. Requirements: p95 whole answer under 8 s; changed documents
> searchable within 1 hour. Busy hour: about 0.6 questions a second. Budget: $3,000 a month.

An excerpt of the kind of reply to expect, with notes:

> **Alerts**
> 1. CPU above 75% on any question service copy for 5 minutes: page on-call.
> 2. Memory above 80%: page on-call. 3. Disk above 70%: page on-call.
> 4. Queue length above 1,000: page on-call. 5. p99 latency above 2 s: page on-call. *(Flaw 1)*
> … *(31 more alerts, each paging on-call)* *(Flaw 2)*
> **Dashboards:** request rate, error rate, latency, CPU, memory, disk, network, garbage collection.
> *(Flaw 3: no quality, freshness or cost)*
> **Security:** enable logging of all requests, including headers, for auditing. *(Flaw 4)*

What to notice:

- **Flaw 1: invented thresholds.** "p99 above 2 s" contradicts the requirement it was given (p95 under 8 s), and would fire on almost every answer, because the model alone takes seconds. "Queue length above 1,000" would page someone every time the weekly import runs, which is the queue doing its job. None of the numbers says where it came from. The fix: every threshold is derived from a requirement or a measured baseline, and labelled a proposal.
- **Flaw 2: dozens of pages, mostly about causes.** Processor, memory and disk are causes; nobody using the pipeline feels them. Thirty-six alerts that each page someone would teach the on-call person to ignore all of them (Lesson 9.5). The fix: a handful of pages (about five to eight at most), only for symptoms that need action now; the rest become tickets or dashboard tiles.
- **Flaw 3: no quality, freshness or cost.** The plan would stay green while the pipeline answers "I could not find anything" to every question, while search goes a week stale, or while a looping tool spends the month's budget overnight. These are the signals that are special to a knowledge pipeline, and the ones generic advice leaves out.
- **Flaw 4: a security idea that creates a risk.** Logging every request with its headers puts access tokens into logs (Lesson 9.3). The plan also misses the useful security signals: permission denials, the permission canary, unusual volume per account.

A good follow-up: "Remove every alert on a cause. For each remaining alert, show which requirement or measured baseline its threshold comes from. Add the quality, freshness and cost sections of the template. What would page someone during the weekly import, and should it?"

## How to check what comes back

A checklist built from this module. Run it on every AI-drafted monitoring plan:

1. **All seven sections are there**: health, performance, quality, freshness, security, usage and cost. A missing section is a blind spot, not a simplification.
2. **Quality is measured, not assumed**: test-set hit rate, "no answer" rate, citation presence, thumbs up or down (Lessons 9.1 and 9.4).
3. **Freshness is measured end to end**: a canary document or equivalent, plus the age of the oldest job (Lessons 9.1 and 9.2).
4. **Cost is per question, per day and per team**, with a same-day spike alert, not only a monthly total (Lesson 9.4).
5. **Every threshold says where it came from**: a requirement, an SLO or a measured baseline. Strike out any that cannot.
6. **Few alerts, on symptoms**: count the pages. More than about eight is a warning sign; any page on a cause is a mistake (Lesson 9.5).
7. **Every alert has an owner and a first step.** "Page on-call" is not an owner if nobody knows what to check.
8. **No secrets or full personal data in logs**, and the audit log has a keeper and a retention period (Lesson 9.3).

**A useful trick:** ask the assistant to replay three bad days against its own plan: "The model provider gets slow at the busy hour. Ingestion silently stops on Friday evening. A tool starts calling the pipeline in a loop at 1 a.m. For each, which signal shows it first, which alert fires, and who is woken?" A plan that misses one of these has a hole you can now name. Lab 14 lets you play the same three incidents against your own dashboard.

## Toolkit card

Module 9 adds one piece to the design kit:

- **[Monitoring plan](../../kit/monitoring-plan.md):** one row per signal, with what it is, why it matters, where it is measured, the target or threshold (labelled as a proposal), which dashboard shows it, whether it alerts and who acts, and how often it is reviewed, in seven sections from health to cost. Paste it into an assistant's instructions to get a first draft; then check the draft with the list above.

<details>

<summary>Sources and further reading</summary>

- Google, *Site Reliability Engineering* (the SRE book): the chapters on monitoring distributed systems and on service level objectives, for symptoms versus causes, the four golden signals and targets.
- Microsoft Azure Architecture Center: "Monitoring and diagnostics guidance".
- roadmap.sh, System Design roadmap: "Monitoring" section.
- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to show where each number comes from).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant what you should monitor in your knowledge pipeline, and you'll get a long, confident list. Forty metrics. Twenty alerts. A neat threshold on every one.

It reads like expertise. But look closer. Most of it is about processors and memory. None of it is about whether the answers are any good. And every number in it was made up.

[ pause ]

So start with what you give it. The design, as a list of parts and arrows. What people expect: how fast, how fresh, how reliable. The numbers you have, like busy-hour questions, tokens per question, and the monthly budget, with the guesses marked.

Attach the monitoring plan template, so every signal comes back with what it is, why, where it's measured, a target, a dashboard, whether it alerts, and who acts.

And give it rules. Cover all seven sections, from health to cost. Alert only on things people feel. Page only when someone must act now. Mark every threshold as a proposal, and say what it's based on.

[ pause ]

Here's a reply to a prompt that skipped most of that.

Alert one. Processor above seventy-five percent, page on-call. Alert two, memory. Alert three, disk. Alert four, queue length above a thousand, page on-call. Alert five, the slowest one percent of answers above two seconds, page on-call. And thirty-one more, every one of them paging someone.

Let's take it apart.

First, the thresholds are invented. Two seconds contradicts the requirement it was given, which was eight seconds for most answers. The model alone takes seconds, so this alert would fire all day. And a queue above a thousand would wake someone every time the weekly import runs. That's the queue doing its job. Every threshold should come from a requirement or a measured baseline, and be labelled a proposal.

Second, dozens of pages, mostly about causes. Nobody using the pipeline feels a busy processor. Thirty-six alerts that each wake someone would teach the on-call person to ignore them all.

Third, and this is the big one, there's nothing about quality, freshness, or cost. The plan would stay green while the pipeline answers "I couldn't find anything" to every question. While search goes a week stale. While a looping tool spends the month's budget overnight. Those are exactly the signals that matter for a knowledge pipeline, and exactly the ones generic advice leaves out.

And fourth, a security idea that creates a risk. Log every request, with its headers. That puts access tokens into the logs.

[ pause ]

So when a plan comes back, check it.

Are all seven sections there? Is quality measured, with a test set, the no-answer rate, citations, and thumbs? Is freshness measured end to end? Is cost tracked per question, per day, and per team, with a same-day spike alert?

Does every threshold say where it came from? Strike out the ones that can't.

Count the pages. More than about eight is a warning sign. Any page on a cause is a mistake. And every alert needs an owner and a first step.

Here's a trick. Ask the assistant to replay three bad days against its own plan. The model provider gets slow at the busy hour. Ingestion silently stops on a Friday evening. A tool starts calling the pipeline in a loop at one in the morning. For each one, which signal shows it first, which alert fires, and who gets woken up?

This module adds one piece to the design kit, the monitoring plan. One row per signal, in seven sections, from health to cost.

Now try it yourself. In lab fourteen, you'll build a dashboard and a set of alerts for the pipeline, then play those same three incidents against it, and see what you caught, what you missed, and how much noise you made.

</details>
