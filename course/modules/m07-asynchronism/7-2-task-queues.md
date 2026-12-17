# Lesson 7.2 · Task queues

**Covers:** what a task queue adds to a message queue, what a task description contains, workers and how many tasks each runs at once, timeouts, retries, priorities and separate queues, and delayed tasks. **Does not cover:** what to do when the queue keeps growing (Lesson 7.3), what starts a job and how its result gets back (Lesson 7.4), or making a task safe to run twice (Lesson 7.5).

## 1 · The idea

A message queue carries notes. A **task queue** carries jobs to do, with rules about how to do them.

Compare two notes on the kitchen rail from Lesson 7.1. "Table 6 ordered soup" is a fact; whoever reads it decides what to do. "Make one soup, ready by 8:15, if the pot is empty start a new one, if it burns twice tell the chef" is a task: it says what to do and what to do when it goes wrong.

In software, a task queue is a queue where each message names a piece of work (a **task**) and its inputs, plus a system of **workers** that run those tasks and handle the usual troubles: a task that takes too long, a task that fails, a task that should wait until later. Many teams use a ready-made task queue library or a cloud service for this rather than building it, because the troubles are the same everywhere. The System Design Primer mentions Celery, a widely used task queue for Python, as an example; cloud providers sell their own.

**A task description** usually holds:

- **What to run:** the name of the task, such as "embed document".
- **Its inputs:** small and specific, such as "document 42, version 7". Like a message, a task carries references, not whole documents.
- **Its rules:** how long it may run, how many times to retry, how long to wait between tries, how important it is.

**Workers** are programs that take tasks from the queue and run them. Each worker can run a set number of tasks at once, its **concurrency**. Ten workers, each running 4 tasks at once, can have 40 tasks in progress. That number matters more than the worker count, because it is what outside services see: 40 tasks in progress means up to 40 calls to the embedding service at the same moment (Lesson 2.2, Little's law).

**Timeouts** stop a stuck task from holding a worker forever. Say an embedding task normally takes 5 seconds. A timeout of 2 minutes means: if it is not done by then, give up on this try, free the worker, and treat it as a failure. The timeout must be longer than the slowest normal task, or healthy tasks get cut off, and it must be matched to the queue's visibility timeout (Lesson 7.1): if the queue makes a task visible again while the first worker is still running it, a second worker starts the same task.

**Retries** handle failures that go away by themselves: the embedding service answered 429 "too many requests" or 503 "unavailable" (Lesson 1.3), or the network dropped for a moment. The task queue puts the task back to run again later. Two rules make retries safe. First, wait longer after each failure (Lesson 7.6 shows how). Second, stop after a set number of tries, so a task that can never succeed, such as one pointing at a document that was deleted, does not retry forever.

**Priorities and separate queues** stop big jobs from blocking small, urgent ones. If someone starts a full rebuild of the index (500,000 documents, say), and a person edits an important policy page five minutes later, that edit should not wait behind half a million tasks. The usual answer is two queues: a **fast lane** for single changes and a **bulk lane** for rebuilds, with workers that always check the fast lane first, or a few workers kept for the fast lane only. Some task queues support priority numbers within one queue; separate queues are simpler to see and to watch.

**Delayed tasks** are tasks that should not run yet: "re-check this document in an hour", "retry in 5 minutes". The task queue holds them and releases them at the right time. This is also how retries wait.

## 2 · Why it matters

- **The hard parts are always the same.** Timeouts, retries, waiting between tries, limits on tasks in progress: every system that does background work needs them. A task queue gives them names and settings instead of leaving every team to rediscover them.
- **Concurrency is a budget.** Tasks in progress decide how hard you hit shared services. Setting it on purpose is how you keep the document path from eating the capacity the question path needs (Lesson 2.2).
- **Lanes protect freshness.** Without them, one large job makes every small change wait. People notice when they fix a page and search keeps showing the old text for hours.
- **Timeouts and retry limits turn hangs into decisions.** A task that hangs forever is invisible. A task that times out three times and stops is a clear signal someone can act on (Lesson 7.6 sends it to a dead-letter queue).

The trade-off: every setting is a guess until you measure. A timeout that is too short kills healthy work; too long, and stuck work hides. Retry too eagerly, and a struggling service gets hammered by your own retries (Module 8 calls this a retry storm).

## 3 · In our pipeline

The document path can be described as a small set of tasks. All values below are examples to replace with your own.

| Task | Input | Typical time | Timeout | Retries | Lane |
|---|---|---|---|---|---|
| Fetch and clean a document | document id, source | 1 to 3 s | 1 min | 5 | fast or bulk |
| Chunk and embed a document | document id, version | 2 to 10 s | 3 min | 5 | fast or bulk |
| Remove a deleted document | document id | under 1 s | 1 min | 5 | fast |
| Full rebuild of one source | source name | hours | none: split into one task per document | n/a | bulk |

Notice the last row. A task that takes hours is a bad task: a crash near the end loses everything, and one worker is tied up the whole time. The usual design splits it: one short task lists the documents and puts one task per document into the bulk lane.

Whether "fetch" and "embed" are one task or two is a design choice. Two tasks mean a failure in embedding does not refetch the document; one task means fewer moving parts. Either is fine if it is written down.

Questions to bring to the team:

- How many tasks in progress at once can the embedding service take before it answers 429? Who set that number?
- Is there a way today for one urgent change to jump ahead of a large rebuild?
- What is the slowest normal embedding task, and is any timeout set above it?

## 4 · Try it

A paper exercise, about 10 minutes, with Lab 11 at the end.

1. Copy the table in section 3 and fill it in for your own pipeline, as far as you know. Write a question mark where you do not know.
2. Take the example numbers: the embedding service allows 24 documents a second; one task in progress embeds about 2 documents a second. How many tasks in progress at most should all workers together run? (Little's law: in progress = rate × time.)
3. Open the [Lab 11](lab-11-queue-and-back-pressure.md) page, set **Embedding workers at the start** to 16, press **Skip 1 min**, then the burst button, then **Skip 1 min**. Read the line under the chart that starts "Workers:".

**What you should see:** in step 2, about 12 tasks in progress: 24 a second divided by 2 a second each. In the lab, 16 workers could do 32 documents a second, but the line under the chart says they are capped at 24 by the embedding service limit, and the log reports that the limit was reached. The 4 extra workers add cost and "too many requests" answers, not speed. In your own table, the question marks are your list of things to ask.

## 5 · Check yourself

1. What does a task queue add to a plain message queue? **Rules for running work: timeouts, retries with waits, delayed tasks and priorities, plus workers that apply them.**
2. Why does concurrency matter more than the number of workers? **Tasks in progress is what shared services feel; it decides how many calls hit the embedding service at once.**
3. What goes wrong if the queue's visibility timeout is shorter than the time a task may run? **The queue makes the task visible again while the first worker is still running it, so a second worker starts the same task; the task timeout must end before the visibility timeout does.**
4. Why split a full rebuild into one task per document? **So a crash loses one document's work, not hours of work, and the work spreads over many workers.**
5. What problem do separate fast and bulk lanes solve? **They stop a big job from making small, urgent changes wait behind it.**

## 6 · Design note

In section 5 of your design document, list the tasks on the document path in a table like the one in section 3: input, typical time, timeout, retries and lane. Under it, write the total number of tasks in progress you allow, and which outside limit that number protects.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Task Queues" node.
- Donne Martin, *The System Design Primer*: "Asynchronism", section on task queues.
- Microsoft Azure Architecture Center: "Background jobs" guidance, "Priority Queue" pattern and "Competing Consumers" pattern.

All text and examples in this lesson are original. Times, limits and counts are examples.

</details>

<details>

<summary>Video script</summary>

A message queue carries notes. A task queue carries jobs, with rules about how to do them.

Go back to the kitchen rail. "Table six ordered soup" is a fact. Whoever reads it decides what to do. But "make one soup, ready by quarter past eight, and if it burns twice, tell the chef"? That's a task. It says what to do, and what to do when things go wrong.

[ pause ]

A task queue is a queue where each message names a piece of work and its inputs. Around it sits a system of workers that run those tasks, and handle the usual troubles. A task that takes too long. A task that fails. A task that should wait until later.

Most teams don't build this themselves. They use a ready-made library or a cloud service, because the troubles are the same everywhere.

A task description usually holds three things. What to run, like "embed document". Its inputs, small and specific, like "document forty-two, version seven". And its rules: how long it may run, how many times to retry, and how important it is.

[ pause ]

Workers take tasks and run them. And each worker can run a set number of tasks at once. That's its concurrency.

Here's why that matters. Ten workers, each running four tasks at once, means forty tasks in progress. And forty tasks in progress means up to forty calls hitting the embedding service at the same moment. That's the number the outside world feels. Remember Little's law from module two? This is it again.

[ pause ]

Now the troubles.

Timeouts first. Say an embedding task normally takes five seconds. A timeout of two minutes says: if it's not done by then, give up on this try and free the worker. Make it too short, and healthy tasks get killed. Too long, and stuck tasks hide. And it has to match the queue's own timer. If the queue hands the task out again while the first worker is still running it, now two workers are doing the same job.

Retries next. Some failures go away on their own. The embedding service said "too many requests". The network blinked. So the task goes back to try again later. Two rules keep that safe. Wait longer after each failure. And stop after a set number of tries, so a task that can never work, like one pointing at a deleted document, doesn't retry forever.

[ pause ]

Then priorities. Imagine someone starts a full rebuild of the index. Half a million documents. Five minutes later, a person fixes an important policy page. Should that fix wait behind half a million tasks? Of course not.

The usual answer is two lanes. A fast lane for single changes. A bulk lane for big jobs. Workers check the fast lane first, or a few workers serve only the fast lane. Simple to see, and simple to watch.

And delayed tasks. "Retry in five minutes." "Re-check this in an hour." The task queue holds them and releases them on time.

[ pause ]

In our pipeline, the document path breaks into a few tasks. Fetch and clean a document. Chunk and embed it. Remove a deleted document. Each with an input, a typical time, a timeout and a retry limit.

And watch out for one kind of task: the one that takes hours. Like "rebuild this whole source". A crash near the end loses everything, and one worker is stuck the whole time. The better design splits it. One short task lists the documents, and drops one small task per document into the bulk lane.

Whether fetching and embedding are one task or two is your choice. Two tasks mean a failed embedding doesn't fetch the document all over again. One task means fewer moving parts. Either is fine, as long as it's written down. And every timeout and retry number is a guess until you measure, so mark it as one.

[ pause ]

Try the numbers. Say the embedding service allows twenty-four documents a second, and one task in progress does about two a second. Then about twelve tasks in progress is the most that helps. Anything above that just collects "too many requests" answers.

In lab eleven, start sixteen workers and press the burst button. They could do thirty-two a second. The service lets through twenty-four. Four workers' worth of cost, for nothing.

For your design document, list your tasks in a table, and write down how many tasks in progress you allow, and which outside limit that protects.

Next: what happens when work keeps arriving faster than workers can finish it? That's back pressure.

</details>
