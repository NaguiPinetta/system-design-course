# Key points · 0.1 What system design is

## What this lesson covers
at: what a "system" means here, what designing one involves
What a **system** is, what designing one involves, how a design differs from code, and why non-developers can and should do it.

## Parts that do a job
at: A **system** is a set of parts that work together
A **system** is a set of parts that work together to do a job for people. A search box over company documents is one. So is a library.

## Deciding the parts
at: is deciding what those parts are, what each one is responsible for
**System design** decides the parts, what each is responsible for, how they talk, and what happens when things go wrong or get busy. It comes before, and alongside, building.

## The questions a design answers
at: Answer questions about our documents, in seconds
- What must it do?
- How much of it?
- What are the parts?
- How do the parts talk?
- What do we give up?

## Trade-offs are the heart
at: The last question is the heart of it.
A design is a set of **trade-offs**: getting more of one good thing costs some of another. Faster answers might mean older data. Most of this course is learning their names.

## A design is not code
at: It is a description, usually a short document and a few diagrams
A design is a short document and a few diagrams that people can read, question and agree on. The work is reasoning about **parts, numbers and trade-offs**, so non-developers can do it.

## Growth exposes the design
at: Small systems hide their design; big ones cannot.
**Small systems hide their design; big ones cannot.** Problems appear with more data, people, parts and ways to fail. System design keeps a system working **as it grows**.

## Early choices, AI and words
at: Decisions made early are expensive to change later.
- **Early decisions** are expensive to change once much depends on them.
- **AI tools** build parts quickly but don't decide what the parts should be.
- A **shared vocabulary** lets a team agree in minutes, not days.

## Failures come from design
at: Most failures are design failures.
Slow answers, stale results, a system that falls over every Monday: these usually come from a **missing part** or a **wrong trade-off**, not a typo in the code.

## The pipeline is a system
at: Our knowledge pipeline is a system in exactly this sense.
The pipeline makes scattered company knowledge **findable and answerable**. The same questions apply: what must it do, how much, which parts, and how out of date may an answer be?
