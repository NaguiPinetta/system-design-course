# Lesson 0.3 · Reading architecture diagrams

**Covers:** the common shapes and arrows in architecture diagrams, the three kinds of diagram you will meet most (context, container, flow), and a routine for reading any diagram in five minutes. **Does not cover:** what the individual parts do (load balancers, caches, queues and databases each get their own module).

## 1 · The idea

An **architecture diagram** is a picture of a system's parts and how they connect. Vendors put them on product pages, engineers put them in design documents, and you will draw them yourself from the next lab onwards. There is no single official notation, but most diagrams use the same small vocabulary.

![The common shapes in architecture diagrams and what each usually means](../../.gitbook/assets/diagrams/m00-diagram-notation.png)

*The usual shapes. Always check the diagram's own key if it has one.*

**Boxes are parts.** A box is a component with one job: a service, an application, a job that runs on a schedule. The label should say what it does ("Indexer"), not only what product it is ("Server 3").

**Cylinders are stores.** A cylinder means data that stays when the power goes off: a database, a file store, a search index.

**Arrows are flows.** An arrow shows that one part sends something to another, or calls it. Two things to check on every arrow: **which way it points** (who starts the conversation) and **what travels along it** (a question, a document, an event). A good diagram labels the important arrows.

**Solid and dashed lines** usually mean "happens on every request" and "happens sometimes, or in the background". A dashed arrow from the ingestion job to the index might mean "every night", not "every time someone asks".

**Queues** are often drawn as a long box with a few slots, or as a pipe. They mean "work waits here until someone picks it up". Module 7 is about them.

**Boundaries** are large boxes, often dashed, around a group of parts: "our cloud account", "runs on the user's laptop", "third-party service". They show who owns what and where data leaves your control.

**People and external systems** sit at the edges: a stick figure or a labelled box for the users, other boxes for systems you depend on but do not run.

**Three common kinds of diagram.**

| Kind | What it shows | Question it answers |
|---|---|---|
| Context | Your system as one box, with the people and outside systems around it | Who uses it, and what does it depend on? |
| Container | The main parts inside your system and the stores they use | What are the parts, and how do they connect? |
| Flow (or sequence) | One request or one piece of data moving step by step | What happens, in what order, when X occurs? |

These names come from a widely used approach called the C4 model; you do not need to know it, only to recognise which kind of picture you are looking at. A good design document often has one of each.

**A five-minute reading routine.**

1. **Read the title and key.** What does the author claim this shows?
2. **Find the edges.** Who are the users? Which outside systems appear?
3. **Follow one request in.** Start at a user, follow the arrows, and say out loud what happens at each box.
4. **Follow one piece of data in.** Start at a source, and follow it until it is stored or used.
5. **Look for what is missing.** What happens if a box fails? Where is the data backed up? Where are permissions checked? Diagrams show the happy path; the questions are in what they leave out.

## 2 · Why it matters

- **Diagrams are how designs are discussed.** A design review is usually a group of people looking at one picture and asking questions about it.
- **Vendor diagrams sell.** A product page diagram shows the parts the vendor wants you to notice. The routine above helps you see what it does not show, such as where your data is stored or what happens when their service is slow.
- **Drawing forces clarity.** You cannot draw an arrow without deciding who calls whom. Many design gaps are found while drawing, not while talking.
- **A shared notation lets the team read each other's work.** The course's [diagram standard](../../kit/diagram-standard.md) fixes a few conventions so that every diagram in our design document reads the same way.

## 3 · In our pipeline

Our pipeline needs at least two diagrams: a **container diagram** showing the parts (sources, ingestion, chunking, embedding, index, retrieval, answering) and a **flow diagram** for each of its two main paths: a document arriving, and a question being asked. These two paths stress different parts. The document path is about throughput and correctness (did every change get processed, once?). The question path is about speed and quality (was the answer fast, and was it right?).

When you read a vendor's diagram for a vector database or a search product, ask: where would this box sit in our container diagram, and which of our arrows would go through it?

## 4 · Try it

Find any architecture diagram from a product you know (a vendor's documentation, a blog post, or an engineering diagram at work). Spend five minutes on the routine above and write down:

1. What kind of diagram it is (context, container or flow).
2. The path of one request, in your own words.
3. Two questions the diagram does not answer.

**What you should see:** most diagrams answer "what are the parts" well and say little about failure, data ownership or permissions. Those gaps are normal, and spotting them is the skill.

## 5 · Check yourself

1. What does a cylinder usually mean? **A store: data that persists, such as a database, file store or search index.**
2. On an arrow, what two things should you check? **Its direction (who starts the conversation) and what travels along it.**
3. Which kind of diagram answers "who uses this system and what does it depend on"? **A context diagram.**
4. Why look for what is missing from a diagram? **Diagrams usually show the happy path. Failures, backups, permissions and data ownership are often left out, and that is where the important questions are.**

## 6 · Design note

Write down the two paths through our pipeline (a document arriving, a question being asked) as numbered steps, one line each. You will turn them into flow diagrams in Lab 1.

<details>

<summary>Sources and further reading</summary>

- Simon Brown, *The C4 model for visualising software architecture* (c4model.com), for the context and container levels.
- roadmap.sh, System Design roadmap: introduction nodes.

All text and diagrams in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Open almost any product page for a database or a cloud service, and you'll find a picture of boxes and arrows. An architecture diagram. Engineers put them in design documents. And soon, you'll draw your own.

There's no official notation. But most diagrams use the same small vocabulary, so let's learn it. And if a diagram has its own key, always check that first.

A box is a part. One component, with one job. A service, an application, or a job that runs on a schedule. A good label says what it does, like "Indexer", not just what it is, like "Server three".

A cylinder is a store. Data that stays when the power goes off. A database, a file store, a search index.

An arrow is a flow. Something is sent, or someone is called. On every arrow, check two things. Which way does it point? That's who starts the conversation. And what travels along it? A question, a document, an event. A good diagram labels the important arrows.

Solid lines usually mean "this happens on every request". Dashed lines mean "sometimes", or "in the background". A dashed arrow from the ingestion job into the index might mean "every night", not "every time someone asks".

[ pause ]

A long box with slots, or a pipe, is a queue. Work waits there until someone picks it up. We'll spend a whole module on those.

A big dashed box around other boxes is a boundary. "Our cloud account". "Runs on the user's laptop". "A third-party service". It shows who owns what, and where data leaves our control.

And at the edges, you'll find people, often a stick figure, and the outside systems we depend on but don't run.

There are three common kinds of diagram. A context diagram shows our system as one box, with users and outside systems around it. It answers: who uses this, and what does it depend on? A container diagram opens that box and shows the main parts, and the stores they use. It answers: what are the parts, and how do they connect? And a flow diagram, sometimes called a sequence diagram, follows one request, or one piece of data, step by step. It answers: what happens, in what order, when something occurs?

Those names come from a widely used approach called the C4 model. You don't need to learn it. You only need to recognise which kind of picture you're looking at. A good design document often has one of each.

Now, a five-minute routine for reading any diagram. First, read the title and the key. What does the author claim this picture shows? Second, find the edges. Who uses it? Which outside systems appear? Third, follow one request in. Start at a user, follow the arrows, and say out loud what happens at each box. Fourth, follow one piece of data in. Start at a source, and keep going until it's stored, or used. And then, the most important step: look for what's missing.

[ pause ]

Diagrams show the happy path. What happens if a box fails? Where is the data backed up? Where are permissions checked? Who owns the data? The real questions are in what the picture leaves out.

That's especially true for vendor diagrams. A product page diagram is there to sell. It shows the parts the vendor wants you to notice. The routine helps you see what it doesn't show, such as where your data is stored, or what happens when their service is slow.

Diagrams matter because they're how designs get discussed. A design review is usually a group of people looking at one picture and asking questions about it. Drawing your own forces clarity too. You can't draw an arrow without deciding who calls whom. Many gaps are found while drawing, not while talking. And when the whole team follows the same few conventions, everyone can read each other's work. That's why the course has a diagram standard in the design kit.

Our pipeline needs at least a container diagram, showing the parts: sources, ingestion, chunking, embedding, the index, retrieval and answering. And it needs one flow diagram for each of its two paths: a document arriving, and a question being asked.

Those two paths stress different parts. The document path is about throughput and correctness. Did every change get processed, and only once? The question path is about speed and quality. Was the answer fast, and was it right? So when you read a vendor's diagram for a search product, ask yourself: where would this box sit in our container diagram, and which of our arrows would go through it?

[ pause ]

Here's a short exercise. Find any architecture diagram from a product you know. A vendor's documentation, a blog post, or a diagram from work. Spend five minutes on the routine. Then write down what kind of diagram it is. Describe the path of one request, in your own words. And write two questions the diagram doesn't answer.

What you'll probably find is that it answers "what are the parts" quite well, and says very little about failure, data ownership or permissions. Those gaps are normal. Spotting them is the skill.

For your design note, write the two paths through our pipeline as numbered steps, one line each. A document arriving. A question being asked. You'll turn them into flow diagrams in the first lab.

Next: let's meet that pipeline properly. The case we'll design together for the rest of the course.

</details>
