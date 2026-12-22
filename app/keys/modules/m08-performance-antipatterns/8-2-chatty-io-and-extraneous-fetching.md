# Key points · 8.2 Chatty I/O and extraneous fetching

## What this lesson covers
at: chatty I/O (many small calls where one would do)
**Chatty I/O** (many small calls where one would do) and **extraneous fetching** (more data than you use): symptoms, causes, how to spot and fix them, and the balance between them.

## Twenty trips, or the whole stall
at: You are cooking from a recipe with twenty ingredients.
Twenty trips to the shop, one per ingredient: each trip is quick, the walking makes the evening long. The opposite mistake: buying the whole fruit stall for one lemon.

## Every call has a fixed cost
at: means any reading or writing outside the program's own memory
**I/O** is any reading or writing outside the program's memory. Each call pays a **fixed cost** first: the round trip, the set-up, the waiting. Inside one data centre, about half a millisecond.

## Chatty I/O: the symptoms
at: is the twenty trips to the shop
Many small calls in a row where one would do. Each call is fast but the step is slow; the call count grows with the result size: **twenty chunks, twenty calls**.

## Why calls add up
at: code is often written one item at a time
Code is written one item at a time, and tools hide each call. Fixed costs add up: at 5 milliseconds each, twenty calls cost **100 milliseconds** before anything useful happens.

## Batch, store together, run at once
at: ask for all the items in one call
**Batch**: ask for all twenty in one call. **Store together** what is used together. Calls that must stay separate and are independent: send them **at the same time**.

![Chatty and batched requests to the metadata store](../../.gitbook/assets/diagrams/m08-chatty-vs-batched.png)

## Extraneous fetching
at: is the fruit stall: retrieving more data than the task uses
**Extraneous fetching** retrieves more than the task uses. Signs: large responses for small results, heavy network traffic, memory spikes, whole tables read.

## It grows silently
at: get everything, then pick in the code
"Get everything, then pick" is quick to write. Without a limit, ten results today become ten thousand next year. Every unneeded byte is read, sent, held and **thrown away**.

## Ask for what you use
at: Request only the fields you need.
Request only the fields you need. **Filter and count** where the data lives. Set limits and fetch in pages. Fetch as many results as the next step uses, plus a margin.

## The balance
at: The two fixes can pull against each other
Batching too much becomes extraneous fetching. Filtering in the database is right; heavy processing there is not. Aim for **few calls, each asking for exactly** what the next step needs.

## Why it matters
at: They are among the most common causes of a slow step.
- Among the **most common causes** of a slow step.
- They grow silently and pass every test.
- They load the shared store.
- Ask of every arrow: how many calls cross it, and how much data comes back?

## Sixty calls before the model
at: Chatty I/O after retrieval.
Twenty chunk texts, twenty permission checks, twenty titles, one at a time: **sixty calls** before the model gets a word. Fix: one batch call, one permission check for the set, titles stored with the chunk.

## Batch the embedding calls
at: Sending chunks to the embedding service one per call.
Sending chunks to the embedding service one per call is chatty. Most services accept a **batch**, which cuts calls sharply and helps you stay within request limits.

## Fetching too much in retrieval
at: Asking the index for the top 200 chunks
Fetching the top **200 chunks** when the answer uses 8. Choose the number on purpose. Don't fetch stored embeddings when only text is needed, or a whole 80-page document for a two-sentence passage.
