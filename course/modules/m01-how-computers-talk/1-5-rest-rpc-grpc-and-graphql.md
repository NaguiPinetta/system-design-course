# Lesson 1.5 · REST, RPC, gRPC and GraphQL

**Covers:** four common styles of API, how each organises requests, where each fits, and how to recognise them in documentation. **Does not cover:** asynchronous messaging between parts (queues and events, Module 7).

## 1 · The idea

HTTP (Lesson 1.3) gives programs a way to send requests. It does not say how to organise an API on top of it: what the addresses look like, what an operation is called, what comes back. A few styles have become common. They are conventions more than technologies, and each makes a different trade-off between simplicity, flexibility and speed.

![Four API styles asking for the same information](../../.gitbook/assets/diagrams/m01-api-styles.png)

*The same request, "the details of document 42", in four styles.*

**REST: things and actions on things.** REST (representational state transfer) organises an API around **resources**, the nouns of the system, each with its own address, and uses the HTTP methods as the verbs.

- `GET /documents/42` reads document 42.
- `PUT /documents/42` replaces it.
- `DELETE /documents/42` removes it.
- `GET /documents?source=wiki` lists the wiki's documents.

REST is the most common style for public web APIs. It is easy to read, it works with ordinary web tools, and its `GET` responses can be cached by browsers and caching layers (Module 6). Its weakness: real work does not always fit nouns. "Re-index everything from the wiki" is an action, and REST APIs end up with addresses like `POST /reindex-jobs` to express it.

**RPC: call a function over the network.** RPC (remote procedure call) organises an API around **actions**, the verbs: `searchDocuments`, `reindexSource`, `getDocument`. The caller asks the server to run a named operation with some inputs, as if calling a function in its own program. RPC is natural when the work is action-shaped, which much of a pipeline's internal work is.

**gRPC: fast, typed RPC between services.** gRPC is a widely used RPC framework. Both sides share a precise description of every operation and its inputs and outputs, written in advance, and messages travel in a compact binary format instead of readable text. It is fast, it catches mismatches early, and it supports streaming in both directions. It is mostly used between services inside a system, less for browsers or public APIs, because the binary format is not human-readable and needs special tools.

**GraphQL: ask for exactly the fields you want.** GraphQL offers a single address and a query language. The client writes a query describing exactly which fields it wants, across related things, and gets back exactly that shape.

```
{ document(id: 42) { title owner { name } chunks(first: 3) { text } } }
```

This avoids two common REST problems: **over-fetching** (getting a large record when you needed two fields) and **under-fetching** (needing several requests to collect related things). The cost is complexity on the server: it must handle any query shape efficiently, guard against very expensive queries, and caching is harder because every query can differ.

**Comparing them.**

| Style | Organised around | Strengths | Watch out for | Typical use |
|---|---|---|---|---|
| REST | Resources (nouns) | Simple, readable, cache-friendly | Actions that are not nouns; many round trips for related data | Public web APIs |
| RPC | Operations (verbs) | Natural for actions | Can grow into a long list of one-off operations | Internal services |
| gRPC | Typed operations | Fast, strict contracts, streaming | Not human-readable; harder from browsers | Service to service |
| GraphQL | A query over connected data | Exact fields, fewer round trips | Server complexity, costly queries, harder caching | Apps with varied screens |

**Most systems mix styles.** A public REST API for people and partners, gRPC between internal services, and a queue for background work is a common combination. The choice is per boundary, not per company.

## 2 · Why it matters

- **You will read API documentation constantly.** Recognising the style tells you how to read it: REST docs list resources, gRPC docs list services and messages, GraphQL docs show a schema.
- **The style shapes performance.** Many small REST calls where one GraphQL query would do, or a readable text format where a compact binary one would do, can cost real time on a hot path.
- **The style shapes who can use it.** A browser or a partner can call REST easily; gRPC needs more setup.
- **None is "best".** A design states which style each boundary uses and why, the same as any other trade-off.

## 3 · In our pipeline

A reasonable starting point, to discuss rather than adopt:

- **Question API (people and tools):** REST or plain HTTP with JSON, because every tool can call it. Streaming the answer as it is written.
- **Internal calls on the question path** (retrieval to index, retrieval to embeddings): whatever the chosen products offer; many vector databases and model providers offer both REST and gRPC.
- **Document path:** action-shaped ("process this changed document"), and better served by a queue than by direct calls; Module 7 returns to it.
- **Admin and reporting screens:** if they need to combine many related things (sources, documents, chunks, processing history), GraphQL can be convenient; REST is simpler if the screens are few.

## 4 · Try it

Find the API documentation of a product you use (a vector database, a wiki, a ticket system, a model provider; most publish theirs). In ten minutes:

1. Decide which style it uses. Look for clues: resource addresses and HTTP methods (REST), operation names (RPC), `.proto` files (gRPC), a schema and queries (GraphQL).
2. Find how it reports errors and what its rate limits are.
3. Find one operation our pipeline would need, and write its inputs and outputs.

**What you should see:** most public APIs are REST-like, often with a few action-shaped endpoints; some also offer gRPC for speed. Rate limits and error formats are usually documented on a page of their own, which designers should always read.

## 5 · Check yourself

1. In REST, what is an API organised around? **Resources (nouns), each with an address, with HTTP methods as the actions.**
2. What problem does GraphQL solve, and what does it cost? **It lets clients ask for exactly the fields they need in one request, avoiding over- and under-fetching; it costs server complexity, protection against expensive queries, and harder caching.**
3. Why is gRPC mostly used between internal services? **Its compact binary format and shared contracts make it fast and strict, but it is harder to call from browsers and not human-readable.**
4. Must a system pick one style? **No. Most use different styles at different boundaries.**

## 6 · Design note

For each boundary in our pipeline (question API, retrieval to index, retrieval to model, document path, admin screens), write the style you would propose and one reason. Mark the ones that depend on products not yet chosen.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "REST", "RPC", "gRPC" and "GraphQL" nodes.
- Roy Fielding, *Architectural Styles and the Design of Network-based Software Architectures* (2000), chapter 5, the origin of REST.
- grpc.io and graphql.org official documentation.

All text and diagrams in this lesson are original.

</details>

<details>

<summary>Video script</summary>

HTTP lets programs send requests. But it doesn't say how to organise an API on top of it. What should the addresses look like? What should an operation be called? What comes back? Over the years, a few styles have become common. They're conventions more than technologies, and each one trades simplicity, flexibility and speed differently. Let's meet four.

The first is REST. REST organises everything around things. Nouns. Each thing gets an address, like "documents, forty-two". And the HTTP methods are the verbs. Get it to read it. Put to replace it. Delete to remove it. Ask for "documents from the wiki", and you get a list.

REST is the most common style for public APIs. It's easy to read, it works with ordinary web tools, and its answers to "get" can be cached. Its weak spot: not all work is a noun. "Re-index the whole wiki" is an action. So REST APIs end up inventing nouns like "re-index jobs" to express it.

The second style is RPC. Remote procedure call. Instead of nouns, it's organised around actions. Search documents. Re-index source. Get document. The caller asks the server to run a named operation, as if calling a function in its own program. It fits naturally when the work is action-shaped, and a lot of a pipeline's internal work is. The thing to watch: it can slowly grow into a long list of one-off operations.

The third is gRPC, a popular way of doing RPC fast. Both sides agree, in advance, on a precise description of every operation and every message. The messages travel in a compact binary form instead of readable text. So it's quick, it catches mismatches early, and it can stream data both ways. The trade-off: people can't read it, and browsers can't call it easily. So you mostly find it between services inside a system.

[ pause ]

The fourth is GraphQL. One address, and a small query language. The client describes exactly which fields it wants. The title of document forty-two. Its owner's name. Its first three chunks. And it gets back exactly that, in one request.

That solves two everyday annoyances. The first is called over-fetching: getting a huge record when you only needed two fields. The second is under-fetching: needing five requests to gather things that belong together. The price is paid on the server. It has to handle any shape of question efficiently, guard against very expensive ones, and caching gets harder, because every query can be different.

So which one is best? None of them. Most real systems mix them. A public REST API for people and partners. gRPC between internal services. A queue for background work. The choice is made per boundary, not per company. And a good design says which style each boundary uses, and why, just like any other trade-off.

The style matters in practice, for two reasons. It shapes performance: many small REST calls where one GraphQL query would do, or readable text where a compact binary format would do, can cost real time on a busy path. And it shapes who can use your API. A browser or a partner can call REST easily. gRPC needs more setup.

[ pause ]

When you read API documentation, and you'll read a lot of it, the style tells you how to read it. Resources and methods? REST. A list of operations? RPC. Files describing services and messages? gRPC. A schema and queries? GraphQL.

Here's a ten-minute exercise. Find the API documentation of a product you use. A vector database, a wiki, a ticket system, or a model provider. Most publish theirs. Decide which style it uses, from those clues. Then find two things: how it reports errors, and what its rate limits are. And finally, find one operation our pipeline would need, and write down its inputs and outputs.

What you'll usually find is that public APIs are REST-like, often with a few action-shaped addresses mixed in. Some also offer gRPC for speed. And the rate limits and error formats usually sit on a page of their own. Always read that page.

[ pause ]

For our pipeline, here's a reasonable starting point. Something to discuss, not to adopt. For the question API, the one people and tools use, a simple HTTP API with JSON, because every tool can call it. And stream the answer as it's written.

For the internal calls on the question path, like retrieval to the index, or retrieval to the embedding service, use whatever the chosen products offer. Many vector databases and model providers offer both REST and gRPC.

The document path is action-shaped. "Process this changed document." That's better served by a queue than by direct calls, and we'll design it properly in Module 7.

And for admin and reporting screens, if they need to pull together many related things, sources, documents, chunks and processing history, GraphQL can be convenient. If there are only a few screens, REST is simpler.

That's your design note. For each boundary in our pipeline, write the style you'd propose, and one reason. And mark the ones that depend on products we haven't chosen yet.

Next: before any of these calls can happen, a program has to find the server. That's DNS.

</details>
