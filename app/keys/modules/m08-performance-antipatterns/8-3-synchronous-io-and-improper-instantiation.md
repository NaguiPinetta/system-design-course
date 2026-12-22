# Key points · 8.3 Synchronous I/O and improper instantiation

## What this lesson covers
at: a worker that sits idle while it waits for a slow call
**Synchronous I/O** (a worker idle while it waits) and **improper instantiation** (setting up an expensive object again for every call): symptoms, causes, how to spot them and how to fix them.

## Waiters at the kitchen door
at: A café has three waiters.
Three waiters each stand at the kitchen door for a slow dish while new customers sit unserved. The kitchen isn't full; they're **waiting the wrong way**. A good waiter serves other tables until the bell.

## A notepad per order
at: they go out and buy a new notepad
The same café buys a new notepad for every order. Each is cheap and close, but it adds a minute to every order, and a hundred notepads a day.

## Blocking versus asynchronous
at: when the worker that makes it does nothing else
A **blocking** call leaves its worker idle until the reply. An **asynchronous** call frees it for other requests. Signs: an idle processor, yet requests queue and time out, and one slow service slows everything.

## Why waiting caps throughput
at: If a copy has 10 workers and each call waits 5 seconds
Blocking code is the simplest to write. But by **Little's law**, 10 workers each waiting 5 seconds finish at most **2 requests a second**, with the processor nearly idle.

## Async calls and timeouts
at: so one worker can have many calls in flight
Use **asynchronous** calls so one worker keeps many in flight. If the person doesn't need the result now, queue it. Give every call a **timeout** so a stuck call frees its worker.

## Not faster, just more at once
at: Asynchronous does not mean faster for one request.
The person still waits the full 5 seconds. What changes is **how many people** one copy serves at once. It doesn't raise outside limits: 20 allowed answers stay 20.

## Expensive objects made every time
at: means creating and setting it up in a program
**Instantiating** means creating an object. Connections, service clients, big lookup tables and loaded models are expensive. **Improper instantiation** creates one per request and throws it away, instead of sharing one.

## The cost of set-up per call
at: every call carries a fixed extra delay, even tiny ones
Every call carries a **fixed extra delay**. On a 100-millisecond round trip, a new connection can cost 200 milliseconds per call. Closing connections linger, so a busy service can run out of ports.

## Create once, pool connections
at: create expensive objects once, when the service starts
Create expensive objects **once** at start-up and reuse them. Use a **connection pool** that requests borrow and return. Check the docs: a few clients aren't safe to share at once.

## Why it matters
at: They cap a service far below its real capacity.
- They cap a service **far below its capacity**.
- More copies is an expensive fix.
- Invisible in testing; they show at the busy hour.
- The model call takes seconds, so waiting dominates.

## Blocking on the model call
at: Synchronous I/O on the model call.
8 workers blocking 5 seconds give **1.6 answers a second** per copy; 6 questions a second needs four copies with idle processors. Async lets one copy hold dozens, so the **provider's allowance** becomes the limit.

## Fetching pages one at a time
at: A document worker that fetches pages from a source one at a time
Fetching source pages one at a time takes hours instead of minutes. Fetch several at once, within the source's limits; **being polite** to the source matters more than speed.

## New clients and tokenizers
at: A question service that creates a new client
A new model client per question opens a new secure connection every time. Loading a large **tokenizer** per document, or reconnecting per chunk, is the same mistake. **Create once and share.**
