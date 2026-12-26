# Lesson 0.1 · What system design is

**Covers:** what a "system" means here, what designing one involves, the difference between a design and code, and why non-developers can and should do it. **Does not cover:** the step-by-step method (Lesson 0.2) or how to read the diagrams designers draw (Lesson 0.3).

## 1 · The idea

A **system** is a set of parts that work together to do a job for people. A search box that answers questions about company documents is a system. So is a library: shelves, a catalogue, librarians, a returns desk and rules about who may borrow what.

**System design** is deciding what those parts are, what each one is responsible for, how they talk to each other, and what happens when things go wrong or get busy. It is done before, and alongside, building.

A design answers questions like these:

- **What must it do?** Answer questions about our documents, in seconds, for everyone in the company.
- **How much of it?** How many documents, how many people asking, how often things change.
- **What are the parts?** Something that collects documents, something that stores them, something that searches, something that writes the answer.
- **How do the parts talk?** Who calls whom, what they send, what happens if one does not answer.
- **What do we give up?** Faster answers might mean slightly older data. Cheaper storage might mean slower search.

The last question is the heart of it. A design is a set of **trade-offs**: choices where getting more of one good thing costs some of another. Engineers have names for the common ones, and most of this course is learning those names and when each choice makes sense.

**A design is not code.** It is a description, usually a short document and a few diagrams, that people can read, question and agree on. The same design can be built in many programming languages, on many cloud providers. That is why people who do not write code can design: the work is reasoning about parts, numbers and trade-offs, not typing instructions.

**Small systems hide their design; big ones cannot.** A spreadsheet on one laptop has a design too, but nobody notices because nothing is under pressure. Problems appear when a system grows: more data, more people, more parts, more ways to fail. System design is the craft of keeping a system working as it grows.

## 2 · Why it matters

- **Decisions made early are expensive to change later.** Where documents are stored, how they are split up, how often they are refreshed: once thousands of documents and many tools depend on these choices, changing them is a project of its own.
- **AI tools can build parts quickly, but they do not decide what the parts should be.** An assistant will happily write a search service. Whether you need one, what it must handle, and how it fits with the rest is the design question, and it is ours.
- **A shared vocabulary saves time.** When an engineer says "that store is eventually consistent" or "we need back pressure on ingestion", a team that knows the words can agree or push back in minutes instead of days.
- **Most failures are design failures.** Slow answers, stale results, a system that falls over every Monday morning: these usually come from a missing part or a wrong trade-off, not from a typo in the code.

## 3 · In our pipeline

Our knowledge pipeline is a system in exactly this sense. Its job: take what the company knows, scattered across documentation sites, wikis, tickets and files, and make it findable and answerable for people and tools.

Even before any detail, the design questions above already apply:

- **What must it do?** Which questions must it answer well, and for whom?
- **How much?** How many documents today, and how many in a year? How many questions a day?
- **What are the parts?** Collect, clean, split, index, search, answer, and probably more.
- **What do we give up?** For example, how out of date may an answer be after a document changes: a minute, an hour, a day?

We will meet the pipeline properly in Lesson 0.4. In every lesson after that, the "In our pipeline" section applies the lesson to it.

## 4 · Try it

Pick one system you use every day that is not software: a coffee shop, a post office, a hospital reception. In ten minutes, write down:

1. Its job, in one sentence.
2. Five to eight parts (people, places, things) and what each does.
3. One moment when it gets busy, and what happens then.
4. One trade-off it has made. (A coffee shop that takes orders at the counter and calls names is trading a little noise and confusion for speed.)

**What you should see:** even a coffee shop has queues, roles, a way to cope with a rush, and choices that favour one thing over another. Those are the same ideas this course names for software systems: queues, components, load and trade-offs.

## 5 · Check yourself

1. What is the difference between a system's design and its code? **The design describes the parts, their jobs, how they connect and the trade-offs; the code is one way of building that design. The same design can be coded in many ways.**
2. Why do design problems tend to appear only when a system grows? **Growth adds load, data, parts and failure modes. A small system has slack that hides poor choices.**
3. Name the five questions a design answers. **What it must do, how much of it, what the parts are, how they talk, and what we give up (the trade-offs).**
4. True or false: if an AI assistant can write the code, the design no longer matters. **False. The assistant builds what it is asked for. Deciding what to build, how the parts fit and which trade-offs to accept is still the design work.**

## 6 · Design note

In two or three sentences: what is the job of our knowledge pipeline, and who is it for? Write it at the top of your design document (template in [the design kit](../../kit/design-doc-template.md)). You will refine it through the course.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Introduction" and "What is System Design?" nodes.
- Donne Martin, *The System Design Primer* (GitHub), introduction.

All text in this lesson is original; the sources set the topic list.

</details>

<details>

<summary>Video script</summary>

Think about a library. Shelves. A catalogue. Librarians. A returns desk. And rules about who may borrow what. None of these parts is very clever on its own. But together, they do a job for people. That's a system.

A search box that answers questions about our company documents is a system too. And system design is deciding what its parts are, what each one is responsible for, how they talk to each other, and what happens when things go wrong, or get busy. It happens before building, and it keeps going alongside it.

A design answers a handful of questions. What must it do? How much of it: how many documents, how many people asking, how often things change? What are the parts? How do they talk: who calls whom, and what happens if one of them doesn't answer? And the most important one: what do we give up?

[ pause ]

That last question is the heart of it. Every design is a set of trade-offs. A trade-off is a choice where getting more of one good thing costs you some of another. Faster answers might mean slightly older data. Cheaper storage might mean slower search. Engineers have names for the common trade-offs, and most of this course is learning those names, and when each choice makes sense.

Here's something that surprises people. A design is not code. It's a description. Usually a short document and a few diagrams that people can read, question and agree on. The same design could be built in many languages, on many cloud providers. Code is just one way of building it. So you don't need to write code to design. The work is reasoning about parts, numbers and trade-offs, not typing instructions.

Why does it matter now? Because small systems hide their design. A spreadsheet on one laptop has a design, but nobody notices, because nothing is under pressure. A small system has slack, and the slack hides poor choices. Problems appear when a system grows. More data. More people. More parts. More ways to fail. System design is the craft of keeping a system working as it grows.

And decisions made early are expensive to change later. Where documents are stored. How they are split up. How often they are refreshed. Once thousands of documents and many tools depend on those choices, changing them is a project of its own.

There's another reason, and it's very current. AI tools can build parts quickly. An assistant will happily write a search service for you. But it won't decide whether you need one, what it must handle, or how it fits with everything else. That's the design question. And it's ours. So if someone tells you the design no longer matters because a machine can write the code, the answer is no. The assistant builds what it is asked for. Deciding what to ask for is still the work.

[ pause ]

Two more reasons are worth a moment. The first is shared vocabulary. When an engineer says "that store is eventually consistent", or "we need back pressure on ingestion", a team that knows the words can agree or push back in minutes, instead of days. You'll learn those words in this course.

The second is that most failures are design failures. Slow answers. Stale results. A system that falls over every Monday morning. These usually come from a missing part, or a wrong trade-off. Not from a typo in the code.

Our knowledge pipeline is a system in exactly this sense. Its job is to take what the company knows, scattered across documentation sites, wikis, tickets and files, and make it findable and answerable, for people and for tools. Even before any details, the same questions apply. What must it answer well, and for whom? How much: how many documents today, and in a year, and how many questions a day? What are the parts? Something to collect, clean, split, index, search and answer, and probably more. And what do we give up? For example, how out of date may an answer be after a document changes? A minute? An hour? A day?

[ pause ]

Now, a short exercise to make this concrete. Pick one system you use every day that isn't software. A coffee shop, a post office, a hospital reception. Give yourself ten minutes. Write its job in one sentence. List five to eight parts, people, places or things, and what each one does. Think of one moment when it gets busy, and what happens then. And find one trade-off it has made.

Take the coffee shop. It takes orders at the counter and calls out names. That's a little noisy, and sometimes confusing. But it's fast. It traded some calm for speed. What you should notice is that even a coffee shop has queues, roles, a way to cope with a rush, and choices that favour one thing over another. Those are exactly the ideas this course names for software: queues, components, load and trade-offs.

Finally, your first design note. In two or three sentences, write down what the job of our knowledge pipeline is, and who it's for. Put it at the top of your design document. It doesn't need to be perfect. You'll refine it all through the course.

Next: a method for answering those questions in a sensible order, the same way every time.

</details>
