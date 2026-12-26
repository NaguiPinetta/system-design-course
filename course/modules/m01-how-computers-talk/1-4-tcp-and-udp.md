# Lesson 1.4 · TCP and UDP

**Covers:** what happens beneath HTTP, how TCP delivers data reliably and in order (connections, the handshake, acknowledgements, retransmission), how UDP trades reliability for speed, and what connection setup costs mean for design. **Does not cover:** how the server's address is found in the first place (DNS, Lesson 1.6).

## 1 · The idea

HTTP describes what the messages say. Something else has to carry them across the network, which is made of many links and routers, any of which can drop, delay or reorder pieces of data. Two protocols do most of that carrying: **TCP** and **UDP**. Both split data into small **packets** and send them to an **address** (where the machine is) and a **port** (which program on that machine).

Think of the difference as a registered letter service against shouting across a crowded room.

**TCP (Transmission Control Protocol)** is the registered letter service. It guarantees that what you send arrives, complete, in the order you sent it, or that you find out it could not be delivered.

- **It opens a connection first.** Before any data moves, client and server exchange three short messages, often called the **three-way handshake**: "can we talk?", "yes, can we talk?", "yes". That costs one round trip before the first byte of real data.
- **It numbers and confirms everything.** Every piece of data is numbered; the receiver sends back acknowledgements; anything not acknowledged in time is sent again. The receiver puts the pieces back in order.
- **It slows down when the network is busy.** TCP watches for lost packets and backs off, so that many connections can share a network without collapsing it.

**UDP (User Datagram Protocol)** is shouting across the room. Each packet is sent on its own, with no connection, no confirmation and no resending. Some arrive late, some arrive out of order, some never arrive. In exchange there is no handshake and no waiting for lost pieces, so it is lighter and faster.

| | TCP | UDP |
|---|---|---|
| Connection first | Yes, a handshake | No |
| Delivery | Guaranteed, or you are told it failed | Best effort |
| Order | Kept | Not kept |
| Overhead | Higher | Lower |
| Typical uses | Web pages, APIs, file transfer, databases, email | Live voice and video, games, DNS lookups |

**When late is as bad as lost.** In a video call, a packet that arrives half a second late is useless; the moment has passed. Waiting for it to be resent would freeze the picture. So real-time media prefers UDP and tolerates a little loss. For an API answer or a document, a missing piece is unacceptable, so TCP's guarantees are worth their cost. (A newer version of HTTP, HTTP/3, runs over a protocol called QUIC, which is built on UDP but adds its own reliability. You will see the name; the trade-offs above still explain it.)

**Setting up connections costs time.** Opening a TCP connection takes a round trip. Setting up the encryption for HTTPS takes about one more. On a link with a 100-millisecond round trip, a client can spend 200 milliseconds before sending its first request. That is why programs **reuse connections**: they keep a connection open and send many requests through it, instead of opening a new one each time. Most HTTP tools do this automatically, but a design that opens a fresh connection for every small call can be slow for reasons nobody sees in the diagram. Module 8 names this antipattern improper instantiation.

## 2 · Why it matters

- **Reliability has a price.** TCP's guarantees cost round trips and bookkeeping. Usually worth it, but it explains why far-away services feel slow.
- **Connection reuse is a quiet performance win.** Many "the API is slow" problems are really "we open a new connection every time".
- **Timeouts are a design choice.** Because TCP keeps retrying under the hood, a call to a dead server can hang for a long time unless the caller sets a **timeout**. Every call in a design should have one.
- **You will meet both in vendor documentation.** Knowing which one a product uses explains its behaviour: why a streaming service tolerates glitches, why a database connection pool exists.

## 3 · In our pipeline

Almost everything in our pipeline uses TCP: HTTP APIs, database and index connections, calls to the model provider. Practical consequences:

- **Connection reuse** to the model provider and to the index matters on the question path, where every round trip adds to the person's wait.
- **Timeouts** belong on every hop of the question path. If the model provider stops answering, a person should see a clear message within seconds, not a spinner for minutes.
- **Streaming answers** (sending text as the model writes it) works over one long-lived connection, which is another reason to understand that connections are kept open, not reopened.

## 4 · Try it

Open a terminal (Terminal on macOS, PowerShell on Windows) and run a ping to a well-known site, for example `ping -c 5 example.com` on macOS or `ping example.com` on Windows.

1. Read the round-trip times. That is the minimum cost of one exchange with that server.
2. Multiply by three: roughly the cost of a TCP handshake, encryption setup and one request, before any processing.

**What you should see:** round trips of a few milliseconds to a nearby server, and tens to hundreds to a distant one. Three of them is already noticeable, which is why connections are reused. (Some networks block ping; if you see no replies, that is the network, not you.)

## 5 · Check yourself

1. What does TCP guarantee that UDP does not? **Delivery of all data in the right order, or an error saying it failed.**
2. Why does live video often use UDP? **A late packet is as useless as a lost one, and waiting for resends would freeze the picture; a little loss is better than delay.**
3. How many round trips does it take before the first byte of an HTTPS request is sent on a new connection? **About two: one for the TCP handshake and roughly one for the encryption setup.**
4. Why should every call have a timeout? **Without one, a call to a server that stopped answering can hang for a long time, holding up everything that waits for it.**

## 6 · Design note

For the question path, write a timeout for each hop and a total budget for the whole question, for example "model call: give up after 20 seconds; whole question: answer or apologise within 25". The numbers are proposals for the team, not facts; label them that way.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "TCP" and "UDP" nodes.
- Ilya Grigorik, *High Performance Browser Networking* (free online), chapters on TCP, UDP and TLS.

All text in this lesson is original.

</details>

<details>

<summary>Video script</summary>

HTTP decides what a message says. But something has to carry that message across the network. And the network is messy. It's made of many links and routers, and any of them can drop a piece of data, delay it, or deliver it out of order.

Two protocols do most of the carrying. TCP, and UDP. Both break data into small packets and send them to an address, which is the machine, and a port, which is the program on that machine.

Think of TCP as a registered letter service. And UDP as shouting across a crowded room.

TCP first opens a connection. Client and server exchange three short messages. Can we talk? Yes, can we talk? Yes. That's called the handshake, and it costs one full round trip before any real data moves.

Then TCP numbers every piece it sends. The receiver confirms what it got. Anything not confirmed in time is sent again. And at the other end, the pieces are put back in order. What you sent is what arrives. Complete, and in order. Or you're told it failed.

TCP is also polite. It watches for lost packets, and when the network looks busy, it slows down. That way, many connections can share the same network without it collapsing.

UDP doesn't bother with any of that. No connection. No confirmation. No resending. Each packet is on its own. Some arrive late, some out of order, some never. In exchange, there's no handshake and no waiting for lost pieces, so it's lighter and faster.

[ pause ]

So why would anyone choose the unreliable one? Because sometimes late is as bad as lost. In a video call, a piece of picture that arrives half a second late is useless. The moment's gone. Waiting for it would freeze the screen. So live voice, video and games often use UDP, and accept a little loss. So do the quick lookups that find a server's address, which we'll meet in a couple of lessons.

For an API answer, or a document, a missing piece is not acceptable. So web pages, APIs, file transfers, databases and email all use TCP. Its guarantees are worth their cost.

You may also see the name HTTP three, which runs over a newer protocol called QUIC. QUIC is built on UDP, but it adds its own reliability on top. The same trade-off explains it.

Here's the design lesson hiding in all this. Reliability has a price. Opening a connection costs time. One round trip for the handshake. Roughly another one to set up the encryption for HTTPS. If the server is a hundred milliseconds away, that's two hundred milliseconds gone before you've even asked your question. That's part of why far-away services feel slow.

That's why good programs reuse connections. They open one, keep it open, and send many requests through it. Most tools do this for you. But a design that opens a fresh connection for every small call can be slow, for reasons no diagram will show you. Many "the API is slow" problems are really "we open a new connection every time". Module eight has a name for this mistake: improper instantiation.

[ pause ]

One more thing. Because TCP keeps trying under the hood, a call to a server that has died can just hang. For a long time. And everything waiting on that call hangs with it. So every call needs a timeout. A point where the caller gives up and does something sensible instead.

What does this mean for our pipeline? Almost everything in it uses TCP. The HTTP APIs, the connections to the database and the index, and the calls to the model provider.

So connection reuse matters on the question path, especially to the model provider and the index, because every extra round trip adds to the person's wait. Timeouts belong on every hop. If the model provider stops answering, a person should see a clear message within seconds, not a spinner for minutes. And streaming answers, where text arrives as the model writes it, happens over one long-lived connection. Another reason to think of connections as things we keep open, not things we reopen.

[ pause ]

You can measure the cost of a round trip yourself. Open a terminal, Terminal on a Mac or PowerShell on Windows, and ping a well-known site, like example dot com. Read the round-trip times it reports. That's the minimum cost of one exchange with that server. Now multiply by three. That's roughly the handshake, the encryption setup, and one request, before the server has done any work at all.

You'll probably see a few milliseconds to a nearby server, and tens or hundreds to a distant one. Three of those is already noticeable. And if you get no replies at all, don't worry. Some networks block ping. That's the network, not you.

For your design note, write a timeout for each hop on the question path, and a total budget for the whole question. For example: give up on the model call after twenty seconds, and answer or apologise within twenty-five. Those numbers are just examples. Yours are proposals for the team, not facts, so label them that way.

Next: how APIs are organised on top of all this. Four common styles: REST, RPC, gRPC and GraphQL.

</details>
