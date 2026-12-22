# Key points · 12.5 Compensating transaction and saga

## What this lesson covers
at: work that spans several services with no shared transaction
Work across several services with no shared transaction: the **compensating transaction**, the **saga**, orchestrated and choreographed sagas, and the **point of no return**.

## Booking a trip yourself
at: Think of booking a weekend trip yourself
Train, hotel and concert are three separate bookings. If the concert sells out, you **cancel the others yourself**. That is not going back in time; it is a **new action** that cancels an earlier one.

## No transaction across services
at: Inside one database, a **transaction** groups several changes
A **transaction** makes changes all-or-nothing inside one database. Work across several stores has none. If step four fails, steps one to three stay, and the system is **half-changed**.

## A compensation for each step
at: The solution, part one: the compensating transaction.
Each step gets a **compensation** that undoes its effect: "add rule" by "remove rule". A sent email can only get a "please ignore". It restores a **sensible state**, not the exact old one.

## What a saga is
at: is a planned sequence of steps, each a small change committed in one service
A **saga** is a planned sequence of small steps, each committed in one service, with a plan for when any step fails. The idea comes from a **1987** paper by Garcia-Molina and Salem.

## Three kinds of step
at: come first. They can be undone
- **Compensable** steps first; undone in reverse order.
- **The pivot**: the point of no return, as **late** as possible.
- **Retryable** steps after it; retried until done, so **safe to repeat**.

## Orchestrated or choreographed
at: one coordinator runs the steps, records each one in a state store
An **orchestrated** saga has a coordinator and a state store: ask it "where is this run?" A **choreographed** one reacts to events, but stuck runs are hard to see. For many steps or deletion, prefer an **orchestrator**.

## When to use a saga
at: Work that changes several services, where leaving it half-done would be wrong
Use it when work changes several services and leaving it **half-done would be wrong** or unsafe. The steps must be ordered so the risky, hard-to-undo part comes late.

## When not to, and the costs
at: When one store holds all the data, use its transaction
One store? Use its transaction. Harmless half-state? Retry. Can you **avoid undo** by writing the new version beside the old? Do. Costs: compensations to test, a state store, repeatable steps.

## Spot a saga
at: A row of steps across several services
Look for steps with dashed arrows to **"compensate"**, a coordinator with a state store, or "…failed" events. Find the step marked **"point of no return"**.

![A source-removal saga: two compensable steps, a pivot that deletes chunks, and retryable steps after it](../../.gitbook/assets/diagrams/m12-saga.png)

## Reading the diagram
at: Steps 1 and 2 can be undone, in reverse order, during the grace period.
Steps 1 and 2 can be undone, in reverse order, during the **grace period**. Step 3 is the **point of no return**; after it, steps only move forward and are retried.

## Why it matters
at: Half-done work is a quiet failure.
- **Half-done work is quiet**: nothing crashes, text leaks.
- Access and deletion **cannot be "mostly done"**.
- **Order decides** what a stalled run shows: hide first.
- It forces the **undo question** early.

## Removing a source
at: The owner of the "old ops wiki" asks for it to be removed
Removing the "old ops wiki" touches **five places**: metadata, access rules, vector index, keyword index and caches. A small **removal coordinator** with its own state store runs the saga.

## The six steps
at: mark it "removing", and make retrieval skip it
1–2. **Hide** the source, **remove** its access rules: both undoable.
3. Delete vector chunks: **the pivot**, after a seven-day grace period and checks.
4–6. Keyword index, caches, audit entry: **retry until done**.

## Undo, retry, and what order buys
at: If the owner says "wrong wiki!" on day three
"Wrong wiki" on day three: compensate in reverse, **clean undo**. Index down on day eight: wait and retry, never restore chunks. Steps 1 and 2 hide content **within minutes**, so a stalled run leaks nothing.
