# Key points · 1.4 TCP and UDP

## What this lesson covers
at: what happens beneath HTTP, how TCP delivers data reliably and in order
What carries HTTP: how **TCP** delivers reliably and in order, how **UDP** trades reliability for speed, and what connection setup costs mean for design.

## Carrying packets
at: HTTP describes what the messages say.
Networks drop, delay or reorder data. **TCP** and **UDP** split data into **packets** sent to an address and a port. TCP is a **registered letter**: it arrives complete and in order, or you're told.

## How TCP keeps its promise
at: Before any data moves, client and server exchange three short messages
A **three-way handshake** costs one round trip first. Everything is numbered, acknowledged and resent if needed. TCP **backs off** when the network is busy.

## UDP: shouting across the room
at: is shouting across the room
**UDP** sends each packet alone: no connection, confirmation or resending. Some arrive late, out of order or never, but it is **lighter and faster**.

## When late is as bad as lost
at: When late is as bad as lost.
TCP for web pages, APIs and databases; UDP for live voice, video, games and DNS. In a video call a late packet is useless, so media **tolerates loss**. A missing piece of a document is unacceptable.

## Setting up costs round trips
at: Opening a TCP connection takes a round trip.
TCP plus HTTPS setup is about **two round trips**: 200 ms on a 100 ms link. So programs **reuse connections**. Opening one per call is the antipattern **improper instantiation**.

## Why it matters
at: Reliability has a price.
- TCP's guarantees cost round trips.
- **Connection reuse** is a quiet win.
- A call to a dead server can hang: every call needs a **timeout**.
- Knowing the protocol explains a product's behaviour.

## TCP in the pipeline
at: Almost everything in our pipeline uses TCP
**Reuse connections** to the model provider and index on the question path. Put **timeouts** on every hop, so a person sees a message within seconds. Streaming uses one long-lived connection.
