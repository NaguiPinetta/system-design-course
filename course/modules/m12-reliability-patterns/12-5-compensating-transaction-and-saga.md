# Lesson 12.5 · Compensating transaction and saga

**Covers:** work that spans several services with no shared transaction; the compensating transaction (a step that undoes the effect of an earlier one); the saga (a planned sequence of local steps, each with its compensation or its retry rule); orchestrated and choreographed sagas; the point of no return; when to use each, when not to, and how to spot them on a diagram. **Does not cover:** choreography and scheduler agent supervisor as general ways to run a workflow (Lesson [10.4](../m10-messaging-and-data-patterns/10-4-choreography-and-scheduler-agent-supervisor.md)), making a single step safe to repeat (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)), or retry rules themselves (Lesson [12.1](12-1-retry.md)).

## 1 · The idea

Think of booking a weekend trip yourself: a train ticket, a hotel and a concert. Three different companies, three separate bookings. There is no button that books all three or none. If the concert sells out after you have paid for the train and the hotel, nobody undoes the first two for you. You cancel them yourself, one by one, and maybe pay a cancellation fee. That cancellation is not "going back in time". It is a new action that cancels the effect of an earlier one.

**The problem.** Inside one database, a **transaction** groups several changes so that either all of them happen or none do; if anything fails halfway, the database rolls everything back. But a lot of real work spans several services, each with its own store: the metadata store, the access control service, the vector index, the keyword index, a cache. No transaction covers all of them. If step four fails, steps one to three have already happened, and the system is left half-changed: a document that is gone from one index but still in the other, or access rules that no longer match the content.

**The solution, part one: the compensating transaction.** For each step that changes something, write down its **compensation**: an action that undoes its effect as far as possible. "Add rule" is compensated by "remove rule". "Hide source" by "unhide source". "Send email" cannot be unsent; its compensation is a second email saying "please ignore". Compensation is rarely a perfect undo: other work may have happened in between, so it restores a sensible state, not the exact old one.

**The solution, part two: the saga.** A **saga** is a planned sequence of steps, each a small change committed in one service, where the plan says what happens if any step fails. The idea comes from a 1987 database paper by Hector Garcia-Molina and Kenneth Salem. Steps come in three kinds:

- **Compensable steps** come first. They can be undone, and each has its compensation written down. If a later step fails, the saga runs the compensations in reverse order.
- **The pivot**, the point of no return. Once it succeeds, the saga will finish. Put it as late as you can, and put checks before it.
- **Retryable steps** come after the pivot. They are never undone; they are retried until they succeed. So they must be safe to repeat (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)).

**Orchestrated or choreographed.** Lesson [10.4](../m10-messaging-and-data-patterns/10-4-choreography-and-scheduler-agent-supervisor.md) showed two ways to run multi-step work, and a saga can use either. In an **orchestrated saga**, one coordinator runs the steps, records each one in a state store, and decides when to compensate. You can always ask it "where is this run?". In a **choreographed saga**, each service does its step when it hears the previous step's event, and listens for "failed" events to run its own compensation. Fewer central parts, but a stuck run is hard to see. For more than three or four steps, or anything involving access and deletion, an orchestrator is usually the safer choice.

**When to use it.** Work that changes several services, where leaving it half-done would be wrong or unsafe, and where the steps can be ordered so that the risky, hard-to-undo part comes late.

**When not to.** When one store holds all the data, use its transaction; it is simpler and exact. When a half-finished state is harmless and the next run fixes it, a retry is enough. When you can avoid undo altogether, do: Lesson 10.4's trick of writing the new version next to the old one and switching over at the end beats any compensation. The costs are real: a compensation to write and test for every compensable step, a state store to keep, steps that must be safe to repeat, and a period in which other parts may see the half-done state.

**How to recognise it on a diagram.** A row of steps across several services, each with a dashed arrow back to an "undo" or "compensate" box; a coordinator box with a state store (orchestrated); or events named "…failed" and "…compensated" (choreographed). Look for a step marked "point of no return".

![A source-removal saga: two compensable steps, a pivot that deletes chunks, and retryable steps after it](../../.gitbook/assets/diagrams/m12-saga.png)

*Steps 1 and 2 can be undone, in reverse order, during the grace period. Step 3 is the point of no return; after it, steps only move forward and are retried until done. Names and periods are examples.*

## 2 · Why it matters

- **Half-done work is a quiet failure.** Nothing crashes. A document is gone from the vector index but still turns up in keyword search, until someone sees text they should not.
- **Access and deletion cannot be "mostly done".** When a source must go (a contract ends, a team leaves, a mistake is found), every copy must go: chunks, cached answers, search results. The saga makes "every copy" a written list of steps.
- **Order is a design decision.** It decides what people see if the run stops halfway: hide first, and a stuck run is safe; delete first, and it leaks.
- **It forces the undo question early.** Asking for each step's compensation shows which steps cannot be undone and belong later.

## 3 · In our pipeline

**Removing a source.** The owner of the "old ops wiki" asks for it to be removed from the pipeline. That touches five places: the metadata store, the access rules, the vector index, the keyword index and the caches. An orchestrated saga, run by a small removal coordinator with its own state store, looks like this (all names and periods are examples):

1. **Hide the source** (metadata store): mark it "removing", and make retrieval skip it. *Compensation:* mark it "active" again.
2. **Remove its access rules** (access control): nobody can be granted its content any more. *Compensation:* restore the rules saved in the run's record.
3. **Delete its chunks from the vector index.** *The pivot.* Undoing it would mean re-embedding everything, so it waits for a grace period of, say, seven days after step 2, and for a final check: no legal hold, owner has not cancelled.
4. **Delete its entries from the keyword index.** Retry until done.
5. **Purge caches**: cached answers and search results that cite the source. Retry until done.
6. **Record the audit entry and mark the source "removed"** in the metadata store. Retry until done.

If the owner says "wrong wiki!" on day three, the coordinator runs the compensations in reverse (restore the rules, then unhide); nothing was deleted, so the undo is clean. If the vector index is down on day eight, the run waits and retries; it never puts back chunks it has deleted. Steps 4 to 6 must be safe to repeat: deleting chunks that are already gone is a success, not an error. And a supervisor (Lesson 10.4) looks for runs stuck past a deadline.

Note what the order buys: steps 1 and 2 make the content invisible within minutes, so even a run that stalls later leaks nothing.

Questions to bring to the team:

- Which operations today change more than one store? What happens if one of them fails halfway?
- For each step, what is the compensation, and has anyone tested it?
- Where is the point of no return, and what checks run before it?

## 4 · Try it

Take a different multi-step job: **adding a new source**. The steps are (examples): (a) register the source in the metadata store; (b) create a service account that can read the source; (c) add access rules; (d) run the first import; (e) announce "new source available" to everyone in the chat app.

For each step, write its compensation, or "none". Then put the steps in an order with a clear pivot. Ten minutes.

**What you should see:** (a) delete the registration; (b) delete the account; (c) remove the rules; (d) delete the imported chunks (possible, but slow if the import was large); (e) cannot be unsent, so its "compensation" is an apology. That makes (e) the obvious last step and the natural pivot: announce only after the import has succeeded. A good order is a, b, c, d, e, with a check that search works before (e). If you put the announcement early, any failure turns into a public correction.

## 5 · Check yourself

1. Why can't a database transaction cover removing a source? **The work spans several services, each with its own store; a transaction only covers changes inside one store.**
2. What is a compensating transaction? **A new action that undoes the effect of an earlier step as far as possible, such as removing a rule that was added. It is not a perfect rewind.**
3. What are the three kinds of step in a saga? **Compensable steps (can be undone), the pivot (the point of no return), and retryable steps after it (never undone, retried until done).**
4. When would you choose an orchestrated saga over a choreographed one? **When there are more than a few steps, or the work involves access or deletion, so someone must always know where each run stands and decide when to compensate.**
5. Why must the steps after the pivot be safe to repeat? **They are retried until they succeed, and a retry may follow a step that actually worked.**

## 6 · Design note

In section 6 of your design document (deep dives), list every operation that changes more than one store. For the most important one (usually removing a source or a document), write its saga: the steps in order, each with its compensation or "retry until done", the pivot and the checks before it, and who is told if a run is stuck.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Compensating Transaction pattern" and "Saga distributed transactions pattern".
- Hector Garcia-Molina and Kenneth Salem, "Sagas", Proceedings of the ACM SIGMOD Conference (1987): the original idea of a long-lived transaction split into steps with compensations.

All text and examples in this lesson are original. Names, steps and periods are examples.

</details>

<details>

<summary>Video script</summary>

Imagine you book a weekend away yourself. A train ticket. A hotel. A concert. Three companies, three separate bookings. There's no button that books all three, or none.

Now say the concert sells out after you've paid for the train and the hotel. Nobody undoes those for you. You cancel them yourself, one at a time. Maybe you pay a fee. And notice, cancelling isn't going back in time. It's a new action that cancels the effect of an old one.

That's this lesson.

[ pause ]

Inside one database, there's something called a transaction. It groups several changes, so either all of them happen, or none do. If something fails halfway, the database rolls it all back.

But lots of real work spans several services, each with its own store. The metadata store. The access rules. The vector index. The keyword index. A cache. No transaction covers all of them. So if step four fails, steps one to three have already happened. And you're left half-changed. A document gone from one index, but still in the other.

The first part of the answer is the compensating transaction. For every step that changes something, write down how to undo its effect. Add a rule, remove the rule. Hide a source, unhide it. Send an email? You can't unsend it. The best you can do is a second email saying please ignore. So compensation is rarely a perfect undo. It gets you back to a sensible state, not the exact old one.

[ pause ]

The second part is the saga. The idea comes from a database paper in nineteen eighty-seven. A saga is a planned sequence of small steps, each committed in one service, with a plan for what happens if any step fails.

Steps come in three kinds. First, compensable steps. They can be undone, and their undo is written down. If something later fails, the saga runs those undos in reverse order.

Then the pivot. The point of no return. Once it succeeds, the saga will finish. Put it as late as you can, with checks in front of it.

Then retryable steps. They're never undone. They're retried until they work. So they must be safe to repeat.

You can run a saga two ways, and you met both in lesson ten point four. Orchestrated, where one coordinator runs the steps, writes each one down, and decides when to undo. You can always ask it where a run is. Or choreographed, where each service reacts to the previous step's event. Fewer central parts, but nobody holds the whole picture. For more than a few steps, or anything about access and deletion, pick the orchestrator.

[ pause ]

Here's our pipeline. The owner of an old wiki asks for it to be removed. That touches five places.

Step one. Hide the source, so search skips it. The undo is unhide.

Step two. Remove its access rules. The undo is to restore the saved rules.

Step three. Delete its chunks from the vector index. That's the pivot. Putting them back would mean embedding everything again. So it waits for a grace period, say seven days, and a final check. No legal hold. The owner hasn't cancelled.

Then steps four, five and six. Delete from the keyword index. Purge the caches. Write the audit record and mark the source removed. Each one retried until done.

If the owner says "wrong wiki" on day three, the coordinator runs the undos backwards. Restore the rules, then unhide. Nothing was deleted, so the undo is clean.

If the vector index is down on day eight, the run just waits and retries. It never puts deleted chunks back.

And look at what the order buys. Steps one and two make the content invisible within minutes. So even a run that gets stuck later leaks nothing.

[ pause ]

When should you not use a saga? When one store holds all the data. Use its transaction. When a half-done state is harmless and the next run fixes it. Just retry. And when you can avoid undo altogether, by writing the new version next to the old one and switching at the end, do that instead.

Because sagas cost something. An undo to write and test for every step. A state store. Steps that must be safe to repeat. And a window where others can see the half-done state.

On a diagram, look for a row of steps across services, dashed arrows back to undo boxes, and a step marked point of no return.

For your design document, list every operation that touches more than one store, and write the saga for the most important one.

Next, how a system knows its parts are healthy. And how to keep new content in quarantine until it's proven safe.

</details>
