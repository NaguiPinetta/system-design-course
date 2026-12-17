# Key points · 3.7 Designing with AI: recording a decision

## What this lesson covers
at: how to use an AI assistant to turn a design discussion
Using an AI assistant to turn a design discussion into a clear **decision record**, and catching the record that sounds finished but hides the trade-off.

## A decision needs its trade-off
at: A decision without its trade-off is an opinion
An assistant's tidy recommendation often skips **what you give up** and when to change your mind. A decision without its trade-off is an opinion with good formatting.

## Clerk and critic
at: not as the decider but as the **clerk and the critic**
The assistant is most useful not as the decider but as clerk and critic: it writes the record from your discussion, then points out what is missing. **You decide; it writes.**

## What to give it
at: The requirements it serves
- Your decision, in your words.
- The requirements it serves.
- Facts marked **measured, promised or guess**.
- All options discussed.
- The decision log format.
- What it must not do: invent numbers or options, leave things vague.

## The prompt
at: A shortened example. The prompt:
Two index replicas in two zones; the team leans towards answering during a split, under requirement R-4. Permissions undecided, lag unknown. **"Do not invent numbers"**, mark guesses with "?", then list what is weak.

## Four flaws in the reply
at: Content index stays available during a partition
The record reads well but hides four flaws: an **option nobody discussed**, a **soft trade-off** ("slightly", "rare"), an **invented number** for lag and a **useless "revisit when"**. Its critique flags permission checks.

## Fixing the flaws
at: A third zone may be a good idea
- Label the third zone "suggested afterwards".
- Name the loss: all changes during the outage.
- Write "lag: unknown, to be measured".
- Use a trigger: outage over 30 minutes.

The **critique** found the real gap: permissions.

## The checklist
at: Run it on every AI-written decision record
Check: two real options, a **testable trade-off**, partition behaviour, a named consistency pattern, recovery time and point, every number marked and combined correctly, and a noticeable **revisit trigger**.

## Argue the rejected option
at: ask the assistant to argue for the option you rejected
Ask it to argue for the **rejected option** as strongly as it can. A cost your record misses goes into the trade-off. No serious argument means your reasons are probably right.

## The decision log
at: one short record per design choice, with context
The **decision log**: one record per choice with context, options, decision, trade-off, consequences, status, date and a concrete "revisit when". Every later module adds to it.
