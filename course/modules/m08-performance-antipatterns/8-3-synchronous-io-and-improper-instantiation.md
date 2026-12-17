# Lesson 8.3 · Synchronous I/O and improper instantiation

**Covers:** synchronous I/O (a worker that sits idle while it waits for a slow call) and improper instantiation (setting up an expensive object, such as a connection, again for every call), for each the symptoms, why it happens, how to spot it in a design and how to fix it. **Does not cover:** queues and background jobs in depth ([Module 7](../m07-asynchronism/README.md)), connection set-up itself ([Lesson 1.4](../m01-how-computers-talk/1-4-tcp-and-udp.md), which first named improper instantiation), or timeouts and retries (Lesson 8.5 and Module 12).

## 1 · The idea

A café has three waiters. A customer orders a slow dish, and the waiter walks to the kitchen door and stands there for ten minutes until it is ready. Meanwhile, new customers sit unserved, because the other two waiters are standing at the kitchen door too. The kitchen is not full; the waiters are just waiting in the wrong way. A good waiter hands over the order and serves other tables until the bell rings.

The same café has another habit. Every time a waiter needs to write down an order, they go out and buy a new notepad. Each notepad is cheap and the shop is close, but it adds a minute to every order, and the shop starts to wonder why the café buys a hundred notepads a day.

**Synchronous I/O.** Inside a service, work is done by **workers** (often called threads): each can work on one thing at a time. A call is **synchronous**, or **blocking**, when the worker that makes it does nothing else until the reply comes back. It is **asynchronous** when the worker hands off the waiting and is free to serve other requests until the reply arrives.

- *Symptoms:* the service's processor is mostly idle, yet requests queue and time out; throughput stops rising at a modest number of requests in progress; adding copies helps only in proportion to the extra workers; everything slows when one outside service slows.
- *Why it happens:* blocking code is the simplest to write and to read: do this, wait, then do that. Many older libraries offer only the blocking form. And in testing, with a handful of requests, the waiting never fills the workers.
- *Why it hurts:* Little's law (Lesson 2.2) at work. If a copy has 10 workers and each call waits 5 seconds for the model, that copy can finish at most 2 requests a second, while its processor sits nearly idle.
- *How to fix it:* use **asynchronous** calls for slow I/O, so one worker can have many calls in flight and pick each up when its reply arrives. Most modern languages and libraries support this. Where the person does not need the result at once, go further and take the work off the request path entirely (accept, queue, answer later: Lesson 8.1 and Module 7). And give every call a **timeout**, so a stuck call releases its worker.

Asynchronous does not mean faster for one request. The person still waits the full 5 seconds for their answer. What changes is how many people one copy can serve at once while they all wait. It also does not raise outside limits: if the model provider allows 20 answers in progress, asynchronous calls let you reach 20 with fewer machines, not exceed 20.

**Improper instantiation.** **Instantiating** an object means creating and setting it up in a program. Some objects are cheap to create. Others are expensive: a connection to a database or a provider (a round trip or two to set up, plus encryption, as Lesson 1.4 showed), a client for an outside service, a large lookup table loaded from disk, a model loaded into memory. Improper instantiation is creating such an object again for every request, then throwing it away, when one could be created once and shared.

- *Symptoms:* every call carries a fixed extra delay, even tiny ones; the outside service sees a new connection for almost every request; under load, the service runs out of connections or network ports, or memory rises and falls in a saw-tooth; a provider may slow or refuse new connections.
- *Why it happens:* creating the object right where it is used is natural and looks tidy. And the cost is invisible with one request at a time.
- *Why it hurts:* the set-up cost is paid on every request instead of once. For a connection on a 100-millisecond round trip, that can be 200 milliseconds per call (Lesson 1.4). Worse, opened connections take time to fully close, so a busy service can exhaust the ports it can use.
- *How to fix it:* create expensive objects once, when the service starts, and reuse them. For connections, use a **connection pool**: a small set of open connections that requests borrow and return. Check the documentation: most clients for databases and outside services are designed to be shared, but a few are not safe to share between workers at the same moment, and those need a pool instead.

## 2 · Why it matters

- **They cap a service far below its real capacity.** The machines are not busy; they are waiting or setting up. You pay for capacity you cannot use.
- **Adding copies is an expensive fix.** Ten copies of a blocking service give ten times the workers, at ten times the price, to do work that one or two copies could do with asynchronous calls.
- **They are invisible in testing.** With one request at a time, both cost a few milliseconds. They show up at the busy hour.
- **Our pipeline is unusually exposed.** The model call takes seconds, not milliseconds, so time spent waiting on it dominates everything else (Lesson 1.1).

## 3 · In our pipeline

- **Synchronous I/O on the model call.** The question service's slowest step is waiting for the language model: seconds per answer. If each copy has, say, 8 workers and each blocks for 5 seconds, each copy finishes at most 1.6 answers a second. At 6 questions a second you would need four copies running at full stretch, with processors nearly idle. With asynchronous calls, one copy can keep dozens of answers in flight, and the limit becomes the provider's allowance (Lesson 4.5), where it belongs. Streaming the answer (sending text as it is written) fits naturally with this.
- **Synchronous I/O on the document path.** A document worker that fetches pages from a source one at a time, waiting for each, takes hours where it could take minutes. Fetching several at once, within the source's own limits, keeps the worker busy. Care is needed: being polite to the source matters more than speed.
- **Improper instantiation on the model and embedding calls.** A question service that creates a new client for the model provider on every question opens a new secure connection each time: an extra delay on every answer, and many more connections than the provider expects. Create the client once and share it.
- **Improper instantiation in the workers.** A chunking step that loads a large tokenizer (the table that counts and splits text into the units models use) for every document, or a worker that connects to the metadata store anew for every chunk.

Questions to bring to the team:

- Does the question service use asynchronous calls to the model provider? How many answers can one copy keep in progress?
- Are clients for the model, the embedding service, the index and the metadata store created once and shared, or per request?
- Do the document workers fetch from sources one page at a time?

## 4 · Try it

Use these example numbers. Ten minutes.

> Each copy of the question service has 8 workers. Each answer waits 5 seconds for the model. Opening a new connection to the model provider takes 200 ms. Busy hour: 6 questions a second. The provider allows 40 answers in progress.

1. With blocking calls, how many answers a second can one copy finish? How many copies for 6 a second?
2. With asynchronous calls, one copy can keep up to 100 calls in flight. What now limits the answer rate?
3. The service opens a new connection for every answer. How much time does that add to each answer, and to the total time spent across all answers in one busy hour?
4. Which fix would you make first, and why?

**What you should see:** (1) 8 ÷ 5 = 1.6 answers a second per copy; 6 ÷ 1.6 is about 3.75, so four copies at full stretch, more with headroom. (2) The provider's limit: 40 in progress ÷ 5 seconds = 8 answers a second. One or two copies can reach it. (3) 200 ms per answer; 6 × 3,600 = 21,600 answers × 0.2 s = 4,320 seconds, over an hour of people waiting in total for set-up alone, each hour. (4) Either is defensible. Reusing connections is usually the smaller change and helps every answer; asynchronous calls cut the number of copies. Saying which and why is the point.

## 5 · Check yourself

1. What makes a call synchronous? **The worker that makes it does nothing else until the reply comes back.**
2. Why can a service with idle processors still be the bottleneck? **Its workers are all blocked waiting for slow calls, so new requests queue even though there is little computing to do.**
3. Does asynchronous I/O make one answer faster? **No. Each person still waits the same time; one copy can serve many more people while they wait.**
4. What is improper instantiation? Give a pipeline example. **Creating an expensive object again for every request instead of once; for example, a new client and connection to the model provider for every question.**
5. What is a connection pool? **A small set of open connections, created once, that requests borrow and return instead of opening their own.**

## 6 · Design note

In section 6 of your design document (deep dives), for each outside call on the question path (model, embedding service, index, metadata store), write: does the caller block while waiting, how long the call usually takes, and whether the connection or client is created once or per request. Then write how many answers one copy of the question service can keep in progress.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Performance antipatterns for cloud applications" (overview), "Synchronous I/O antipattern" and "Improper Instantiation antipattern".
- roadmap.sh, System Design roadmap: "Performance Antipatterns" section, "Synchronous I/O" and "Improper Instantiation" nodes.
- Donne Martin, *The System Design Primer*: "Asynchronism", for taking work off the request path.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A café has three waiters. A customer orders a slow dish. The waiter walks to the kitchen door and stands there for ten minutes, waiting.

Meanwhile new customers sit unserved, because the other two waiters are standing at the kitchen door too. The kitchen isn't full. The waiters are just waiting in the wrong way. A good waiter hands over the order and serves other tables until the bell rings.

The same café has another habit. Every time a waiter needs to write an order, they go out and buy a new notepad. It's cheap, and the shop is close. But it adds a minute to every order.

Those are this lesson's two antipatterns.

[ pause ]

The first is synchronous I O. Inside a service, the work is done by workers. Each one handles one thing at a time. A call is synchronous, or blocking, when the worker that makes it does nothing else until the reply comes back. It's asynchronous when the worker hands off the waiting and serves other requests until the reply arrives.

What does blocking look like from outside? The service's processors are mostly idle. And yet requests queue up and time out. Throughput stops rising at a modest number of requests. And everything slows down when one outside service slows down.

Why does it happen? Blocking code is the simplest to write and read. Do this, wait, then do that. Some older libraries only offer the blocking kind. And in testing, a few requests never fill up the workers.

Here's why it hurts. Remember Little's law. Say a copy has eight workers, and each call waits five seconds for the model. That copy can finish at most one point six answers a second. And its processors sit nearly idle the whole time. To handle six questions a second, you'd need four copies working flat out, doing almost nothing.

The fix is asynchronous calls for slow I O. One worker can have many calls in flight, and picks each one up when its reply comes back. Where the person doesn't need the result straight away, go further and take the work off the request path, like we said in lesson eight point one. And give every call a timeout, so a stuck call lets its worker go.

Two honest warnings. Asynchronous doesn't make one answer faster. The person still waits five seconds. What changes is how many people one copy can serve while they all wait. And it doesn't raise outside limits. If the provider allows forty answers in progress, you reach forty with fewer machines. You don't get forty-one.

[ pause ]

The second antipattern is improper instantiation. We first met it in lesson one point four.

Creating an object in a program is called instantiating it. Some objects are cheap. Others are expensive. A connection to a database or a provider takes a round trip or two to set up, plus encryption. A client for an outside service. A big lookup table loaded from disk.

Improper instantiation means creating one of these again for every request, and then throwing it away, when you could create it once and share it.

You'll see a fixed extra delay on every call, even tiny ones. The outside service sees a new connection for nearly every request. And under load, the service can run out of connections, or of the network ports it uses to make them.

It happens because creating the object right where you use it looks tidy. Example code often does it to keep things short. And with one request at a time, the cost is invisible.

The fix: create expensive objects once, when the service starts, and reuse them. For connections, use a pool. A small set of open connections that requests borrow and give back. Check the documentation, though. A few clients aren't safe to share between workers at the same moment, and those need a pool.

[ pause ]

In our pipeline, the model call is where both bite. It takes seconds, not milliseconds. So a blocking question service wastes a lot of machines. With asynchronous calls, one copy can keep dozens of answers in flight, and the real limit becomes the provider's allowance. Which is where it belongs.

And if the question service creates a new client for every question, every answer pays a new secure connection. Say two hundred milliseconds. At six questions a second, over a busy hour, that adds up to more than an hour of people waiting, just for set-up.

The document workers have their versions. Fetching source pages one at a time, waiting for each. Or loading a big tokenizer for every single document.

For your design document, list each outside call on the question path. Does the caller block? How long does the call take? Is the connection made once, or every time?

Next: two antipatterns about sharing. One store for everything, and the neighbor who uses it all.

</details>
