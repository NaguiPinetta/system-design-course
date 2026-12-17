# 3.7 · Designing with AI: recording a decision

**Capsule.** Short and practical: how to use an AI assistant to turn a design discussion into a clear decision record, and how to catch the record that sounds finished but hides the trade-off. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "should our index be CP or AP?" and you will get a tidy paragraph that ends with a recommendation. It will read well. It will also, very often, skip the part that matters most: what you give up, and when you should change your mind. A decision without its trade-off is an opinion with good formatting.

The assistant is most useful here not as the decider but as the **clerk and the critic**: it writes the record from your discussion, then points out what is missing. Give it:

- **The decision to record, in your words**, including what the group actually leaned towards. You decide; it writes.
- **The requirements it serves**, copied from section 2 of your design document: freshness, availability objective, permission rules.
- **The facts you have**, each marked measured, promised or guess. For example: "two replicas in two zones (planned); replication lag unknown".
- **The options you discussed**, even the ones you dropped quickly.
- **The format**: the fields of the [decision log](../../kit/decision-log.md), pasted into the prompt.
- **What it must not do**: invent numbers, add options as if the team discussed them, or leave the trade-off or "revisit when" vague.

## A worked conversation

A shortened example. The prompt:

> Write a decision record using the template below (pasted). Our discussion: the content index will run as
> two replicas in two zones. If the link between them breaks, we lean towards letting each side keep
> answering searches, because a few minutes of stale content is acceptable (requirement R-4: changed content
> searchable within 30 minutes for 95 of 100 changes). We have not decided about permission checks.
> Facts: replication lag unknown; zone outages "rare" per the provider, no number. Do not invent numbers.
> Mark guesses with "?". After the record, list what is missing or weak in it.

An excerpt of the kind of reply to expect, with notes:

> **D-01 · Content index stays available during a partition**
> **Context:** Two index replicas in two zones. Requirement R-4 tolerates some staleness. ...
> **Options:** 1. AP: keep answering, possibly stale. 2. CP: refuse on the cut-off side.
> 3. Add a third zone so a majority can always be reached. *(flaw 1: the team never discussed this)*
> **Decision:** AP for content search.
> **Trade-off accepted:** Results may be slightly out of date during rare outages. *(flaw 2: "slightly" and
> "rare" hide the size of the loss)*
> **Consequences:** Monitor replication lag, typically under one second. *(flaw 3: an invented number,
> stated as fact)*
> **Revisit when:** Requirements change. *(flaw 4: not a trigger anyone would notice)*
>
> **What is missing:** the record does not cover permission checks, which you said are undecided. A search
> result that uses stale access rules is a different risk from stale content. Consider a separate record.

What to notice:

- **Flaw 1, an option nobody discussed.** A third zone may be a good idea, but presenting it as part of the discussion rewrites history. Either remove it or mark it "suggested afterwards, not discussed".
- **Flaw 2, a soft trade-off.** "Slightly" and "rare" are not losses you can check. Rewrite: "readers on the cut-off side may miss all changes made during the outage, for as long as it lasts".
- **Flaw 3, a made-up fact.** You said lag was unknown. "Typically under one second" came from nowhere. Replace with "replication lag: unknown, to be measured".
- **Flaw 4, a useless trigger.** "Requirements change" is always true and never noticed. Rewrite: "revisit when an outage lasts more than 30 minutes, or measured lag exceeds 1 minute (?)".
- **The critique at the end was worth asking for.** It spotted the real gap, the permission question, which is exactly the CP-or-AP choice Lesson 3.2 said can differ per kind of data.

## How to check what comes back

A checklist built from this module. Run it on every AI-written decision record:

1. **Options:** are there at least two, and were they all really discussed? Anything added afterwards is labelled.
2. **Trade-off:** does it name what is lost in words someone could test ("results up to 10 minutes old"), not "slightly" or "some"?
3. **Partition behaviour:** for any replicated store, does the record say what happens when copies cannot talk, and for which kinds of data? (Lessons 3.1 and 3.2.)
4. **Consistency named:** is the pattern stated (strong, eventual with a time, read-your-own-writes)? (Lesson 3.3.)
5. **Failover and replication:** if failover or replicas are involved, are recovery time, recovery point and synchronous or asynchronous copying stated or marked unknown? (Lessons 3.4 and 3.5.)
6. **Numbers:** is every number marked measured, promised or guess? Is any availability figure combined correctly, multiplying in sequence and using 1 − (1 − A)ⁿ for independent copies? (Lesson 3.6.)
7. **Revisit when:** is it a trigger someone would actually notice?

**A useful trick:** after the record is written, ask the assistant to argue for the option you rejected, as strongly as it can. If its best argument raises a cost your record does not mention, add it to the trade-off. If it cannot find a serious argument, your record probably has the reasons right.

## Toolkit card

Module 3 adds one piece to the design kit:

- **[Decision log](../../kit/decision-log.md):** one short record per design choice, with context, options, decision, trade-off accepted, consequences, status and date, and a concrete "revisit when". Paste the template into an assistant's instructions, give it your discussion and facts, ask it to fill the record and then list what is weak; check the result with the list above. Every later module adds records to the same log.

<details>

<summary>Sources and further reading</summary>

- Michael Nygard, "Documenting Architecture Decisions" (2011), the original short "architecture decision record" format that this kit piece adapts.
- Microsoft Azure Architecture Center: "Architecture decision record" guidance in the Well-Architected Framework.
- Anthropic, Claude documentation: prompting best practices (give context, ask for structured output, ask the model to critique its own work).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant whether your index should be C P or A P, and you'll get a tidy paragraph that ends with a recommendation. It will read well.

But very often it skips the part that matters most. What you give up. And when you should change your mind. A decision without its trade-off is just an opinion with good formatting.

So in this capsule, we use the assistant differently. Not as the one who decides. As the clerk, and the critic. You decide. It writes the record from your discussion, and then it points out what's missing.

[ pause ]

Here's what you give it. The decision, in your words, including what the group leaned towards. The requirements it serves, copied from your design document. The facts you have, each one marked as measured, promised by a vendor, or a guess. The options you discussed, even the ones you dropped quickly. The template from the decision log. And clear instructions: don't invent numbers, don't add options as if we discussed them, and don't leave the trade-off vague.

Then ask for one more thing. After the record, list what's missing or weak in it.

[ pause ]

Let's look at a realistic reply. Our team leans towards keeping the content index answering during a partition, because a few minutes of stale content is acceptable. Permissions are still undecided. Replication lag is unknown.

The record comes back looking finished. But look closer. There are four flaws.

First, it lists three options. The third, adding a third zone, was never discussed. It might be a good idea. But presenting it as part of the discussion rewrites history. Remove it, or label it as a later suggestion.

Second, the trade-off says results may be "slightly" out of date during "rare" outages. Slightly and rare are not losses you can check. Say it plainly. Readers on the cut-off side may miss every change made during the outage, for as long as it lasts.

Third, it says replication lag is typically under one second. We told it lag was unknown. That number came from nowhere. Replace it with "unknown, to be measured".

Fourth, it says to revisit the decision when requirements change. That's always true, and nobody ever notices it. A real trigger is something like: an outage lasts more than thirty minutes, or measured lag goes over one minute.

And then the good part. The critique at the end spotted the real gap. Permission checks. A result built on stale access rules is a different risk from stale content. That deserves its own record. Which is exactly what lesson three point two told us: the C P or A P choice can differ for different kinds of data.

[ pause ]

When a record comes back, run through a short checklist.

Are there at least two options, and were they all really discussed?

Does the trade-off name a loss you could actually test?

For any replicated store, does it say what happens when the copies can't talk?

Is the consistency pattern named, with a time if it's eventual?

Are recovery time and recovery point stated, or marked unknown?

Is every number marked as measured, promised or guessed? And are availability numbers combined correctly?

And is the "revisit when" a trigger someone would notice?

One more trick. Once the record is written, ask the assistant to argue for the option you rejected, as strongly as it can. If it finds a cost your record doesn't mention, add it.

[ pause ]

This module adds the decision log to your design kit. One short record per choice. Context, options, decision, trade-off accepted, consequences, status and date, and when to look again. Every later module will add records to it.

Now let's see the choice for ourselves. In Lab five, you'll cut the network between two replicas, choose C P or A P, and watch what each reader sees.

</details>
