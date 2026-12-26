# Key points · 1.1 Clients, servers and latency numbers

## What this lesson covers
at: what a client and a server are, what a request and a response are
Clients and servers, requests and responses, why **distance and hops** cost time, and the few **latency numbers** every designer keeps in mind.

## One asks, one answers
at: Almost every conversation between computers has the same shape.
The **client** asks; the **server** answers. A **request** is the question; a **response** is the answer, a confirmation or an error.

## Roles, not machines
at: Client and server are **roles, not machines.**
The same program can be a server to one part and a client to another. Retrieval serves the chat window and is a client of the index and the language model.

## Latency is mostly waiting
at: Every request takes time, and most of that time is waiting.
**Latency** is the total time from asking to having the answer. Users feel it, and it **adds up**: through five parts in a row, the user waits for all five.

## Waits differ by thousands
at: Nobody needs exact figures, but a designer should know the rough size
Kinds of wait differ by **factors of thousands**. A designer needs their rough size, not exact figures.

## The latency table
at: Read from the computer's memory
- Memory: about **100 nanoseconds**
- Same data centre round trip: about half a millisecond
- Between continents: about **150 milliseconds**
- A language model paragraph: **a few seconds**

## Scaled to human time
at: The right-hand column scales every time up
If one nanosecond became one second, reading memory is a quick errand, another continent takes years, and a language model takes **lifetimes**.

## Three lessons from the table
at: Memory is fast, disks are slower, networks are slower still.
- Keeping data close is the trick behind **caching**.
- **Distance matters**; money can't speed up light.
- The **language model dwarfs everything**: avoid unnecessary model calls.

## Every hop earns its place
at: is one request from one part to another
A **hop** is one request between parts, each with its own network time and chance of being slow. Fewer is not always better, but **every hop should earn its place**.

## Why latency matters
at: Latency is a user requirement.
- "Under five seconds" is a **latency budget**.
- If the model takes three seconds, 30 versus 10 ms of search is invisible.
- A part that waits on many is as fast as **the slowest**.
- A far-away model adds a tenth of a second per call.

## The question path chain
at: The question path is a chain of clients and servers.
Five hops: chat, embedding, index, model, return. In these example timings, the **answer step** takes seconds while the rest take milliseconds. Could some work move to the document path?
