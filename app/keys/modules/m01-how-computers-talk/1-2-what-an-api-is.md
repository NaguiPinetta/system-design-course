# Key points · 1.2 What an API is

## What this lesson covers
at: what an API is, the contract it represents
What an **API** is, the contract behind it, why designers draw boundaries around APIs, **versioning**, and synchronous versus asynchronous calls.

## The agreed way to ask
at: is the agreed way one program asks another for something
An **API** lists what you can ask for, what to send, what comes back, and what happens when things go wrong. Like a **menu**: the kitchen can change as long as the menu stays the same.

## A contract with four parts
at: What can I ask for?
**Operations**, **inputs**, **outputs** and **errors**. The errors row is the one people forget. A good API says how it fails, so the caller can retry, show a message or give up.

## APIs draw the lines
at: APIs are where designs draw lines.
Each arrow is usually a call to an API. The API fixes **what one part may know** about another. The chat window needn't know which index retrieval uses, so retrieval can change freely.

## Change without breaking callers
at: Contracts are hard to change once people depend on them.
Rename an input and ten callers break. So APIs are **versioned**, and changes should be **backward compatible**: adding an optional input is safe; removing or renaming is not.

## Wait, or take a receipt
at: the caller asks and waits for the answer
**Synchronous**: the caller waits, like a search. **Asynchronous**: the caller gets a receipt and the result later, like re-indexing 10,000 documents. Choosing is part of the design.

## Outside APIs bring their limits
at: Some APIs are internal, between our own parts.
Outside services, like a model provider or a wiki, have their own contracts, **limits** (calls per minute) and **outages**. Our design has to live with them.

## Why APIs matter
at: APIs let parts change independently.
- Clean contracts let parts **change independently**.
- Requirements become concrete: the search API requires identity.
- Outside limits **cap our peak**.
- **Error handling is designed**, not added later.

## The pipeline's APIs
at: Our pipeline has at least these APIs, internal and external
Question API, search API, an **asynchronous** indexing API, and the source and model APIs we call. For each outside one, know its **limits**, its errors and what happens when it is slow or down.
