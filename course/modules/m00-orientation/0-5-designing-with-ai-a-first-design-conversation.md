# 0.5 · Designing with AI: a first design conversation

**Capsule.** Short and practical: how to use an AI assistant for the steps this module taught (requirements and a first diagram), and how to check what comes back. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

An assistant designs from what it is told. Ask "design a knowledge pipeline" and you will get a confident, generic answer with tools picked for you and requirements you never agreed to. Give it the inputs a human designer would ask for:

- **The job and the users**, in two or three sentences (your design note from Lesson 0.1).
- **Requirements you know**, functional and non-functional, and the ones you are unsure of, marked as unsure (Lesson 0.2).
- **Constraints**: what is already decided, what must not change, budget or tool limits, data that must not leave the company.
- **What you want back**: questions first, or a draft? A diagram as a list of boxes and arrows? Trade-offs stated?
- **What it must not do**: invent numbers, pick vendors, or assume requirements without saying so.

## A worked conversation

A shortened example. The prompt:

> We are a small non-developer team designing a pipeline that makes company documents answerable in a chat.
> Job: people ask questions and get answers with links to sources. Sources: a docs site and a wiki (sizes unknown).
> Non-functional, known: only show documents a person may see. Unsure: how fresh answers must be; how fast.
> Do not pick products and do not invent numbers. First, ask me the five questions that would change the design
> most. Then propose a first container diagram as a list of boxes and labelled arrows, and mark every assumption.

An excerpt of the kind of reply to expect, with notes:

> **Questions:** 1. Roughly how many documents and how often do they change? 2. Must answers reflect edits within
> minutes, hours or a day? 3. How many people will ask, and at what peak? 4. Do source permissions change often,
> and must the pipeline mirror them exactly? 5. Is it acceptable for the chat to say "I don't know"?
>
> **First design:** Docs site → Connector → Cleaner → Chunker → Embedder → Vector index …
> *Assumption: a nightly refresh is acceptable.*

What to notice:

- **The questions are the most valuable part.** Question 4 (permissions that change) is easy to miss and affects the whole design. Bring the questions to the team before accepting any diagram.
- **"Assumption: nightly refresh"** is exactly what you asked for, a stated assumption. Without that instruction, the same choice would have been made silently.
- **What is missing?** Apply the reading routine from Lesson 0.3: the reply has no keyword index, no record of what was processed, and nothing about failures. That is normal for a first draft, and it is your job to ask.

## How to check what comes back

A checklist built from this module. Run it on every AI-drafted design:

1. **Requirements:** did it invent any? Every requirement in the draft should trace back to something you said, or be marked as an assumption.
2. **Numbers:** does any number appear that you did not give it? If so, treat it as made up until checked.
3. **Both paths:** can you walk a document from source to index, and a question from user to answer, through its diagram?
4. **Edges and boundaries:** does it show who uses the system, which outside services it depends on, and where data leaves your control?
5. **What is missing:** failures, permissions, monitoring, a record of what was processed. Ask for each one by name.
6. **Trade-offs:** does it say what the design gives up? If it says the design has no downsides, ask again.

**The general rule:** an assistant is a fast, tireless junior designer who sounds senior. It is excellent at listing options, spotting gaps you point it at, and producing a clean first draft. It is unreliable at knowing your real requirements and numbers, and it rarely volunteers what it does not know. The modules of this course are what let you check it.

## Toolkit card

Module 0 adds two pieces to the design kit:

- **[Design document template](../../kit/design-doc-template.md):** the sections every design document in the team has, from job and requirements to decisions and open questions. Your design notes from each lesson go into it.
- **[Diagram standard](../../kit/diagram-standard.md):** the shapes, arrows and labels our diagrams use, so that any diagram in the team reads the same way. You can paste it into an assistant's instructions so its diagrams follow it too.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (be clear and direct, give context, ask for the output format you want).

All text in this capsule is original. The example conversation is illustrative, written for this course.

</details>

<details>

<summary>Video script</summary>

Let's use an AI assistant for what this module taught: requirements, and a first diagram.

Start with a warning. If you just type "design a knowledge pipeline", you'll get a confident, generic answer. Tools picked for you. Requirements you never agreed to. The assistant designs from what it's told, so tell it what a human designer would ask for.

Give it the job and the users, in two or three sentences. That's your design note from the first lesson. The requirements you know, and the ones you're unsure about, marked as unsure. Your constraints: what's decided, what must not change, what data must not leave the company. Say what you want back: questions first, or a draft? A diagram as a list of boxes and arrows? And say what it must not do: don't invent numbers, don't pick products, don't assume requirements without saying so.

[ pause ]

Here's a trick that works very well. Ask it to start with questions. "Before you design anything, ask me the five questions that would change the design most."

In our example, the prompt says we're a small team, the job is answers with links to sources, the sources are a docs site and a wiki of unknown size, and people must only see documents they're allowed to see. Freshness and speed are marked as unsure.

The questions that come back are the most valuable part of the whole answer. How many documents, and how often do they change? How fresh must answers be: minutes, hours, or a day? How many people will ask? Is it all right for the chat to say "I don't know"? And this one: do permissions in the sources change often, and must the pipeline follow them exactly? That's easy to miss, and it affects the whole design. Take those questions to the team before you accept any diagram.

Then look at the draft. It says "assumption: a nightly refresh is acceptable". Good. That's exactly what you asked for. Without that instruction, the same choice would have been made silently.

Now use the reading routine from Lesson 0.3. What's missing? No keyword index. No record of what was processed. Nothing about failures. That's normal for a first draft. Your job is to ask.

[ pause ]

So here's a checklist for every AI-drafted design. Did it invent requirements? Every one should trace back to you, or be marked as an assumption. Is there any number you didn't give it? Treat it as made up until it's checked. Can you walk both paths through the diagram, a document from source to index, and a question from user to answer? Does it show the edges and boundaries, and where data leaves your control? What's missing: failures, permissions, monitoring? Ask for each one by name. And does it say what the design gives up? If it claims there are no downsides, ask again.

The way to think about it: an assistant is a fast, tireless junior designer who sounds senior. It's great at listing options, spotting gaps you point it at, and producing a clean first draft. It's unreliable about your real requirements and numbers, and it rarely tells you what it doesn't know. This course is what lets you check it.

This module adds two pieces to your design kit. A design document template, where your design notes from every lesson go. And a diagram standard, so every diagram in the team reads the same way. You can even paste it into the assistant's instructions, so its diagrams follow it too.

Next: the first lab. Draw our pipeline, as it is today.

</details>
