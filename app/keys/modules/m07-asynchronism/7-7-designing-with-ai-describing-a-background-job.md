# Key points · 7.7 Designing with AI: describing a background job

## Beyond the happy path
at: how to get a background job design from an AI assistant
How to get a background job design from an assistant that survives **crashes, duplicates and bad documents**, not only the happy path.

## The tidy happy path
at: Ask an assistant "design an ingestion job
A plain request gets a tidy **happy path**. It is usually silent on a crash halfway, a duplicate message, or a document that always fails: exactly this module's cases.

## What to give it
at: what starts it (events, a schedule, both)
Give the trigger, the **numbers** (normal changes, largest burst, embedding limit), what the queue promises, what exists, and the template format. Ask what happens on a **crash after each step** and on a duplicate.

## A worked prompt
at: Design the "process a changed document" job
The prompt gives real inputs: 2,000 changes a day, bursts of 10,000, a limit of 24 documents a second, about 2 per worker, at-least-once delivery. It asks about crashes and duplicates, and to **label every assumption**.

## Flaw 1: not idempotent
at: not idempotent, and it says so without noticing
"Insert chunks" plus "processed again" after a crash means every chunk goes in **twice**. It needs an **upsert**, a hash check and a record written after the chunks. And no nightly scan for missed events.

## Flaw 2: blind retries
at: retries with no wait, no sorting and no exit
"Retry immediately" on any error hammers a service already saying 429, a **retry storm**. A deleted document retries ten times. With no **dead-letter queue**, a poison document vanishes or loops.

## Flaw 3: ignores the shared limit
at: the arithmetic ignores the shared limit
20 workers at 2 a second is 40, but the service allows **24**. The burst takes about 7 minutes, not 4, and 8 workers only collect 429s. Nothing is left for questions.

## The crash line does the work
at: The best line is the crash line.
Asking about a **crash after each step** made the reply expose its own flaw. Also: queue length alone is a weak signal; the oldest message's age is better. And there is no owner.

## A checklist for every design
at: Run it on every AI-made job design
- **Twice:** add or replace?
- "Done" mark written after the work?
- Crash after each step?
- Retries with limit, wait, jitter?
- Dead letters, shared limits, missed triggers, signals and an owner?

## Play three bad days
at: ask the assistant to play the job forward
Run one document through a crash after embedding, a duplicate a second apart, and a file that always crashes the cleaner. Ask what the **index and processed record** hold after each day.

## The job template
at: one card per background job
The **job and queue template**: one card per job, from trigger to monitoring signal and owner. Have the assistant fill one per job with your numbers, then check it with the list.
