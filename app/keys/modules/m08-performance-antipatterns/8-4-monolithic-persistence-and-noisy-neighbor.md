# Key points · 8.4 Monolithic persistence and noisy neighbor

## What this lesson covers
at: one data store holding every kind of data
**Monolithic persistence** (one store for every kind of data) and the **noisy neighbor** (one workload taking a shared resource from others): symptoms, causes, how to spot and fix them.

## One shared bathroom
at: A family shares one bathroom.
Five people need one bathroom between seven and eight. The quick errand waits behind the long shower, and one forty-minute bath makes everyone late. Two problems: **one room** for everything, and **one person** taking too much.

## Everything in one store
at: Monolithic persistence is putting every kind of data
**Persistence** means storing data so it survives restarts. **Monolithic persistence** puts every kind of data in one store, usually a relational database: records, logs, files, queues, cache, search data.

## Nobody chooses it
at: one database is the bottleneck for everything
One database is the bottleneck for everything; backups take hours. Starting with one is sensible, and each new kind of data lands there. **Nobody chooses** monolithic persistence; it accumulates.

## Different data, different use
at: different kinds of data are used in very different ways
Logs are written constantly and rarely read; lookups must be fast; imports write millions of rows in bursts. One store tuned for one pattern **serves the others badly**, and they compete.

## A store that fits each use
at: give each kind of data a store that fits how it is used
Logs to a log store, files to file storage, queues to a queue, search data to the index. Separate only **where load patterns clash**: every store must be run and secured. Aim for fewer fights.

## The noisy neighbor
at: named after the flat-mate who plays music at 3 a.m.
When tenants share fixed capacity, one can take so much that the rest suffer: the **noisy neighbor**. Each tenant behaves reasonably from its own point of view.

## Symptoms and causes
at: performance for some users drops sharply
Some users slow down at times unrelated to their activity, and get 429s after sending very little. Sharing is cheap until one tenant grows, runs a batch, or loops. Quiet tenants **can't fix it**.

## Limits and reserved shares
at: measure use per tenant
**Measure use per tenant.** Give each a **limit** and, where it matters, a **reserved share**. Separate very different tenants. Run batches in quiet hours at lower priority.

![A noisy neighbor: shared allowance versus separate limits](../../.gitbook/assets/diagrams/m08-noisy-neighbor.png)

## How they connect
at: Monolithic persistence turns every workload into a neighbor
The two are related. Monolithic persistence turns every workload into a **neighbor** of every other workload, all fighting inside one store.

## Why it matters
at: They decide whether one part's growth hurts the others.
- Separation lets parts **grow on their own**.
- "Slow sometimes"? Look for a neighbor.
- Fixes cost money; pay where the fight is real.
- The document and question paths are **built-in neighbors**.

## Our one-database pilot
at: A first version might keep everything in one relational database
One database with text, chunks, embeddings, job queue, log and permissions works for a pilot. Then a million-row import and twenty polling workers crowd the permission lookup. The **data placement list** says where each belongs.

## Neighbors between paths
at: Even with separate stores, the two paths share things
The paths share the index and the **embedding allowance**. A Monday re-index makes questions fail with 429. Fix: a limit per path, a **reserved share** for questions, quiet-hour runs, and back pressure.

## Neighbors between teams
at: One team builds a tool that asks the pipeline questions in a loop
A tool asking 50 questions a second takes everyone's allowance. Without a **limit per caller**, that one tool crowds out everyone else.

## Who would notice first
at: Is there a limit per caller or per team?
Ask: what in the main database is written or read in **bursts**? Which allowances are shared? Is there a **limit per caller**, and who would notice a tool asking in a loop?
