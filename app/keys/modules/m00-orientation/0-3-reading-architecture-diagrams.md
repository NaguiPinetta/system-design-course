# Key points · 0.3 Reading architecture diagrams

## What this lesson covers
at: the common shapes and arrows in architecture diagrams
The common **shapes and arrows**, the three kinds of diagram you meet most, and a routine for reading any diagram in five minutes.

## Boxes and cylinders
at: is a picture of a system's parts and how they connect
There is no official notation, but a small shared vocabulary. **Boxes** are parts with one job, labelled by what they do. **Cylinders** are stores: data that stays when the power goes off.

![The common shapes in architecture diagrams and what each usually means](../../.gitbook/assets/diagrams/m00-diagram-notation.png)

## Read every arrow twice
at: An arrow shows that one part sends something to another
On every **arrow**, check **which way it points** (who starts) and **what travels along it**. Solid usually means every request; dashed means sometimes or in the background.

## Queues and boundaries
at: are often drawn as a long box with a few slots
A **queue** means work waits until someone picks it up. **Boundaries** are large boxes around groups of parts; they show who owns what and where data leaves your control.

## Edges and three kinds
at: sit at the edges: a stick figure or a labelled box
Users and outside systems sit at the edges. Three kinds of diagram:
- **Context**: who uses it, what it depends on.
- **Container**: the parts and how they connect.
- **Flow**: what happens, in order.

## A five-minute routine
at: What does the author claim this shows?
1. Read the title and key.
2. Find the edges.
3. Follow one request in.
4. Follow one piece of data in.
5. Look for **what is missing**: diagrams show the happy path.

## Why diagrams matter
at: Diagrams are how designs are discussed.
- Design reviews happen around **one picture**.
- **Vendor diagrams sell**; ask what they don't show.
- **Drawing forces clarity**: an arrow needs a decision about who calls whom.
- A shared notation lets the team read each other's work.

## Two diagrams for the pipeline
at: Our pipeline needs at least two diagrams
A **container diagram** of the parts, and a **flow diagram** for each path. The document path is about throughput and correctness; the question path about speed and quality.
