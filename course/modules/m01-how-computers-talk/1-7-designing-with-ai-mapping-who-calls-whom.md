# 1.7 · Designing with AI: mapping who calls whom

**Capsule.** How to use an AI assistant to build and check a map of the calls in a system: which part calls which, over what, with what timeout and what happens on failure. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

A call map is only as good as the facts behind it, and an assistant does not have them. Give it:

- **The parts you know**, with where each runs (our machines, a cloud region, an outside company).
- **The calls you know**, as "A calls B to do X". Mark unknowns as unknown.
- **The documentation of outside services**, pasted or summarised: their API style, limits and error codes. Do not let the assistant guess these from memory; products change.
- **The questions from this module** you want answered for every call: protocol and style, synchronous or asynchronous, timeout, what happens on 4xx, 429 and 5xx, and whether the call is on the question path (a person is waiting) or the document path (nobody is).
- **The format you want back:** the [call map](../../kit/call-map.md) table from the kit, with an "assumption" column.

## A worked conversation

A shortened example. The prompt:

> Here are the parts of our pipeline and the calls we know (list below). For every call, fill one row of the
> attached call map table: caller, callee, what is sent, style (REST/RPC/gRPC/queue), sync or async, path
> (question or document), timeout, on 429, on 5xx. Use only the facts I give and the attached model-provider
> documentation. Where you must assume, put the assumption in the last column. Then list calls that seem
> missing for the two paths to work end to end.

An excerpt of the kind of reply to expect, with notes:

> | Caller | Callee | Sends | Style | Sync | Path | Timeout | On 429 | On 5xx | Assumption |
> |---|---|---|---|---|---|---|---|---|---|
> | Retrieval | Model provider | question + chunks | REST | sync | question | 30 s | retry 3× with backoff | retry 3× | timeout not given |
> | Collector | Wiki export | since-last-run | REST | sync | document | 60 s | wait and resume | retry later | wiki limits unknown |
>
> **Possibly missing:** Retrieval → permission service (identity is mentioned but nothing checks it);
> Collector → processed record (nothing records progress).

What to notice:

- **"Retry 3× with backoff" on the question path** sounds sensible, but three retries of a 30-second call means a person may wait two minutes. The assistant filled the row correctly in isolation and missed the budget across the whole path. You caught it because Lesson 1.4 asked for a total budget.
- **"Possibly missing"** is the most useful part again: the permission check and the progress record are real gaps.
- **The timeouts are invented**, and the assistant said so. Good. They are proposals until the team agrees on them.

## How to check what comes back

1. **Every row traces to a fact you gave or a stated assumption.** Any product limit or error code not in the documentation you pasted is suspect.
2. **Add up the question path.** Sum the timeouts and retries along it; compare with the answer-time requirement from your design document.
3. **Retries match the error family.** No retries on 4xx (except 429); retries on 5xx and 429 with increasing delays and a limit.
4. **Names, not addresses.** Every callee is a name someone owns (Lesson 1.6).
5. **Both paths are complete.** Walk a document from source to index and a question from person to answer using only the rows in the table.

## Toolkit card

Module 1 adds the **[call map](../../kit/call-map.md)** to the design kit: one row per call between parts, with style, timing and failure behaviour. It becomes section 5 of the design document's appendix, and Modules 7, 8 and 12 add columns to it.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (give the model the documents it needs, ask it to separate facts from assumptions).

All text in this capsule is original. The example conversation is illustrative, written for this course.

</details>

<details>

<summary>Video script</summary>

This module was about how the parts of a system talk. Who calls whom, in what style, and what happens when a call fails. Let's use an AI assistant to put all of that on one page for our pipeline. We call it the call map.

First, what to give the assistant. A call map is only as good as the facts behind it, and the assistant doesn't have them. It doesn't know our pipeline. So give it the parts you know, and where each one runs: our machines, a cloud region, or an outside company. Give it the calls you know, written simply: this part calls that part to do this. Mark what you don't know as unknown.

Then the important one: paste the documentation of the outside services. Their API style, their limits, their error codes. Don't let the assistant fill those in from memory. Products change, and it will sound just as sure when it's wrong.

Finally, tell it exactly what you want back. One row per call, with the style, whether the caller waits, which path it's on, the timeout, and what happens on "too many requests" and on server errors. The path matters: on the question path, a person is waiting. On the document path, nobody is. And ask for one more column: assumptions.

[ pause ]

Here's what a typical answer looks like. A neat table. The retrieval step calls the model provider, sends the question and the chunks, waits, thirty-second timeout, retry three times. Looks sensible. Another row: the collector asks the wiki for everything changed since the last run, and if the wiki says "too many requests", it waits and resumes. Also sensible. And in the last column, it admits the timeouts weren't given, and the wiki's limits are unknown. Good. Those timeouts are proposals until the team agrees on them.

But do the sum on that first row. Three retries of a thirty-second call. A person could be waiting two minutes for an answer. Each row is fine on its own. The path as a whole is not. The assistant didn't catch that. You did, because you set a total budget for the question path in Lesson 1.4.

The best part of the answer is usually the list of calls that seem to be missing. In this example: the person's identity is mentioned, but nothing checks their permissions. And nothing records which documents have been processed. Two real gaps, found in seconds.

[ pause ]

So here's the checklist. Every row should trace back to a fact you gave, or to an assumption it named. Any product limit or error code that isn't in the documentation you pasted is suspect. Add up the timeouts and retries along the question path, and compare them with the answer time you promised in your design document. Check that retries match the error family: never retry "not allowed", and retry the server errors and "too many requests" with growing delays and a limit. Make sure every callee is called by name, a name that someone owns. And walk both paths through the table, start to finish, a document from source to index, and a question from a person to an answer, using only the rows you have.

The call map is the piece of the design kit this module adds. One row per call, with its style, its timing and how it fails. It goes into the appendix of your design document, and later modules, seven, eight and twelve, add columns to it.

Next: the second lab, where you follow one request through our pipeline. And after that, Module 2: performance. How fast is fast enough, and how to estimate it before anything is built.

</details>
