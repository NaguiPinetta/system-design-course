# Key points · 8.6 Designing with AI: reviewing a design for antipatterns

## Findings with evidence
at: how to get an AI assistant to review a design for performance antipatterns
Get an assistant to review a design so **every finding points at a real part** of the design with evidence, and nothing important is missed.

## The generic list
at: you will get a tidy list of every antipattern it knows
A plain question gets every antipattern it knows, each with "you may want to consider". Nothing is wrong, nothing is about your design. A finding must say **where** and **why**.

## What to give it
at: The settings that antipatterns hide in
Give the diagram, call map and busy-hour numbers, the **settings antipatterns hide in**, and the checklist. Ask for one row each: fine, at risk, or not enough information, with **evidence**. No risk without evidence.

## A worked prompt
at: Review this design against the antipattern checklist
The prompt asks for ten rows and quotes for every "at risk". The design: two layers retry 3 times at once, chunk texts fetched one by one, one shared **3,000-a-minute** allowance, clients created once.

## Good rows quote the design
at: The good rows quote the design.
Chatty I/O and noisy neighbor point at a **specific line** and give the number: 20 calls per question; one shared allowance. Every "at risk" should look like that.

## Flaw 1: no evidence
at: a generic finding with no evidence
"Databases often become bottlenecks" is about databases in general. Nothing says the metadata store computes anything. The honest answer is **not enough information**.

## Flaw 2: the worst problem missed
at: Two layers each retrying three times, at once
Two layers retrying three times at once is a **retry storm**: nine calls per question. It saw "retries" and said "fine". The most dangerous miss hides in a "fine" row.

## Flaw 3: unsafe cache key
at: Caching answers can help, but an answer depends
An answer depends on what the person may see. A cache **keyed only by the question** can show someone an answer from documents they can't open. A good finding names the key.

## A checklist for every review
at: Read the "fine" rows hardest
- All **ten rows** present.
- Every "at risk" quotes the design.
- Read the "fine" rows hardest.
- Check the **model call** and shared things yourself.
- Fixes mustn't create new antipatterns.

## Replay a bad minute
at: ask the assistant to replay a bad minute
Ask it to walk through a model provider failing half its calls for two minutes, second by second. Retry storms, blocking workers and noisy neighbors show up when someone has to **count the calls**.

## The antipattern checklist
at: one row per antipattern, with the question to ask
The **antipattern checklist**: one row per antipattern, with question, warning signs, fix and lesson. Have the assistant answer every row with evidence, then check it with the list.
