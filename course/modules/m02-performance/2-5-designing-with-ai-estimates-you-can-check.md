# 2.5 · Designing with AI: estimates you can check

**Capsule.** Short and practical: how to get back-of-the-envelope estimates from an AI assistant that you can actually verify, and how to spot the numbers it made up. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "how much storage will our knowledge pipeline need?" and you will get a confident number. It will be built on assumptions you never saw: document counts, lengths, embedding sizes and traffic it chose for you. Some of those choices will be reasonable, some will not, and the answer will not tell you which.

To get an estimate you can use, give it what Lesson 2.3's method needs:

- **The question and why you are asking it**: "Do we need more than one server for the index?"
- **The inputs you know**, with units: document counts, typical lengths, chunk size, embedding dimensions, number of users.
- **The inputs you do not know**, named as unknowns, so it has to ask or state a range instead of inventing one.
- **The format you want back**: one step per line, a unit on every number, every assumption labelled, and a sanity check at the end.
- **What it must not do**: introduce any input you did not give without marking it as an assumption.

## A worked conversation

A shortened example. The prompt:

> Estimate vector and text storage for our knowledge pipeline, to decide whether one server is enough.
> Known: about 50,000 documents, average about 4 pages. Chunks of 400 tokens with 50 overlap.
> Embedding model: 1,024 dimensions, 4 bytes per number. Unknown: index overhead.
> Show one step per line with units. Label every assumption. Do not add inputs I did not give without
> labelling them. End with a sanity check and the two inputs the result is most sensitive to.

An excerpt of the kind of reply to expect, with notes:

> 1. Words per document: 4 pages × 500 words/page = 2,000 words *(assumption: 500 words per page)*
> 2. Tokens per document: 2,000 × 1.33 = 2,660 tokens *(assumption: 0.75 words per token)*
> 3. Chunks per document: 2,660 ÷ 350 new tokens per chunk ≈ 7.6, round to 8
> 4. Total chunks: 50,000 × 8 = 400,000
> 5. Vector storage: 400,000 × 1,024 × 4 bytes ≈ 1.6 GB
> 6. Text storage: 400,000 × 400 tokens × 4 bytes/token ≈ 0.64 GB *(assumption: 4 bytes per token)*
> 7. Overhead: unknown; typical index overhead is 1.5 to 2×, so total ≈ 3.4 to 4.5 GB
>
> **Sanity check:** a few GB fits in memory on one ordinary server. **Most sensitive to:** number of
> documents and embedding dimensions.

What to notice:

- **Every assumption is visible.** Steps 1, 2 and 6 use rules of thumb, and they are labelled, so you can check them or swap in real values. That was the instruction doing its job.
- **Check the arithmetic, one line at a time.** Assistants are good at setting up a chain and can still slip on a multiplication or a unit. Line 5 is worth checking yourself: 400,000 × 1,024 × 4 is about 1.64 billion bytes, so about 1.6 GB. Correct.
- **Watch for units.** The most common error in estimates, human or AI, is mixing units: bits and bytes, thousands and millions, per day and per second. A units label on every line makes slips visible.
- **The sensitivity line is useful.** It tells you which inputs are worth getting right first.

## How to check what comes back

A checklist built from this module. Run it on every AI-made estimate:

1. **Inputs:** is every input either one you gave or labelled as an assumption? Any unlabelled number is invented until proven otherwise.
2. **Units:** does every number carry a unit, and do the units work out at each step (bytes × count = bytes; per day ÷ seconds per day = per second)?
3. **Arithmetic:** recompute two or three lines yourself, roughly. Order of magnitude is enough.
4. **Peaks:** for load estimates, did it use a busy-hour factor, or only the daily average? (Lesson 2.3.)
5. **Headroom:** did it plan to run anything near full capacity? (Lesson 2.2: busy systems get slow long before they are full.)
6. **Averages:** if latency appears, is it a percentile or just an average? (Lesson 2.4.)
7. **Sanity:** does the result agree with something you know? If it says your wiki needs a terabyte, find the line where it went wrong.

**A useful trick:** ask the assistant to estimate the same thing a second way, for example storage per user instead of per document. If two independent routes land within a factor of two of each other, you can trust the order of magnitude. If they land a factor of a hundred apart, one of them has a wrong assumption, and finding it teaches you something about your system.

## Toolkit card

Module 2 adds one piece to the design kit:

- **[Estimation sheet](../../kit/estimation-sheet.md):** a fill-in sheet for the two chains every knowledge pipeline needs (documents to storage, questions to busy-hour load and model tokens), with the reference numbers from this module and a sanity-check list. Paste it into an assistant's instructions and ask it to fill the sheet, not to invent its own method; then check it with the list above.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (give context, ask for structured output, let the model show its working).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant how much storage your knowledge pipeline will need, and you will get an answer. A confident one. Probably a single number.

The trouble is what sits underneath it. To get that number, the assistant had to pick a document count, a document length, an embedding size, and a lot more. It picked them for you, quietly. Some of those choices will be reasonable. Some won't. And the answer won't tell you which.

So in this capsule, we learn to get estimates you can actually check.

Start with what you give it. Use the same method from lesson two point three. Say what you are estimating, and why. For example: do we need more than one server for the index? Give it the inputs you know, with units. Name the inputs you don't know, as unknowns, so it has to give a range instead of inventing a number. Ask for one step per line, a unit on every number, every assumption labelled, and a sanity check at the end. And tell it not to add any input you didn't give without marking it.

Here is what a good reply looks like. It goes step by step. Words per document: four pages times five hundred words, labelled as an assumption. Tokens per document. Chunks per document. Total chunks: about four hundred thousand. Vector storage: about one point six gigabytes. Text storage: a bit over half a gigabyte. Overhead: unknown, so it gives a range. And then a sanity check: a few gigabytes fits on one ordinary server.

Notice three things.

First, every assumption is visible. Five hundred words a page is a rule of thumb, and it says so. You can check it, or replace it with a real number.

Second, the arithmetic still needs checking. Assistants are good at setting up the chain, and they can still slip on a multiplication or a unit. Recompute two or three lines yourself. You only need the order of magnitude.

Third, units. The most common mistake in estimates, by people and by machines, is mixing units. Bits and bytes. Thousands and millions. Per day and per second. A unit on every line makes those slips easy to see.

When the estimate comes back, run a quick checklist.

Is every input either one you gave, or clearly labelled as an assumption? Any other number is invented until proven otherwise.

Do the units work out at every step?

Does the arithmetic hold up when you redo a couple of lines?

For load, did it use the busiest hour, or only the daily average?

Did it plan to run anything close to full? Remember, busy systems get slow long before they are full.

If latency shows up, is it a percentile, or just an average?

And finally, does the result make sense? If it says your wiki needs a terabyte, go and find the line where it went wrong.

Here is one more trick. Ask the assistant to estimate the same thing a second way. Storage per user, instead of per document, for example. If two different routes land close to each other, you can trust the order of magnitude. If they land far apart, one of them has a wrong assumption. And finding it will teach you something about your system.

This module adds one piece to the design kit: the estimation sheet. It covers the two chains every knowledge pipeline needs. Documents to storage, and questions to busy-hour load and model tokens. You can paste it into an assistant's instructions, and ask it to fill in the sheet instead of inventing its own method. Then check the result with the list.

That completes part one of the course. Next, in module three, we look at the trade-off at the heart of distributed systems: availability and consistency.

</details>
