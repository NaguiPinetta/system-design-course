# Lesson 10.4 · Choreography and scheduler agent supervisor

**Covers:** two ways to run a workflow: choreography (each part reacts to events, nobody is in charge) and scheduler agent supervisor (a scheduler runs the steps, agents call the services, a supervisor recovers stuck runs), each with its problem, solution, uses, costs and diagram signs; undoing half-finished work; mixing the two. **Does not cover:** events and topics themselves (Lesson [10.2](10-2-publisher-subscriber-and-priority-queue.md)), retries with backoff and the dead-letter queue (Lesson [7.6](../m07-asynchronism/7-6-putting-it-together.md)), or circuit breakers and other reliability patterns (Module 12).

## 1 · The idea

At a folk dance, nobody gives orders. Each dancer knows the music and their cue: when the fiddle changes, partners swap; when the pair beside you turns, you turn. The dance emerges from everyone reacting. At a wedding dinner, a coordinator holds a clipboard: starters out, speeches, then the cake. She checks each step happened, chases the kitchen when the soup is late, and decides what to do when the band does not show up.

A **workflow** is a job of several steps done by several parts, such as fetch, clean, chunk, embed and index. Lesson 10.3 split the steps apart. This lesson asks who decides what happens next, and who notices when something gets stuck.

**Choreography**

- *The problem.* A central controller that calls every step becomes a bottleneck and a single point of failure, and it must change whenever any step changes.
- *The solution.* No one is in charge. Each part subscribes to the events it cares about, does its work and publishes an event saying what it did (Lesson 10.2). The fetcher publishes "document fetched"; the cleaner hears it, cleans and publishes "document cleaned"; and so on. The workflow is the chain of reactions.
- *When to use it.* Few steps, a simple line with little branching, steps owned by different teams, and new reactions added often. Side reactions, such as audit and notifications, are a natural fit.
- *When not to.* With many steps or branches, the chain becomes hard to follow: the design exists only in the sum of everyone's subscriptions. When you need to answer "where is this run right now?", nobody knows. When a step fails halfway and earlier steps must be undone, there is no natural place for that decision. The costs: harder end-to-end testing, runs that silently stop when an event goes missing, and loops (A reacts to B, which reacts to A).
- *How to recognise it on a diagram.* Services connected only through a topic or event bus, with arrows labelled by past-tense events and no box called "workflow", "orchestrator" or "scheduler". To trace a run, you follow events from box to box.

**Scheduler agent supervisor**

- *The problem.* A workflow touches several remote services, any of which can be slow or fail. It must either finish or be cleanly undone, and someone must be able to see where each run stands and recover runs that are stuck.
- *The solution.* Three roles, plus a record:
  - **The scheduler** runs the workflow: it knows the steps and their order, starts each one and writes the state of every step into a **state store** (a small database table with one row per run: current step, status, attempts, deadline).
  - **The agents**, one per remote service or step, do the actual calls: they wrap the service, apply timeouts and short retries, and report success or failure back to the scheduler.
  - **The supervisor** runs on its own, every few minutes. It reads the state store, looking for steps past their deadline or failed too often. For each it decides: retry, undo the steps already done, or hand it to a person.
- *What is new here.* This is a form of **orchestration**: one part directs the others. Its key idea is that recovery is a separate job. The scheduler can crash at any moment; because every step's state is written down, the supervisor finds the run and moves it on. Undoing finished steps when a later one fails is called **compensation**: each step needs a matching "undo" action, such as removing chunks already written. Undo is rarely perfect, so designs often avoid needing it, for example by keeping the old version live until the new one is complete.
- *When to use it.* Workflows that must finish reliably across unreliable services, long runs, and a need to answer "where is this run?" without reading logs.
- *When not to.* For a short, simple chain, it is a lot of machinery. The costs: the scheduler and state store are central, so they must be reliable themselves; every step must be safe to repeat, because the supervisor may retry something that actually succeeded (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)); and compensation logic must be written and tested for every step. Many teams use a ready-made workflow engine, which provides these roles instead of building them.
- *How to recognise it on a diagram.* A box called "scheduler", "orchestrator" or "workflow" with a state store beside it, arrows from it to several step boxes, and a separate "supervisor" or "watchdog" box that reads the state store. Look for words like "deadline", "retry" and "compensate".

**How they compare**

| Question | Choreography | Scheduler agent supervisor |
|---|---|---|
| Who decides the next step? | Each part, by reacting to events | The scheduler |
| Where is a run right now? | Must be pieced together from events | One row in the state store |
| Adding a step | Add a subscriber | Change the workflow definition |
| A step gets stuck | The chain silently stops | The supervisor finds it |
| Central part to keep running | None | Scheduler and state store |

Real designs mix them. A common split: orchestrate the core workflow, whose success matters and whose state people ask about, and use choreography for side reactions that can each fail on their own.

## 2 · Why it matters

- **Stuck work is the normal failure.** In five steps over remote services, something will hang. Who notices, and how soon?
- **"Where is my edit?" is a design requirement.** If people will ask it, something must know the answer.
- **Half-done work can be worse than none.** A document with half its new chunks written, next to half its old ones, gives answers mixing two versions.
- **The choice shapes teams.** Choreography lets teams add reactions without asking anyone; orchestration gives one team the whole picture and the responsibility.

## 3 · In our pipeline

**Ingestion by choreography.** Each filter from Lesson 10.3 listens for the previous step's event and publishes its own: fetched, cleaned, chunked, embedded, indexed. Quick to build, easy to extend. But three questions are hard to answer. Why is my edit not in search: which step has it? A rebuild of 50,000 documents: when is it finished? Embed fails after the old chunks were removed: who restores them?

**Ingestion with a scheduler and supervisor.** The scheduler creates one run per changed document and records it: document 42, version 7, step "embed", attempt 2, deadline 10:30. Agents wrap the source systems, the embedding service and the index. Every five minutes, say, the supervisor looks for runs past their deadline. A run stuck in "embed" for 30 minutes is retried; after five failed attempts it is marked failed and a person is told. "Where is my edit?" becomes one lookup. "Is the rebuild done?" becomes counting rows that are not finished. This record is the processed record from Lesson 7.6, grown into a full workflow state.

**Avoiding the half-done document.** Rather than writing an undo for every step, write the new version's chunks alongside the old ones and switch searches to the new version only when all are written; then delete the old chunks. If a run fails halfway, the old version is still the one people see. The supervisor's job shrinks to "retry, or clean up the unfinished new chunks".

**The mix.** Orchestrate the core per-document workflow. Let the "document indexed" event, published when a run finishes, drive the side reactions by choreography: cache invalidation, audit, notifications (Lesson 10.2). Each can fail on its own without blocking ingestion.

Questions to bring to the team:

- If a person asks why their edit is not in search, where would someone look today?
- What happens to a document whose ingestion stops halfway?
- Who would notice a run stuck for a day?

## 4 · Try it

Here are five requirements. For each, decide whether choreography, a scheduler with supervisor, or either would do, and say why. Ten minutes.

1. When a document is indexed, write an audit entry.
2. A person must be able to see which step their uploaded file is at.
3. A full rebuild must report when it is 100% done, and list documents that failed.
4. When a page's owner leaves the company, tell the team lead.
5. If embedding fails, the old version must stay searchable.

**What you should see:** (1) Choreography: a simple side reaction; if it fails, ingestion should not care. (2) Scheduler with a state store: each run's state must live in one place. (3) Scheduler and supervisor: counting finished and failed runs needs a record of all of them, and someone must find the stuck ones. (4) Choreography: a new subscriber to an existing event. (5) Either, but it is easier to guarantee with an orchestrator that switches versions only when all steps succeed; with choreography the rule is spread across several parts.

## 5 · Check yourself

1. What is choreography? **A workflow with no central controller: each part reacts to events and publishes its own, and the workflow is the chain of reactions.**
2. What is the main weakness of choreography? **No one knows the state of a whole run, so stuck or half-finished runs are hard to see, trace and undo.**
3. What does each role in scheduler agent supervisor do? **The scheduler runs the steps and records their state; agents call the remote services; the supervisor checks the state store for stuck or failed steps and retries, undoes or escalates them.**
4. What is compensation, and why is it hard? **Undoing steps already done when a later step fails; every step needs a matching undo, and undo is rarely perfect.**
5. Why must steps be safe to repeat under a supervisor? **Because the supervisor may retry a step that actually succeeded but did not report back in time.**

## 6 · Design note

In section 5 of your design document, write who controls the ingestion workflow: choreography, an orchestrator, or a mix (and which reactions use which). Then write where the state of one document's run is recorded, who notices a run stuck for longer than your freshness target, and what people see while a run is half done.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Choreography pattern", "Scheduler Agent Supervisor pattern" and "Compensating Transaction pattern".
- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns* (Addison-Wesley, 2003): "Process Manager" and "Event-Driven Consumer".
- Lesson 7.6 of this course, for the processed record and the dead-letter queue.

All text and examples in this lesson are original. Numbers and times are examples.

</details>

<details>

<summary>Video script</summary>

At a folk dance, nobody gives orders. Each dancer knows the music and their cue. When the fiddle changes, partners swap. When the couple beside you turns, you turn. The dance just emerges.

At a wedding dinner, it's different. A coordinator holds a clipboard. Starters, then speeches, then the cake. She checks that each thing happened. She chases the kitchen when the soup is late. And she decides what to do when the band doesn't turn up.

Two ways to run a workflow. Today, we name both.

[ pause ]

A workflow is a job of several steps done by several parts. Fetch, clean, chunk, embed, index. Last lesson we split those steps apart. Now the question is: who decides what happens next? And who notices when something gets stuck?

The first answer is choreography. The folk dance.

The problem it solves: a central controller that calls every step becomes a bottleneck. If it fails, everything stops. And it has to change whenever any step changes.

So in choreography, nobody's in charge. Each part listens for the events it cares about, does its work, and publishes its own event. The fetcher publishes "document fetched". The cleaner hears it, cleans, and publishes "document cleaned". And so on down the line.

It's quick to build. Adding a step is easy: just add a subscriber. Different teams can add their own reactions without asking anyone. And it's a great fit for side reactions, like writing an audit entry, or telling a team lead when a page's owner leaves.

But it has a weakness. Nobody holds the whole picture. Ask "where is this document right now?", and the answer has to be pieced together from events. If an event goes missing, the run just stops. Silently. And if a step fails halfway, there's no natural place to decide what to undo.

On a diagram, choreography looks like boxes connected only through an event bus. Past-tense event names. No box called "orchestrator".

[ pause ]

The second answer has a long name. Scheduler agent supervisor. The wedding coordinator, split into three jobs.

The scheduler runs the workflow. It knows the steps and their order. And it writes the state of every step into a state store. One row per run: which step, what status, how many attempts, what deadline.

The agents do the actual calls. One per remote service. They handle timeouts and short retries, and report back.

And the supervisor runs on its own, every few minutes. It reads the state store, looking for runs past their deadline, or failing too often. For each one, it decides. Retry. Undo what's done. Or hand it to a person.

The key idea is that recovery is a separate job. The scheduler can crash at any moment. Because every step is written down, the supervisor finds the run and moves it on.

Undoing finished steps has a name: compensation. Each step needs a matching undo. And undo is rarely perfect. So good designs try not to need it.

The costs? The scheduler and the state store are central, so they must be reliable. Every step must be safe to repeat, because the supervisor might retry something that actually worked. And it's a lot of machinery for a short, simple chain.

[ pause ]

In our pipeline, picture a person asking why their edit isn't in search yet. With choreography, which step has it? Nobody knows. With a scheduler, it's one lookup. Document forty-two, version seven, step embed, attempt two.

A full rebuild of fifty thousand documents? Count the rows that aren't finished. And the supervisor, checking every few minutes, finds the run that's been stuck in embed for half an hour. It retries it. After five failures, it marks it failed and tells a person. That record is the processed record from module seven, grown into a full picture of every run.

And the half-done document? Instead of writing an undo for every step, write the new chunks next to the old ones. Switch searches over only when all of them are in. If the run fails halfway, people still see the old version.

Most real designs mix the two. Orchestrate the core workflow, the part people ask about. Then publish "document indexed" when a run finishes, and let the side reactions, cache, audit, notifications, follow by choreography. Each can fail on its own.

For your design document, write who controls the ingestion workflow, where a run's state lives, and who notices a run that's stuck.

Next, in lesson ten point five: what to do when a message is too big to carry, and when a request is too slow to wait for. Claim check, and asynchronous request-reply.

</details>
