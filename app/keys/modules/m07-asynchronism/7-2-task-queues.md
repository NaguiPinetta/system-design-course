# Key points · 7.2 Task queues

## What this lesson covers
at: what a task queue adds to a message queue
What a **task queue** adds to a message queue: task descriptions, workers and concurrency, timeouts, retries, priorities and separate queues, and delayed tasks.

## Notes versus jobs
at: A message queue carries notes.
A message queue carries notes. A **task queue** carries jobs, with rules. "Table 6 ordered soup" is a fact. "Make one soup by 8:15, tell the chef if it burns twice" is a task.

## Workers handle the usual troubles
at: plus a system of **workers** that run those tasks
Each message names a **task** and its inputs. **Workers** run the tasks and handle the usual troubles: too slow, failed, should wait. Teams usually use a ready-made library, such as Celery, or a cloud service.

## What a task description holds
at: the name of the task, such as "embed document"
- **What to run:** "embed document".
- **Inputs:** small references, "document 42, version 7".
- **Rules:** how long it may run, how often to retry, how long to wait, how important it is.

## Concurrency is what services see
at: Each worker can run a set number of tasks at once
Each worker runs a set number of tasks at once: its **concurrency**. Ten workers at 4 each means 40 tasks in progress, so up to 40 calls to the embedding service at once.

## Timeouts free stuck workers
at: Timeouts** stop a stuck task from holding a worker forever
A 2-minute **timeout** on a 5-second task frees the worker and counts a failure. It must be longer than the slowest normal task, and matched to the **visibility timeout**, or a second worker starts the same task.

## Retries, with two rules
at: Retries** handle failures that go away by themselves
**Retries** handle brief failures like 429, 503 or a dropped network. Two rules: **wait longer** after each failure, and **stop** after a set number of tries, so a task for a deleted document doesn't retry forever.

## Fast lane and bulk lane
at: stop big jobs from blocking small, urgent ones
An urgent policy edit should not wait behind a 500,000-document rebuild. Use two queues: a **fast lane** for single changes, a **bulk lane** for rebuilds. Separate queues are simpler to see than priority numbers.

## Delayed tasks
at: are tasks that should not run yet
**Delayed tasks** should not run yet: "re-check this document in an hour". The task queue holds them and releases them on time. This is also how retries wait.

## Why named settings help
at: The hard parts are always the same.
- Every background system needs timeouts, retries and limits; a task queue names them.
- **Concurrency is a budget** for shared services.
- **Lanes protect freshness.**
- A timeout and retry limit turn a silent hang into a clear signal.

## Every setting is a guess
at: every setting is a guess until you measure
Too short a timeout kills healthy work; too long hides stuck work. Retry too eagerly and your own retries hammer a struggling service, a **retry storm**.

## The document path as tasks
at: Fetch and clean a document
Fetch and clean: 1 to 3 s, 1 min timeout. Chunk and embed: 2 to 10 s, 3 min timeout. Remove a deleted document: under 1 s, fast lane. Each gets 5 retries. These are example values.

## Split the hours-long task
at: A task that takes hours is a bad task
A full rebuild that takes hours loses everything on a crash and ties up a worker. **Split it**: one short task lists the documents and puts one task per document in the bulk lane.

## One task or two
at: Whether "fetch" and "embed" are one task or two
Two tasks mean an embedding failure doesn't refetch; one task means fewer moving parts. Either is fine if **written down**. Ask the team how much concurrency the embedding service takes before a 429.
