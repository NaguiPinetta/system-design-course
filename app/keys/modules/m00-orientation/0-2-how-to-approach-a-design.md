# Key points · 0.2 How to approach a design

## What this lesson covers
at: a five-step method for any design
A **five-step method** for any design, the two kinds of requirements, and a worked example.

## Slow down before naming tools
at: the temptation is to start naming tools
Experienced designers don't start by naming tools. They work through **the same steps every time**, so they solve the right problem and others can follow and challenge them.

![Five steps, with a loop back from trade-offs to requirements](../../.gitbook/assets/diagrams/m00-design-method.png)

## Step 1: two kinds of requirement
at: are the things it does
**Functional requirements** are what the system does: a question gets an answer with links. **Non-functional requirements** are how well: how fast, reliable, fresh, secure, at what cost.

## How well drives the design
at: Non-functional requirements drive most design decisions.
**Non-functional requirements** drive most decisions. Same features, half a second versus a minute: very different designs. Write down what is **out of scope** too; it removes whole branches.

## Step 2: rough numbers
at: Rough numbers, worked out on the back of an envelope
**Estimates** aim for the right **order of magnitude**, a thousand or a million, not precision. They show whether one machine is enough and where the pressure will be.

## Step 3: a first diagram
at: A first diagram: the main parts as boxes
Five to ten boxes and arrows. Walk one request and one document through it. **If you cannot walk a path, a part is missing.**

## Step 4: deep dive where risk is
at: Pick the two or three parts that matter most
Look closer at the two or three parts that matter most: their data, load and failures. You **deep-dive where the risk is**, not everywhere.

## Step 5: trade-offs and bottlenecks
at: Say what the design gives up and where it will break first
Say what the design gives up and where it breaks first. A **bottleneck** limits the whole system, like the single checkout in a busy shop.

## A loop, not a line
at: The deep dive often reveals a requirement nobody stated
A deep dive often finds an unstated requirement; go back and adjust. A design is finished when the team accepts the **remaining risks**, not when every question is answered.

## The handbook example
at: Ask a question, get an answer quoting the handbook section.
An "ask the handbook" tool: answers within 10 seconds, 400 questions a day, perhaps 20 in the busiest hour. **Tiny.** A nightly job and one server are accepted trade-offs.

## Numbers change the design
at: Notice how they changed the design
At **20 questions an hour**, nothing elaborate is needed. At **20 questions a second**, the same team would need caching and several servers.

## Why the method helps
at: It stops you designing for the wrong problem.
- Most bad designs answer a question **nobody asked**.
- Disagreements become **checkable**: "20 questions an hour, so a cache doesn't pay yet."
- It works **at any size**, and shapes every case study.

## Requirements are the hard part
at: For our pipeline, the hard part is Step 1.
Users vary, sources change at different speeds, and freshness may differ by source. Agree on **requirements** first: which sources, how fresh, **who may see what**, what a good answer looks like.
