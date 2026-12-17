# Key points · 10.4 Choreography and scheduler agent supervisor

## What this lesson covers
at: two ways to run a workflow: choreography
Two ways to run a workflow: **choreography** (each part reacts to events, nobody in charge) and **scheduler agent supervisor** (a scheduler runs steps, agents call services, a supervisor recovers stuck runs), undoing half-done work, and mixing both.

## Folk dance or wedding dinner
at: At a folk dance, nobody gives orders
At a folk dance, each dancer reacts to cues and the dance emerges. At a wedding dinner, a coordinator with a clipboard runs each step, chases the late soup, and **decides when something goes wrong**.

## Who decides what happens next?
at: is a job of several steps done by several parts
A **workflow** is several steps done by several parts. Who decides what comes next, and who notices **when it gets stuck**? A central controller can become a bottleneck and single point of failure.

## A chain of reactions
at: No one is in charge. Each part subscribes
In **choreography**, each part subscribes to events, does its work and publishes what it did: "document fetched", then "document cleaned". The workflow is **the chain of reactions**.

## When choreography fits
at: Few steps, a simple line with little branching
Use it for **few steps**, little branching, steps owned by different teams, and new reactions added often. Side reactions like audit and notifications fit naturally.

## When choreography hurts
at: With many steps or branches, the chain becomes hard to follow
Many steps make the chain hard to follow. Nobody knows **where a run is**, and nobody owns undoing. Costs: hard end-to-end tests, runs that **silently stop**, and loops.

## Spot choreography
at: Services connected only through a topic or event bus
Services joined only through a topic, arrows with **past-tense events**, and **no box** called "workflow", "orchestrator" or "scheduler". To trace a run, you follow events box to box.

## Finish or undo, and see it
at: A workflow touches several remote services
A workflow across unreliable remote services must **finish or be cleanly undone**, and someone must see where each run stands and recover stuck runs.

## Scheduler, agents, supervisor
at: runs the workflow: it knows the steps and their order
- **Scheduler:** runs the steps and records each in a **state store**, one row per run.
- **Agents:** call each service, with timeouts and short retries.
- **Supervisor:** every few minutes finds overdue or failing steps: retry, undo, or hand to a person.

## Recovery is a separate job
at: This is a form of **orchestration**
In **orchestration** one part directs the others. State is written down, so if the scheduler crashes, the supervisor moves the run on. Undoing finished steps is **compensation**; it is rarely perfect, so designs often avoid needing it.

## When orchestration fits
at: Workflows that must finish reliably across unreliable services
Use it when workflows must **finish reliably** across unreliable services, for long runs, and when you need "**where is this run?**" without reading logs.

## Its costs
at: For a short, simple chain, it is a lot of machinery.
Scheduler and state store must be reliable. Every step must be **safe to repeat**, since the supervisor may retry a success. Compensation needs writing and testing. Many teams use a ready-made **workflow engine**.

## Spot a scheduler
at: A box called "scheduler", "orchestrator" or "workflow"
A "scheduler" box with a **state store** beside it, arrows to step boxes, and a separate "supervisor" or "watchdog" reading the store. Look for "deadline", "retry" and "compensate".

## Side by side, then mix
at: Where is a run right now?
Choreography: each part decides; a stuck chain **silently stops**; no central part. Scheduler: one row shows the run; the supervisor finds stuck steps. Common mix: **orchestrate the core**, choreograph side reactions.

## Why it matters
at: Stuck work is the normal failure.
- **Stuck work is normal.** Who notices?
- **"Where is my edit?"** is a requirement.
- **Half-done is worse than none:** mixed versions.
- **It shapes teams:** freedom to add, or one owner of the whole picture.

## Ingestion by choreography
at: Each filter from Lesson 10.3 listens
Fetched, cleaned, chunked, embedded, indexed: quick and easy to extend. But which step has my edit? When is a **50,000-document rebuild** done? Who restores old chunks if Embed fails?

## One row per document
at: The scheduler creates one run per changed document
Each run is recorded: document 42, version 7, step "embed", attempt 2, deadline 10:30. The supervisor retries runs stuck **30 minutes**; after five failures a person is told. "Where is my edit?" becomes **one lookup**.

## Switch only when complete
at: Rather than writing an undo for every step
Write the new chunks **alongside the old**, switch searches when all are written, then delete the old. A failed run leaves the old version visible. The supervisor only retries or **cleans up**.

## The mix in our pipeline
at: Orchestrate the core per-document workflow.
Orchestrate the per-document workflow. Its **"document indexed"** event drives cache invalidation, audit and notifications by choreography, each failing **without blocking ingestion**.

## Questions for the team
at: where would someone look today?
If someone asks why their edit is missing, **where would we look**? What happens to a document whose ingestion stops halfway? Who would notice **a run stuck for a day**?
