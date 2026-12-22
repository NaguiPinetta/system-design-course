# Key points · 3.3 Weak, eventual and strong consistency

## What this lesson covers
at: the three common consistency patterns (weak, eventual, strong)
The three **consistency patterns** (weak, eventual, strong), what each promises and costs, the middle ground "read your own writes", and how to write a freshness requirement.

## Rumour, newsletter, meeting
at: Think of three ways news can reach the people
- **Rumour:** some hear it, nobody checks.
- **Newsletter:** everyone knows within the hour.
- **Meeting:** nobody leaves until all confirm. Slow, but everyone knows the same.

These are the three **consistency patterns**.

## Weak: no promise
at: After a write, a read may or may not see it.
After a write, a read may or may not see it. **Weak consistency** fits data where only "now" matters: a live view count, a cursor position, a video call skipping a dropped moment.

## Eventual: all agree in the end
at: After a write, reads may return old data for a while
Reads may be old for a while, but with no new writes all copies **eventually** agree. This is how AP systems behave. Most search indexes, caches and read copies are eventually consistent.

## Two cautions about eventually
at: It does not say *how long*
"Eventual" has **no time limit**, so add a number: "within 15 minutes for 95 out of 100 changes". During the lag, a change can appear, disappear and appear again across copies.

## Strong: everyone sees it at once
at: After a write is confirmed, every read sees it.
After a confirmed write, every read sees it. Writes wait for enough copies, or reads go to the one current copy. This is CP: **slower writes** and refusals during a partition.

## Read your own writes
at: Often what people actually need is narrower
After I change something, **I** see my change; others may see it later. This avoids "I just saved it and it's gone!" cheaply, for example by sending my reads to the copy my write went to.

## The four patterns side by side
at: Pattern | Promise after a write | Cost | Fits
- **Weak:** no promise, live throwaway data.
- **Eventual:** search indexes, caches.
- **Read your own writes:** editing tools, settings pages.
- **Strong:** highest cost; permissions, money, stock counts, locks.

## Consistent is not one thing
at: When someone says a system is consistent
Ask **which pattern** and **how long the lag** is. Eventual without read-your-own-writes brings "where did my edit go?" complaints. Strong where it isn't needed brings slowness and errors.

## Price and testability
at: Stronger promises cost latency, availability, or both.
Stronger promises cost latency, availability or both: waste where not needed, risk where skipped. "95% of changes visible within 15 minutes" can be **measured**. "Up to date" cannot.

## Our pipeline is eventual
at: Our pipeline is **eventually consistent by nature**
Every step from fetch to index takes time. **Content search:** eventual with a number, such as 95 of 100 changes searchable within 30 minutes. **Editor's view:** show "processing", or search it directly.

## Permissions strong, signals weak
at: Permissions: strong, or close to it.
Check "may this person read this?" against an **authoritative, current source** before showing results, even if content sits in an eventual index. A "questions answered today" counter needs no promise.

## Questions for the team
at: What is our real lag today, from a change in a source
What is our real lag from a source change to search? What do people see when they search for something they just added? Where does the permission check get its data, and how old is it?
