# Key points · 9.6 Designing with AI: writing a monitoring plan

## What this capsule is
at: how to get an AI assistant to draft a monitoring plan
Get an assistant to draft a **monitoring plan** that covers people's experience, answer quality, freshness and cost, with **few alerts** and **honest thresholds**, not a list of everything measurable.

## The default answer
at: you will get forty metrics, twenty alerts
Ask plainly and you get forty metrics, twenty alerts and confident thresholds. Mostly **processors and memory**, nothing on whether answers are good, and **every number made up**.

## What to give it
at: the diagram as a list of parts and arrows
- **The design**, both paths, providers, permission checks.
- **What people expect**: requirements and SLOs.
- **Your numbers**, marked if guesses.
- **The monitoring plan template.**
- **The rules**: all seven areas, alert on symptoms, thresholds as proposals, no product names.

## A worked prompt
at: Draft a monitoring plan for this design using the attached template
The prompt gives the design, requirements (**p95 under 8 s**, searchable **within 1 hour**), about 0.6 questions a second at the busy hour, and a $3,000 monthly budget.

## A typical flawed reply
at: CPU above 75% on any question service copy for 5 minutes
The reply pages on-call for CPU, memory, disk, queue length and p99, plus **31 more alerts**. Dashboards show only machine numbers. Security says log every request **with headers**.

## Flaw 1: invented thresholds
at: contradicts the requirement it was given
"p99 above 2 s" contradicts the 8-second requirement. "Queue above 1,000" pages on every weekly import. Fix: derive each threshold from a **requirement or measured baseline**, labelled a **proposal**.

## Flaw 2: pages about causes
at: Processor, memory and disk are causes
Nobody feels processor, memory or disk. Thirty-six pages teach on-call to **ignore them all**. Fix: **five to eight pages at most**, only for symptoms needing action now.

## Flaw 3: missing what matters
at: The plan would stay green while the pipeline answers
The plan stays green while every answer is "I could not find anything", search goes a week stale, or a looping tool spends the budget. These are **special to a knowledge pipeline**.

## Flaw 4: a risky security idea
at: Logging every request with its headers puts access tokens into logs
Logging headers puts **access tokens into logs**. The plan also misses real signals: permission denials, the **permission canary**, unusual volume per account.

## A good follow-up
at: Remove every alert on a cause
Remove alerts on causes. Show **where each threshold comes from**. Add quality, freshness and cost. Ask what would page someone **during the weekly import**, and whether it should.

## The checklist
at: All seven sections are there
- **All seven sections.**
- Quality **measured**, freshness **end to end**.
- Cost per question, day and team.
- Every threshold sourced.
- **About eight pages at most**, none on causes.
- Owners and first steps.
- No secrets in logs.

## Replay three bad days
at: ask the assistant to replay three bad days
A slow provider at the busy hour, ingestion stopping on Friday, a **looping tool** at 1 a.m. For each: which signal shows first, which alert fires, who is woken? A miss is **a hole you can name**.

## The monitoring plan card
at: one row per signal, with what it is, why it matters
The kit's **monitoring plan**: one row per signal with why, where measured, a **proposed threshold**, dashboard, alert, owner and review cadence, in seven sections. Use it for a draft, then **check it** with the list.
