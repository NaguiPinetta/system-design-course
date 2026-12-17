# Lesson 7.4 · Background jobs: event-driven, schedule-driven, returning results

**Covers:** what makes work a background job, the two ways jobs start (an event or a schedule), the three ways a result gets back (checking a status, being called back, reading a status record), long jobs with progress and checkpoints, and scheduled runs that overlap. **Does not cover:** how the queue under a job works (Lessons 7.1 and 7.2), making a job safe to run twice (Lesson 7.5), or retries and failed jobs (Lesson 7.6).

## 1 · The idea

Drop a coat at a dry cleaner's. You do not wait at the counter while it is cleaned. You get a ticket, and later you either call to ask "is it ready?", or they text you when it is, or you look it up on their website. The cleaning is a **background job**: work that runs without anyone waiting on it, started by something, finishing later, with some way for its result to get back.

In a system, background jobs do the work that is too slow, too big or too unimportant for someone to wait on: re-embedding documents, rebuilding an index, cleaning up old data, sending a weekly report. The Azure Architecture Center's guidance on background jobs sorts them by two questions: **what starts them**, and **how their results get back**. They are the two questions of this lesson.

**What starts a job: an event or a schedule.**

- **Event-driven** jobs start because something happened: a document was saved in the wiki, a file landed in a folder, a person pressed "re-index this source". The event becomes a message in a queue (Lesson 7.1) and a worker picks it up. Work starts soon after the change, so results are fresh. The catch is that you depend on events arriving. If a source fails to send one, or sends it while your system is down and never re-sends it, that change is silently missed.
- **Schedule-driven** jobs start at a set time or interval: every night at 2:00, every 15 minutes, the first Monday of the month. A scheduler (often called a **cron** job, after an old Unix tool) starts them. They work even when a source cannot send events, and they catch whatever events missed. The catch is freshness: a change made at 2:05 waits until the next night. And a scheduled job that finds a lot of work creates a burst (Lesson 7.3).

Many pipelines use both: events for speed, plus a scheduled **reconciliation** scan, say nightly, that compares what the source has with what the index has and queues anything missing or out of date. Events make it fast; the scan makes it complete.

**How a result gets back: three ways.**

1. **Polling.** The caller asks "is it done yet?" from time to time. Lesson 1.3 showed the pattern: a request to start the work gets **202 Accepted** with an address to check, such as `/jobs/8812`. Asking that address returns "queued", "running, 40% done", "finished" or "failed". Polling is simple and works through any network, but it wastes calls when jobs are slow, and answers arrive late if the caller checks rarely.
2. **Callbacks (webhooks).** The caller gives an address when it starts the job: "when you are done, send the result to this address". When the job ends, the system calls that address. A **webhook** is this idea between systems over HTTP. No wasted calls and no delay, but the caller must be reachable, must check that the call is genuine, and must cope with the call arriving twice or not at all. A careful design keeps polling as a fallback.
3. **Status records.** The job writes its state into a shared store as it goes: started, how far it got, finished or failed, and when. Anyone allowed can read it: a dashboard, a person, another job. In our pipeline that store is the metadata store. This is less a third channel than the base the other two read from: the polling address reads the status record, and the callback is sent when the record says "finished".

**Long jobs need progress and checkpoints.** A job that runs for an hour should report how far it is (so people know it is alive) and save **checkpoints** (so that after a crash it can carry on from the last one instead of starting again). Splitting a long job into many short tasks, as Lesson 7.2 suggested, gives both for free: the count of finished tasks is the progress, and each finished task is a checkpoint.

**Scheduled runs can overlap.** If the nightly scan normally takes 40 minutes but one night takes 26 hours, the next night's run starts while the last is still going. Two scans now queue the same changes twice and compete for the same limits. The usual guards: skip a run if the last one is still going (a **lock**, a flag that says "a scan is running"), or make the work safe to do twice anyway (Lesson 7.5). Better still, do both.

## 2 · Why it matters

- **The trigger decides freshness and completeness.** Events give minutes; schedules give hours. Events can be missed; schedules cannot, but they are late. Choosing on purpose, often both, is how a pipeline is both fresh and complete.
- **People need to know.** "I clicked re-index an hour ago, did it work?" is a real question. Without a status record and a way to read it, the only answer is to look at logs.
- **Callbacks are another system's input.** A webhook arriving at your system is an outside call: it needs checking, and it may come twice. Lesson 7.5's tools apply.
- **Overlaps cause the strangest bugs.** Double work, doubled costs and results that change depending on which run finished last. Writing down "what happens if this job is still running when the next one starts" prevents most of them.

## 3 · In our pipeline

| Job | Trigger | How results get back |
|---|---|---|
| Embed a changed document | Event: a source notification, or the scan finding a change | Status record per document (last processed, version, hash) |
| Reconcile a source with the index | Schedule: nightly, as an example | Status record per run (started, documents checked, queued, finished) |
| Re-index a whole source on request | Event: a person or tool calls the indexing API | 202 Accepted with a job address to poll; optionally a callback when done |
| Remove documents deleted at the source | Event, plus the nightly scan to catch missed deletes | Status record per document |
| Clean up old processed records and logs | Schedule: weekly, as an example | Status record per run; alert if it fails |

Sources differ. A wiki that sends a notification on every save supports event-driven work; a file share with no notifications needs a scan. The metadata store holds the status records and is where "when was this document last indexed?" is answered, for a person or for the answer page that shows how fresh a source is.

Questions to bring to the team:

- For each source, does it send notifications on changes, or must we scan it?
- If a person asks "is my re-index done?", where would they look today?
- What happens if last night's scan is still running when tonight's starts?

## 4 · Try it

A paper exercise, about 10 minutes.

1. List three to five pieces of work on our document path, or in your own pipeline.
2. For each, decide: event, schedule or both? Write one sentence on why.
3. For each, pick how the result gets back (polling, callback, status record) and who needs it (a person, a dashboard, another job).
4. Pick the one scheduled job most likely to run long. Write what should happen if it is still running when the next run is due.

**What you should see:** most single-document work ends up event-driven, with a scheduled scan as a safety net for the events that never arrived. Status records appear in nearly every row, because they are what both polling and dashboards read. At least one job, usually the full scan or rebuild, needs a rule for overlaps: skip the next run if one is still going, and make the work safe to repeat in case the skip fails.

## 5 · Check yourself

1. What is the difference between an event-driven and a schedule-driven job? **An event-driven job starts because something happened; a schedule-driven job starts at a set time or interval.**
2. Why do many pipelines use both? **Events give fresh results but can be missed; a scheduled scan is late but catches whatever the events missed.**
3. What does a caller get back when it starts a slow job over HTTP, and what does it do next? **202 Accepted with an address for the job, which it checks from time to time (polling), unless it gave a callback address.**
4. What must a system receiving a webhook be ready for? **Checking that the call is genuine, and the same call arriving twice or not at all.**
5. How can a scheduled job end up running twice at once, and what are two guards? **A run takes longer than the interval; skip a run while one is still going (a lock), and make the work safe to repeat.**

## 6 · Design note

In section 5 of your design document, add a table of background jobs like the one in section 3: trigger, how results get back, and who reads them. For each scheduled job, add one line: how long it normally takes, and what happens if it is still running when the next run is due.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Background Jobs" node, with its "Event-Driven", "Schedule-Driven" and "Returning Results" children.
- Donne Martin, *The System Design Primer*: "Asynchronism".
- Microsoft Azure Architecture Center: "Background jobs" guidance (triggers, returning results, coordination), "Asynchronous Request-Reply" pattern and "Scheduler Agent Supervisor" pattern.

All text and examples in this lesson are original. Times and intervals are examples.

</details>

<details>

<summary>Video script</summary>

You drop a coat at the dry cleaner's. You don't stand at the counter while they clean it. You get a ticket. And later, you either call and ask "is it ready?", or they text you when it is, or you look it up on their website.

That cleaning is a background job. Work that runs without anyone waiting on it. Something starts it, it finishes later, and there's some way for the result to get back to you.

So there are two questions for every background job. What starts it? And how does its result get back?

[ pause ]

What starts a job. There are two answers: an event, or a schedule.

Event-driven jobs start because something happened. A document was saved. A file landed in a folder. Somebody pressed "re-index". The event becomes a message in a queue, and a worker picks it up. Work starts right after the change, so results are fresh.

The catch? You depend on the event arriving. If a source fails to send one, or sends it while your system is down and never sends it again, that change is silently missed.

Schedule-driven jobs start at a set time. Every night at two. Every fifteen minutes. A scheduler starts them, often called a cron job. They work even for sources that can't send events. And they catch whatever the events missed.

Their catch is freshness. A change made at five past two waits until the next night. And a scheduled run that finds lots of work creates a burst.

So many pipelines use both. Events for speed. Plus a nightly scan that compares the source with the index, and queues anything missing. Events make it fast. The scan makes it complete.

[ pause ]

Now, how does the result get back? Three ways.

One: polling. The caller asks, every so often, "is it done yet?" Remember status two oh two, accepted, from lesson one point three? You start the job, you get two oh two and an address to check. Ask that address, and it says queued, or running, forty percent done, or finished, or failed. Simple, works everywhere. But it wastes calls on slow jobs, and the answer comes late if you don't check often.

Two: callbacks. When you start the job, you leave an address. "Call me here when you're done." Between systems, that's called a webhook. No wasted calls, no delay. But now the caller has to be reachable, has to check the call is genuine, and has to cope with it arriving twice, or never. A careful design keeps polling as a backup.

Three: status records. The job writes its state into a shared store as it runs. Started. How far it got. Finished or failed, and when. Anyone allowed can read it. A dashboard, a person, another job. In fact, the other two usually read from it. The polling address reads the status record. The callback goes out when the record says finished.

[ pause ]

Two more things to watch.

Long jobs need progress and checkpoints. A job that runs for an hour should say how far it's got, so people know it's alive. And it should save checkpoints, so after a crash it carries on instead of starting over. Splitting it into lots of small tasks gives you both for free.

And scheduled runs can overlap. Say the nightly scan usually takes forty minutes. One night it takes twenty-six hours. Now the next run starts while the last one is still going. Two scans queue the same changes twice, and fight over the same limits. The usual guards: skip a run if the last one is still going. And make the work safe to do twice anyway. Ideally both.

[ pause ]

In our pipeline, embedding a changed document is event-driven, with the nightly scan as a safety net. Re-indexing a whole source on request returns two oh two and a job address to poll. Cleaning up old records runs weekly on a schedule. And nearly every job writes a status record into the metadata store. That's where "when was this document last indexed?" gets answered.

And sources differ. A wiki that sends a notification on every save supports event-driven work. A file share with no notifications has to be scanned.

For your design document, make a table of background jobs. What starts each one, how its result gets back, and who reads it. And for every scheduled job, write what happens if it's still running when the next run is due.

That word, "twice", keeps coming up. Messages redelivered. Webhooks arriving twice. Scans overlapping. Next lesson, we deal with it head on: idempotent operations.

</details>
