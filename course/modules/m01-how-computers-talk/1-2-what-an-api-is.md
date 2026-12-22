# Lesson 1.2 · What an API is

**Covers:** what an API is, the contract it represents (inputs, outputs, errors), why designers draw boundaries around APIs, versioning and backward compatibility, and synchronous versus asynchronous calls. **Does not cover:** the transport underneath (HTTP, Lesson 1.3) or the different API styles (Lesson 1.5).

## 1 · The idea

An **API** (application programming interface) is the agreed way one program asks another for something. It lists what you can ask for, what you must send, what you get back, and what happens when something goes wrong.

A restaurant menu is a fair comparison. The menu tells you what you can order and what each dish contains. You do not walk into the kitchen or tell the cook how to chop onions. The kitchen can change its staff, its ovens and its suppliers, and as long as the menu stays the same, customers do not notice. The menu is the contract between the dining room and the kitchen.

**An API is a contract with four parts.**

| Part | Question it answers | Example: a search API |
|---|---|---|
| Operations | What can I ask for? | "search" |
| Inputs | What must I send? | the question text, the user's identity, how many results |
| Outputs | What do I get back? | a list of passages, each with text, source link and score |
| Errors | What can go wrong, and how will I know? | "not allowed", "index unavailable, try later", "question too long" |

The errors row is the one people forget. A good API says clearly how it fails, so the caller can react: retry later, show a message, or give up.

**APIs are where designs draw lines.** Each box in a container diagram usually offers one or more APIs, and each arrow is usually a call to one. Drawing the API between two parts is a design decision: it fixes what one part may know about the other. If the chat window calls a retrieval API that takes "question and user", the chat window does not need to know whether the search uses a vector index, a keyword index or both. The retrieval team can change that freely.

**Contracts are hard to change once people depend on them.** If ten tools call your search API and you rename an input, all ten break. That is why APIs are **versioned** ("version 2 of the search API") and why designers try to make changes **backward compatible**: adding an optional new input is safe; removing or renaming one is not. A rule of thumb used across the industry: be strict about what you send, and tolerant about what you accept.

**Synchronous and asynchronous calls.** An API call can work in two ways:

- **Synchronous:** the caller asks and waits for the answer. "Search for this question" usually works this way. Simple, but the caller is stuck until the answer arrives.
- **Asynchronous:** the caller hands over the work and gets a receipt right away; the result comes later, through another call, a notification, or by checking back. "Re-index these 10,000 documents" should work this way: nobody wants to wait an hour on an open connection.

Module 7 is about the second kind. For now, the point is that choosing between them is part of designing the API.

**APIs inside and outside.** Some APIs are internal, between our own parts. Others belong to outside services we depend on: a language model provider, a wiki's export interface, a ticket system. Outside APIs come with their own contracts, limits (for example, a maximum number of calls per minute) and outages, and our design has to live with them.

## 2 · Why it matters

- **APIs let parts change independently.** A clean contract means the team behind one part can rebuild it without breaking the others.
- **APIs are where requirements become concrete.** "People only see documents they may see" turns into "the search API requires the user's identity and filters by it".
- **Outside APIs set limits you do not control.** If the model provider allows a certain number of requests per minute, that number caps our pipeline's peak, whatever else we build.
- **Error handling is designed, not added later.** Deciding what a caller does when the index is down is part of the design, and the API's error list is where that decision starts.

## 3 · In our pipeline

Our pipeline has at least these APIs, internal and external:

- **Question API** offered to people and tools: question and identity in, answer with sources out.
- **Search API** inside the pipeline: question and identity in, ranked passages out.
- **Indexing API** for the document path: "this document changed" in, receipt out; asynchronous.
- **Source APIs** we call: export or change feeds from the wiki, docs site and ticket system.
- **Model APIs** we call: embeddings and answer generation, probably from an outside provider.

For each external one, the team should know: its limits, how it reports errors, and what happens to our pipeline when it is slow or down.

## 4 · Try it

Pick one of the APIs above, for example the search API, and write its contract on half a page using the four-part table: operations, inputs, outputs, errors. Then answer two questions:

1. Which input would be hardest to remove later, if many tools came to depend on it?
2. Which error must every caller handle, and what should they do?

**What you should see:** writing the error list forces real design decisions ("if the user's identity is missing, refuse, do not search everything"). That is the value of thinking in contracts.

## 5 · Check yourself

1. What are the four parts of an API contract? **Operations, inputs, outputs and errors.**
2. Is adding a new optional input to an API usually safe? **Yes. Existing callers ignore it. Removing or renaming an input is what breaks callers.**
3. When should an API call be asynchronous? **When the work takes long, so the caller gets a receipt now and the result later, for example re-indexing many documents.**
4. Why does the chat window not need to know whether search uses a vector or a keyword index? **Because the retrieval API hides how search works; the chat window only depends on the contract.**

## 6 · Design note

Write the contract of our question API (the one people and tools use) in the four-part table, in your design document. Mark every input or output you are unsure of; they are decisions for the team.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: communication nodes.
- Jon Postel, RFC 761 (1980), the source of the robustness principle ("be conservative in what you send, liberal in what you accept"), quoted here in paraphrase.

All text in this lesson is original.

</details>

<details>

<summary>Video script</summary>

When one program needs something from another, it doesn't reach inside and help itself. It asks, in an agreed way. That agreed way is called an API, short for application programming interface.

Think of a restaurant menu. It tells you what you can order and what comes in each dish. You don't walk into the kitchen and tell the cook how to chop onions. And the kitchen can change its cooks, its ovens, its suppliers, and as long as the menu stays the same, you never notice.

An API is that menu. A contract between two programs.

Every contract has four parts. The operations: what can I ask for? The inputs: what must I send? The outputs: what comes back? And the errors: what can go wrong, and how will I know?

Take a search API. The operation is "search". The inputs are the question, who is asking, and how many results you want. The output is a list of passages, each with its text, a link to its source, and a score. And the errors? "You're not allowed." "The index is down, try later." "The question is too long."

That last part, the errors, is the one people forget. A good API says clearly how it fails, so the caller knows what to do next. Retry later. Show a message. Or give up. And that decision isn't something you bolt on at the end. Deciding what a caller does when the index is down is part of the design, and the error list is where it starts.

[ pause ]

APIs are where designs draw lines. Each box in a container diagram usually offers one or more APIs, and each arrow is usually a call to one. If the chat window just sends a question and a user to the retrieval API, it doesn't need to know how the search works inside. Vector index, keyword index, or both. The team behind retrieval can switch indexes, add keyword search, change everything, and the chat window never breaks. That's the big benefit: parts can change independently.

APIs are also where requirements become concrete. "People only see documents they're allowed to see" sounds like a principle. In an API, it becomes: the search API requires the user's identity, and filters by it.

But once many programs depend on a contract, it's hard to change. Say ten tools call your search API, and you rename one input. All ten break. That's why APIs get version numbers, like "version two of the search API". And it's why designers prefer changes that are backward compatible. Adding an optional input is safe, because existing callers simply ignore it. Removing or renaming one is not. There's an old rule of thumb for this: be strict about what you send, and tolerant about what you accept.

One more distinction. Some calls are synchronous: you ask, and you wait for the answer. A search works like that. It's simple, but the caller is stuck until the answer arrives. Others are asynchronous: you hand over the work, you get a receipt straight away, and the result comes later. Through another call, a notification, or by checking back. "Re-index ten thousand documents" should work like that. Nobody wants to wait an hour on an open line. Module seven is all about that second kind. For now, just remember that choosing between them is part of designing the API.

[ pause ]

Our pipeline is full of APIs. Let's name them. There's the question API, which we offer to people and tools: a question and an identity go in, an answer with sources comes out. Inside the pipeline, there's the search API: question and identity in, ranked passages out. On the document path, there's an indexing API: "this document changed" goes in, and a receipt comes back. That one is asynchronous.

Then there are the ones we depend on. The source APIs: export or change feeds from the wiki, the docs site and the ticket system. And the model APIs, for embeddings and for writing answers, probably from an outside provider.

The outside ones come with their own contracts, their own limits and their own outages, and our design has to live with them. For example, if a model provider allows only a certain number of calls per minute, that number caps our pipeline's busiest moment, whatever else we build. So for each outside API, the team should know three things. Its limits. How it reports errors. And what happens to our pipeline when it's slow or down.

[ pause ]

Here's an exercise. Pick one of those APIs, say the search API, and write its contract on half a page, in the four parts. Then ask yourself two things. Which input would be hardest to remove later, once many tools depend on it? And which error must every caller handle, and what should they do?

What you'll find is that writing the error list forces real decisions. For example: if the user's identity is missing, refuse. Don't search everything. That is the value of thinking in contracts.

For your design note, write the contract of our question API, the one people and tools use, in those four parts. Mark every input or output you're unsure of. The places where you hesitate are the decisions the team still has to make.

Next: the language most of these APIs speak on the web. HTTP.

</details>
