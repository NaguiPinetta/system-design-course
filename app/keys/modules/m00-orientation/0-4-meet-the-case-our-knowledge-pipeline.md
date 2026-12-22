# Key points · 0.4 Meet the case: our knowledge pipeline

## What this lesson covers
at: the parts of a typical knowledge pipeline, its two main paths
The parts of a typical **knowledge pipeline**, its two main paths, and which module looks at each part. Real tools and numbers come later from the team.

## One running case
at: Every module in this course applies its ideas to one running case
Every module applies its ideas to the pipeline, described here in a **general form**. The **document path** turns scattered knowledge into something searchable; it meets the question path at the index.

![The parts of a knowledge pipeline and the two paths through it](../../.gitbook/assets/diagrams/m00-pipeline-overview.png)

## Collect, clean, chunk
at: Where knowledge lives: documentation sites, wikis, ticket systems
**Connectors** fetch changes from sources. Cleaning turns formats into plain text with metadata. **Chunking** splits documents into passages; a chunk that cuts a table in half answers badly.

## Embed and index
at: Turn each chunk into an **embedding**
An **embedding** is a list of numbers capturing meaning, so similar passages sit close together. A **vector index** searches by meaning; a **keyword index** finds exact terms like error codes.

## The question path
at: uses the index to help someone
**Ask**, then **retrieve** the most relevant chunks the person may see, then have a language model **answer** from them with references, then **return** answer and sources.

## Parts around both paths
at: sit the parts that keep the system healthy
A **metadata store** (what was processed), a **job queue**, **monitoring** (up, fast, good, cost) and **access control** (who may see what) keep the system healthy.

## Each part has its modules
at: How to keep up with changes; what if a source is slow or down
Each part maps to modules: collect and clean to M1, M7, M12; index to M3, M5; retrieve and answer to M2, M4, M6, M8; monitoring to M9.

## Two paths, two goals
at: A real case makes abstract ideas stick.
The **document path** wants throughput and completeness: every change, exactly once, eventually. The **question path** wants speed and quality: a good answer now. Classic ideas apply to this young kind of system.

## What the team must fill in
at: This lesson **is** the pipeline section.
The team's first design note collects **real details**: sources and sizes, tools per part, how users ask, what is decided. Until then, every number is **labelled as an example**.
