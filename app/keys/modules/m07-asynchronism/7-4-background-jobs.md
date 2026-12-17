# Key points · 7.4 Background jobs

## What this lesson covers
at: what makes work a background job, the two ways
What makes work a **background job**, the two ways jobs start, the three ways a result gets back, long jobs with progress and checkpoints, and scheduled runs that overlap.

## The dry cleaner's ticket
at: Drop a coat at a dry cleaner's.
You get a ticket, not a wait at the counter. Later you call, get a text, or check the website. A **background job** runs with nobody waiting, finishes later, and its result gets back somehow.

## Two questions
at: what starts them**, and **how their results get back
Background jobs do work too slow, too big or too unimportant to wait on. Sort them by two questions: **what starts them**, and **how their results get back**.

## Event-driven: fresh but missable
at: jobs start because something happened
**Event-driven** jobs start when something happens, like a wiki save. Results are fresh. But you depend on events arriving: a lost event means a **silently missed** change.

## Schedule-driven: complete but late
at: jobs start at a set time or interval
**Schedule-driven** jobs start at set times, via a **cron** job. They catch what events missed. But a change at 2:05 waits until the next night, and a big run creates a burst.

## Use both
at: Many pipelines use both: events for speed
Events for speed, plus a nightly **reconciliation** scan that compares the source with the index and queues anything missing. Events make it fast; the scan makes it complete.

## Polling
at: The caller asks "is it done yet?" from time to time.
**Polling**: start the work, get **202 Accepted** and an address like `/jobs/8812`, then ask it "is it done yet?". Simple and works anywhere, but wastes calls and can be late.

## Callbacks
at: The caller gives an address when it starts the job
**Callbacks**: the system calls you when done; a **webhook** does this over HTTP. No waste, no delay, but you must be reachable, check the call is genuine, and cope with twice or never. Keep polling as a fallback.

## Status records underneath
at: The job writes its state into a shared store as it goes
The job writes its state to a shared store: started, progress, finished or failed. In our pipeline it's the **metadata store**. Polling reads this **status record**; the callback fires when it says "finished".

## Progress and checkpoints
at: A job that runs for an hour should report how far it is
A long job should report **progress** and save **checkpoints** to resume after a crash. Splitting it into many short tasks gives both for free.

## Overlapping scheduled runs
at: If the nightly scan normally takes 40 minutes
A 40-minute scan that once takes 26 hours overlaps the next run: changes queued twice, limits shared. Guard with a **lock** that skips the run, make the work safe to repeat, or better, both.

## Trigger, status, overlap
at: The trigger decides freshness and completeness.
- Events give minutes; schedules give hours.
- Without a **status record**, "did my re-index work?" means reading logs.
- An incoming webhook needs checking and may come twice.
- Write down what happens when a run overlaps the next.

## Our jobs and their triggers
at: Embed a changed document
Embedding a changed document and removing deletes are event jobs, caught up by the nightly scan. Reconcile and clean-up run on schedules. A requested re-index returns **202 Accepted** to poll. Most results land in **status records**.

## Sources differ
at: A wiki that sends a notification on every save
A wiki that notifies on every save supports events; a file share with no notifications needs a scan. The **metadata store** answers "when was this document last indexed?". Ask: what if last night's scan is still running?
