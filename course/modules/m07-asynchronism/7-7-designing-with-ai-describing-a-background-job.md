# 7.7 · Designing with AI: describing a background job

**Capsule.** Short and practical: how to get a background job design from an AI assistant that survives crashes, duplicates and bad documents, not only the happy path. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "design an ingestion job for our knowledge pipeline" and you will get a tidy happy path: watch for changes, put a message on a queue, a worker chunks and embeds, write to the index. It reads well. Usually it is silent on what happens when the worker crashes halfway, when the same message arrives twice, or when one document fails every time. Those are exactly the cases this module is about.

To get a design you can use, give it what the job template asks for:

- **The job and its trigger**: what starts it (events, a schedule, both) and from which sources.
- **The numbers that bound it**, from your estimation sheet: normal changes per hour, the largest burst you can name, and the embedding service's limit.
- **What the queue promises**: at-least-once delivery, the visibility timeout, whether order is kept. If you do not know, say so and ask it to assume at-least-once.
- **What already exists**: the metadata store, the index and how chunks are keyed today, if known.
- **The format you want back**: the [job template](../../kit/job-template.md)'s lines, every number traced to an input or labelled as an assumption.
- **What it must cover**: "For each step, say what happens if the worker crashes right after it, and what happens if the same message is processed twice."

## A worked conversation

A shortened example. The prompt:

> Design the "process a changed document" job for our knowledge pipeline, using the job template lines
> (attached). Inputs (examples): sources send a notification on save; about 2,000 changes a day, bursts of
> up to 10,000 when a folder moves; the embedding service allows 24 documents a second; one worker embeds
> about 2 a second. The queue delivers at least once, visibility timeout 5 minutes. For each step, say
> what happens on a crash right after it and on a duplicate message. Label every assumption.

An excerpt of the kind of reply to expect, with notes:

> **Trigger:** source notifications, one message per changed document.
> **What it does:** take message → fetch and clean → chunk → embed → insert chunks into the index →
> mark the document as processed → acknowledge. *(Flaw 1)*
> **Retries:** on any error, retry immediately, up to 10 times. *(Flaw 2)*
> **Concurrency:** 20 workers, to clear a 10,000-document burst in about 4 minutes. *(Flaw 3)*
> **Crash after "insert chunks":** the message reappears after 5 minutes and is processed again.
> **Monitoring:** alert if the queue length exceeds 5,000.

What to notice:

- **Flaw 1: not idempotent, and it says so without noticing.** It writes "insert chunks", and its own crash line says the message "is processed again". Put together, a crash after inserting means every chunk of that document goes in twice (Lesson 7.5, and Lab 12 with idempotency off). It needs an upsert keyed on document id and chunk number, a content hash check, and a processed record written after the chunks. It also has no trigger for missed events: no nightly scan (Lesson 7.4).
- **Flaw 2: retries with no wait, no sorting and no exit.** "Retry immediately" hammers an embedding service that is already saying 429, and so do all the other workers (Lesson 7.6, retry storm). "Any error" retries a deleted document ten times. And after ten tries, then what? There is no dead-letter queue, so a poison document either vanishes or loops.
- **Flaw 3: the arithmetic ignores the shared limit.** 20 workers at 2 a second is 40 a second, but the service allows 24. The burst takes about 7 minutes, not 4, and the extra 8 workers only collect "too many requests" (Lesson 7.3). It also leaves nothing for questions, which use the same service.
- **The best line is the crash line.** Asking "what happens on a crash right after each step" made the reply expose its own flaw. That instruction does more work than any other in the prompt.
- **One weak signal.** Queue length alone does not say how stale search is; the oldest message's age does (Lesson 7.6). And there is no owner.

## How to check what comes back

A checklist built from this module. Run it on every AI-made job design:

1. **Twice:** for each step that writes something, does a second run add or replace? Look for "insert", "append", "add", "increment": each needs a stable key or a check.
2. **The "done" mark:** is the processed record written after the work, never before?
3. **Crash after each step:** does the design say what happens? Does any answer end with half the work done and nothing to finish it?
4. **Retries:** a limit, a growing wait, jitter, Retry-After respected, and a list of failures that are not retried?
5. **Dead letters:** where do jobs go after the last try, who looks, how often, and can they be replayed safely?
6. **Shared limits:** recompute the throughput yourself: workers × speed, capped by the outside limit. Is there room left for the question path?
7. **Missed triggers:** if an event never arrives, what catches it?
8. **Signals:** is there an oldest-message alert, a dead-letter alert, and an owner?

**A useful trick:** ask the assistant to play the job forward for one document through three bad days: the worker crashes after embedding; the same message arrives twice a second apart; the document is a file that crashes the cleaner every time. Ask what the index and the processed record contain at the end of each day. Gaps that hide in a tidy design show up when someone must say what is in the index.

## Toolkit card

Module 7 adds one piece to the design kit:

- **[Job and queue template](../../kit/job-template.md):** one card per background job: trigger, input message, what it does, output, idempotency key, retries and backoff, timeout, dead-letter handling, concurrency limit, ordering needs, monitoring signal and owner, with a filled-in example and checks before a review. Paste it into an assistant's instructions, ask it to fill one card per job with your numbers and to say what happens on a crash after each step, then check the result with the list above.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to state its assumptions).
- roadmap.sh, System Design roadmap ("Asynchronism" and its child nodes), Donne Martin, *The System Design Primer* ("Asynchronism"), and Microsoft Azure Architecture Center ("Queue-Based Load Leveling", "Competing Consumers", "Retry" and the "Background jobs" guidance), for the ideas the checklist refers to (credited on each lesson).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant to design an ingestion job, and you'll get a tidy happy path. Watch for changes, queue a message, chunk, embed, write to the index. It reads well.

What it usually doesn't say is what happens when the worker crashes halfway. Or when the same message arrives twice. Or when one document fails every single time. And those are exactly the cases this module was about.

[ pause ]

So give it what starts the job, the numbers, meaning normal changes a day, the biggest burst and the embedding limit, and what the queue promises. If unsure, say at least once. Ask for the job template's lines back, every number traced or labelled.

And add one instruction that does more work than all the others. For each step, say what happens if the worker crashes right after it, and what happens if the same message is processed twice.

[ pause ]

Here's a reply to that kind of prompt.

The steps: take the message, fetch, chunk, embed, insert the chunks, mark the document processed, acknowledge. And further down, the crash line: if it crashes after inserting, the message comes back and is processed again.

Put those two lines together. Insert, then process again. That's every chunk of that document in the index twice. The reply wrote its own bug down and didn't notice. What it needs is an upsert by document and chunk number, a fingerprint check, and the processed record written after the chunks. That crash instruction is what exposed it.

Next: retry immediately, on any error, up to ten times. Three problems. Immediately means hammering a service that's already saying "too many requests". Any error means retrying a deleted document ten times. And after ten tries, then what? No dead-letter queue. So a poison document either vanishes, or loops.

Then: twenty workers, to clear a ten-thousand-document burst in about four minutes. Do the arithmetic. Twenty workers at two a second is forty a second. The service allows twenty-four. So it takes about seven minutes, and eight of those workers just collect refusals. And nothing is left for questions, which use the same service.

And the only alert is on queue length. The age of the oldest message says far more about how stale search is. And nobody owns the job.

[ pause ]

When a design comes back, run a checklist.

For every step that writes, does a second run add, or replace? Look for words like insert, append, add. Each one needs a stable key or a check.

Is the "done" mark written after the work, never before?

What happens on a crash after each step? Does anything end half done, with nothing to finish it?

Do retries have a limit, a growing wait, some randomness, and a list of failures that shouldn't be retried?

Where do failed jobs go, who looks, and can they be replayed safely?

Recompute the throughput yourself, capped by the shared limit. Ask what catches an event that never arrives. And look for an oldest-message alert, a dead-letter alert, and an owner.

[ pause ]

Here's a trick. Ask the assistant to play one document through three bad days. The worker crashes after embedding. The same message arrives twice, a second apart. The document crashes the cleaner every time. Then ask: at the end of each day, what's in the index, and what's in the processed record? Tidy designs show their gaps when someone has to say what's actually stored.

This module adds the job and queue template to the design kit. One card per job, from trigger to owner. Paste it into an assistant's instructions and ask for one card per job.

Now go and see it for yourself. In lab eleven, flood a queue with ten thousand documents and try four ways of pushing back. In lab twelve, crash a worker, run a batch twice, and watch duplicates appear, then disappear when the job is made idempotent.

</details>
