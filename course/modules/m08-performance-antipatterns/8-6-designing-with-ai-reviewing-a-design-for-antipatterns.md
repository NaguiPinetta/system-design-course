# 8.6 · Designing with AI: reviewing a design for antipatterns

**Capsule.** Short and practical: how to get an AI assistant to review a design for performance antipatterns, so that every finding points at a real part of the design with evidence, and nothing important is missed. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "what performance problems might our knowledge pipeline have?" and you will get a tidy list of every antipattern it knows, each with "you may want to consider". Nothing in it is wrong. Nothing in it is about your design either. A review is only useful if each finding says *where* and *why you think so*.

Give it what it needs to answer about your design and nothing else:

- **The design document**, or at least the diagram (as a list of parts and arrows), the call map, and the estimation sheet's busy-hour numbers.
- **The settings that antipatterns hide in**: retry rules and timeouts for each outside call, how many chunks retrieval fetches and uses, which stores hold what, which allowances are shared, whether calls are blocking, whether clients are created once.
- **The [antipattern checklist](../../kit/antipattern-checklist.md)**, as the list of questions to answer.
- **The format you want back**: one row per antipattern, each marked fine, at risk or not enough information; for every "at risk", the box or arrow and the line in the design that shows it; for every "fine", one line on why.
- **What it must not do**: report a risk without evidence from the design, or skip a row.

## A worked conversation

A shortened example. The prompt:

> Review this design against the antipattern checklist (attached). For each of the ten rows, answer fine, at
> risk, or not enough information. For "at risk", quote the part of the design that shows it. Do not report
> anything you cannot point to.
> Design (excerpt, examples): the chat app retries any failed request 3 times, at once. The question service
> calls the model provider and retries any error 3 times, at once. After search returns 20 chunk ids, the
> question service fetches each chunk's text from the metadata store. The weekly import and the question path
> share one embedding allowance of 3,000 requests a minute. Clients are created once at start-up.

An excerpt of the kind of reply to expect, with notes:

> **Chatty I/O: at risk.** "Fetches each chunk's text from the metadata store": 20 calls per question. Batch
> them into one call.
> **Busy database: at risk.** Databases often become bottlenecks in pipelines like this; consider moving logic
> out of the metadata store. *(Flaw 1)*
> **Noisy neighbor: at risk.** The weekly import and questions share one 3,000-a-minute allowance. Reserve a
> share for questions and cap the import.
> **Improper instantiation: fine.** Clients are created once at start-up.
> **Retry storm: fine.** The design retries failed calls, which improves reliability. *(Flaw 2)*
> **No caching: at risk.** Cache generated answers to reduce model calls. *(Flaw 3)*

What to notice:

- **The good rows quote the design.** Chatty I/O and noisy neighbor point at a specific line and give the number. That is what every "at risk" should look like.
- **Flaw 1: a generic finding with no evidence.** Nothing in the excerpt says the metadata store does any processing. "Databases often become bottlenecks" is a sentence about databases in general, not about this design. The honest answer is "not enough information: what does the metadata store compute?"
- **Flaw 2: it missed the worst problem.** Two layers each retrying three times, at once, on any error, is the retry storm of Lesson 8.5: up to nine calls per question to the model provider, all during a slowdown. The assistant saw the word "retries" and judged them good. This is the most dangerous miss in the reply, and it is easy to miss as a reader too, because the row says "fine".
- **Flaw 3: right idea, unsafe detail.** Caching answers can help, but an answer depends on what the person may see. A cache keyed only by the question can show one person an answer built from documents they cannot open (Module 6). A good finding names the key.

## How to check what comes back

A checklist built from this module. Run it on every AI review of a design:

1. **All ten rows are there**, each marked fine, at risk or not enough information. A missing row is an unanswered question, not a "fine".
2. **Every "at risk" points somewhere**: a box or an arrow, and a quoted setting or number. Remove findings that cannot.
3. **Every "fine" says why.** Read the "fine" rows hardest; that is where misses hide (Flaw 2).
4. **Check the model call yourself.** For the question path's call to the model provider: who retries, how many times, with what waits, on which errors; does the caller block; is the client created once? It is the slowest, most limited part, and the one most often waved through.
5. **Check the shared things yourself.** List every store and allowance used by both paths, and confirm the review says what protects questions.
6. **Check that fixes do not create other antipatterns.** Batching that fetches everything; caching that ignores permissions; moving all filtering out of the database.
7. **Ask for "not enough information" to become a question for the team**, and put it in section 10 of the design document.

**A useful trick:** ask the assistant to replay a bad minute: "The model provider fails half of all calls for two minutes at the busy hour. Walk through what each part of this design does, second by second." Retry storms, blocking workers and noisy neighbors that a checklist review waves through tend to show up when someone has to count the calls.

## Toolkit card

Module 8 adds one piece to the design kit:

- **[Antipattern checklist](../../kit/antipattern-checklist.md):** one row per antipattern, with the question to ask of a design, the warning signs, the usual fix and the lesson that explains it, plus how to record evidence and checks before a review. Paste it into an assistant's instructions and ask it to answer every row with evidence from your design; then check the result with the list above.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Performance antipatterns for cloud applications", the source of the ten antipatterns this checklist covers (credited on each lesson).
- roadmap.sh, System Design roadmap: "Performance Antipatterns" section.
- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to quote its evidence and to say when it does not know).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant what performance problems your knowledge pipeline might have, and you'll get a tidy list. Every antipattern it knows, each with "you may want to consider".

Nothing in it is wrong. But nothing in it is about your design either. A review is only useful if each finding says where, and why you think so.

[ pause ]

So start with what you give it. The design document, or at least the diagram, the call map, and the busy-hour numbers. Then the settings where antipatterns hide. Retry rules and timeouts for each outside call. How many chunks retrieval fetches, and how many it uses. Which stores hold what. Which allowances are shared. Whether calls block. Whether clients are created once.

Attach the antipattern checklist as the list of questions. Ask for one row per antipattern, each marked fine, at risk, or not enough information. For every risk, the part of the design that shows it. For every fine, one line on why. And one rule. Don't report anything you can't point to.

[ pause ]

Here's a reply to that kind of prompt, on a design excerpt.

Chatty I O, at risk. It quotes the line: the question service fetches each chunk's text from the metadata store. Twenty calls per question. Batch them. That's a good finding. It points somewhere, with a number.

Noisy neighbor, at risk. The weekly import and questions share one embedding allowance. Reserve a share for questions. Also good.

Then: busy database, at risk. Databases often become bottlenecks in pipelines like this. Stop. Nothing in the design says the metadata store computes anything. That's a sentence about databases in general. The honest answer is "not enough information". What does the store compute?

Then the dangerous one. Retry storm, fine. The design retries failed calls, which improves reliability.

Look at the design again. The chat app retries three times, at once. The question service retries three times, at once, on any error. That's up to nine calls per question to the model provider, all during a slowdown. It's the worst problem in the design, and the reply marked it fine. It saw the word "retries" and thought, good.

Last: no caching, at risk. Cache generated answers. Right idea, unsafe detail. An answer depends on what the person may see. Cache it only by the question, and one person might get an answer built from documents they can't open. A good finding names the key.

[ pause ]

So when a review comes back, check it.

Are all ten rows there? A missing row isn't a fine. It's an unanswered question.

Does every risk point at a box or an arrow, with a quoted setting? Cross out the ones that don't.

Does every fine say why? Read the fine rows hardest. That's where misses hide.

Check the model call yourself. Who retries, how many times, with what waits, on which errors? Does the caller block? Is the client created once? It's the slowest, most limited part, and the one most often waved through.

Check the shared things yourself. Every store and allowance both paths use, and what protects questions.

And turn every "not enough information" into a question for the team.

Here's a trick. Ask the assistant to replay a bad minute. The model provider fails half its calls for two minutes at the busy hour. Walk through what each part does, second by second. Retry storms and blocking workers tend to show up when someone has to count the calls.

This module adds one piece to the design kit, the antipattern checklist. One row per antipattern, with the question to ask, the warning signs, the usual fix, and the lesson. Paste it into an assistant's instructions, and ask for evidence on every row.

Now try it yourself. In lab thirteen, you'll look at five broken designs, tap the spot where each one goes wrong, and name the antipattern.

</details>
