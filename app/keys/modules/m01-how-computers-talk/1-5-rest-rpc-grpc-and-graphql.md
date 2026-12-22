# Key points · 1.5 REST, RPC, gRPC and GraphQL

## What this lesson covers
at: four common styles of API, how each organises requests
Four common **API styles**, how each organises requests, where each fits, and how to recognise them in documentation.

## Styles on top of HTTP
at: It does not say how to organise an API on top of it
HTTP doesn't say how to organise an API. A few **conventions** became common, each trading **simplicity, flexibility and speed** differently.

![Four API styles asking for the same information](../../.gitbook/assets/diagrams/m01-api-styles.png)

## REST: nouns and methods
at: organises an API around **resources**
**REST** gives each **resource** its own address and uses HTTP methods as verbs: GET, PUT or DELETE document 42.

## REST's strengths and weakness
at: REST is the most common style for public web APIs.
Easy to read, works with web tools, and GET responses can be **cached**. But real work isn't always nouns: actions end up as addresses like a reindex-jobs resource.

## RPC: call a function remotely
at: organises an API around **actions**
**RPC** is built around **actions**, like searchDocuments or reindexSource, called as if in your own program. Natural for a pipeline's action-shaped internal work.

## gRPC: fast and typed
at: is a widely used RPC framework
**gRPC** shares a precise description of every operation in advance and sends **compact binary**. Fast, strict, streams both ways. Mostly **service to service**, less for browsers.

## GraphQL: exactly the fields
at: offers a single address and a query language
**GraphQL** has one address. The client's query names exactly the fields it wants, across related things, and gets back that shape.

## GraphQL's gains and costs
at: This avoids two common REST problems
It avoids **over-fetching** and **under-fetching**. The cost: server complexity, guarding against expensive queries, and **harder caching**.

## Mix styles per boundary
at: A public REST API for people and partners
A common mix: public **REST**, **gRPC** inside, a queue for background work. The choice is **per boundary**, not per company.

## Why the style matters
at: You will read API documentation constantly.
- The style tells you how to read the docs.
- It **shapes performance** on a hot path.
- It shapes **who can call** it.
- **None is best**: state each choice and why.

## Styles in the pipeline
at: A reasonable starting point, to discuss rather than adopt
Question API: **REST** or plain HTTP with JSON, streamed. Internal calls: whatever products offer. Document path: a **queue**. Admin screens: GraphQL may help; REST is simpler if few.
