# Lesson 0.4 · Meet the case: our knowledge pipeline

**Covers:** the parts of a typical knowledge pipeline, its two main paths (a document arriving, a question being asked), and which module of the course looks at each part. **Does not cover:** our pipeline's actual tools and numbers; those come from the team, and this lesson marks where they are needed.

## 1 · The idea

Every module in this course applies its ideas to one running case: the knowledge pipeline our team is designing and building. This lesson describes the pipeline in a general form, the way most knowledge pipelines are built today. Where our real pipeline differs, the team's design notes will say so.

![The parts of a knowledge pipeline and the two paths through it](../../.gitbook/assets/diagrams/m00-pipeline-overview.png)

*A generic knowledge pipeline. The top row is the document path, the bottom row the question path; they meet at the index.*

**The document path** (also called ingestion or indexing) turns scattered company knowledge into something searchable.

1. **Sources.** Where knowledge lives: documentation sites, wikis, ticket systems, shared drives, chat archives.
2. **Collect.** Connectors fetch new and changed content from each source, on a schedule or when a source announces a change.
3. **Clean.** Strip navigation and boilerplate, convert formats (HTML, PDF, slides) into plain text with structure, attach metadata such as title, owner, date and who may see it.
4. **Chunk.** Split long documents into passages small enough to search and to fit into a language model's context. Where you cut matters: a chunk that splits a table or a procedure in half answers badly.
5. **Embed.** Turn each chunk into an **embedding**, a list of numbers that captures its meaning, so that passages with similar meaning end up close together.
6. **Index.** Store chunks, embeddings and metadata so they can be found fast: a **vector index** for meaning-based search, and often a **keyword index** for exact terms like product names and error codes.

**The question path** (also called retrieval and answering) uses the index to help someone.

1. **Ask.** A person types a question in a chat, or a tool sends one automatically.
2. **Retrieve.** Find the most relevant chunks, by meaning, by keyword, or both, and only among documents the person may see.
3. **Answer.** Give the question and the retrieved chunks to a language model and ask it to answer from them, with references.
4. **Return.** Send back the answer and its sources.

**Around both paths** sit the parts that keep the system healthy: a **metadata store** (what has been processed, when, from where), a **job queue** (work waiting to be done), **monitoring** (is it up, is it fast, are answers good, what does it cost) and **access control** (who may see what).

**Which module looks at which part.**

| Part | Main questions | Modules |
|---|---|---|
| Collect and clean | How to keep up with changes; what if a source is slow or down | M1, M7, M12 |
| Chunk and embed | How much work, how long, how to redo it safely | M2, M7, M10 |
| Index | Which store for which data; how big; how fresh | M3, M5 |
| Retrieve and answer | How fast; what can be reused; what if the model is slow | M2, M4, M6, M8 |
| Monitoring | What to measure, including answer quality and cost | M9 |
| Access control | Who sees what, at retrieval time | M12 |
| The whole | Patterns, failures, growth | M10, M11, M12, M13 |

## 2 · Why it matters

- **A real case makes abstract ideas stick.** "Back pressure" is a vague phrase until you picture 10,000 changed documents arriving at once and the embedding step falling behind.
- **The two paths have different goals.** The document path cares about throughput and completeness: every change processed, exactly once, eventually. The question path cares about speed and quality: a good answer now. Many design choices favour one path at the expense of the other, and seeing both helps you notice.
- **Knowledge pipelines are a young kind of system.** The roadmap.sh map does not mention vector indexes or embeddings, but the classic ideas (queues, caching, consistency, monitoring) apply to them directly. This course connects the two.

## 3 · In our pipeline

This lesson **is** the pipeline section. What it does not yet have is our real details. The team's first design note collects them:

- Which sources are in scope first, and roughly how many documents each holds.
- Which tools or services we use, or plan to use, for each part (storage, embeddings, index, language model, where it runs).
- How users ask: a chat page, an integration in another tool, an API for other systems.
- Anything already decided, and why.

Until those are filled in, lessons use the generic pipeline above, and every number they use is labelled as an example.

## 4 · Try it

Using the diagram above, walk through two stories out loud or in writing:

1. **A wiki page is edited at 10:00.** List each part it passes through until a question can find the new text. At each step, write one thing that could go wrong.
2. **Someone asks "how do I reset my access token?"** List each part the question touches until the answer comes back. At each step, write what would make it slow.

**What you should see:** the edited page touches six or seven parts, any of which can fail silently, which is why the pipeline needs a record of what was processed. The question touches fewer parts, but each one adds waiting time, and the language model step is usually the slowest. These two lists preview most of the course.

## 5 · Check yourself

1. What are the two main paths through a knowledge pipeline? **The document path (collect, clean, chunk, embed, index) and the question path (ask, retrieve, answer, return).**
2. Why might a pipeline keep both a vector index and a keyword index? **Vector search finds passages with similar meaning; keyword search finds exact terms such as product names and error codes. Each catches what the other misses.**
3. Where must access control be checked for answers to respect permissions? **At retrieval time, so that only chunks the person may see are given to the model.**
4. Which path cares most about throughput and completeness? **The document path.**

## 6 · Design note

Fill in the "Current state" section of your design document with what you know about our real pipeline today: sources, tools, users and decisions already made. Mark unknowns clearly. This is the input for Lab 1.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: introduction nodes.
- Patrick Lewis et al., "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks" (2020), the paper that named the retrieve-then-answer approach.

All text and diagrams in this lesson are original and describe a generic pipeline, not any specific product.

</details>

<details>

<summary>Video script</summary>

Every module in this course comes back to one case: the knowledge pipeline our team is designing. Here it is, in the general form most knowledge pipelines take today. Where our real pipeline is different, the team's design notes will say so.

It has two paths, and they meet in the middle, at the index.

The first is the document path. People also call it ingestion, or indexing. Its job is to turn scattered company knowledge into something searchable.

It starts with the sources. Documentation sites, wikis, ticket systems, shared drives, chat archives. Then we collect: connectors fetch what's new or changed, either on a schedule, or when a source announces a change. Then we clean: strip out menus and clutter, turn every format, web pages, PDFs, slides, into plain text that keeps its structure. And we attach details like the title, the owner, the date, and who's allowed to see it.

Then we chunk. Long documents get split into passages small enough to search, and small enough to fit into what a language model can read at once. Where you cut really matters. A chunk that splits a table or a procedure in half gives bad answers.

Then we embed. Each chunk becomes an embedding: a list of numbers that captures its meaning, so passages with similar meaning end up close together. And finally, we store everything in the index. Usually a vector index, for meaning-based search, and often a keyword index too, for exact things like product names and error codes. Each one catches what the other misses.

[ pause ]

The second is the question path. Sometimes called retrieval and answering. Someone asks a question, in a chat, or a tool sends one automatically. We retrieve the most relevant chunks, by meaning, by keyword, or both. But only from documents that person is allowed to see. That's where access control has to be checked: at retrieval time, so the model is never handed something the person shouldn't read. Then we give the question and those chunks to a language model, and ask it to answer from them, with references. And we send back the answer and its sources.

Around both paths sit the parts that keep things healthy. A metadata store, which is a record of what's been processed, when, and from where. A job queue, holding work waiting to be done. Monitoring: is it up, is it fast, are the answers good, and what does it cost? And access control: who may see what.

Each of these parts gets its own attention later. Collecting and cleaning raise the question of keeping up with changes, and what to do when a source is slow or down. Chunking and embedding raise the question of how much work there is, and how to redo it safely. The index raises the question of which store, how big, and how fresh. Retrieving and answering raise speed, reuse, and what to do when the model is slow. The table on this page shows which module covers which part, so you can always find your way back.

[ pause ]

Here's why seeing both paths matters. They want different things. The document path cares about throughput and completeness: every change processed, exactly once, eventually. The question path cares about speed and quality: a good answer, now. Many design choices help one path and cost the other. Keeping both in view helps you notice.

A real case also makes the ideas stick. Take a phrase like "back pressure". It sounds vague. Now picture ten thousand changed documents arriving at once, and the embedding step falling behind. Suddenly you know exactly what problem it's solving.

And one honest note. Knowledge pipelines are a young kind of system. The classic system design maps don't mention embeddings or vector indexes. But the classic ideas, queues, caching, consistency, monitoring, apply to them directly. This course connects the two.

Let's walk two stories through the pipeline. This is the exercise for this lesson, so feel free to pause and do it yourself first.

Story one. A wiki page is edited at ten in the morning. Follow it through every part until a question can find the new text. Collected, cleaned, chunked, embedded, indexed, and recorded as done. At each step, ask: what could go wrong here? What you'll notice is that the edit touches six or seven parts, and any one of them can fail silently. Nobody is watching a single document go through. That's why the pipeline needs a record of what was processed.

Story two. Someone asks: how do I reset my access token? Follow the question until the answer comes back. Ask, retrieve, answer, return. At each step, ask: what would make this slow? The question touches fewer parts. But each one adds waiting time, and the language model step is usually the slowest. Those two lists, what can fail and what can be slow, preview most of this course.

[ pause ]

What this lesson doesn't have yet is our real details. Which sources come first, and roughly how many documents each holds. Which tools or services we use for each part. How people will ask: a chat page, an integration in another tool, or an interface for other systems. And anything already decided, and why. That's the team's first design note. Your version of it goes in the "Current state" section of your design document. Write what you know, and mark the unknowns clearly. It's the input for the first lab. Until it's filled in, every number in this course is labelled as an example.

Next: a short capsule. Using an AI assistant for your first design conversation, and how to check what it gives you.

</details>
