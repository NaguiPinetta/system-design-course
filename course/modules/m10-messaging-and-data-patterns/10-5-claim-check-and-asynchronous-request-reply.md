# Lesson 10.5 · Claim check and asynchronous request-reply

**Covers:** the claim check (send a pointer to a large item instead of the item) and asynchronous request-reply (accept a long request at once, then let the caller check a status address): the problem, the solution, when to use each, when not to, and how to spot them on a diagram. **Does not cover:** how queues work underneath (Lesson [7.1](../m07-asynchronism/7-1-message-queues.md)), the three ways a background job reports back in general (Lesson [7.4](../m07-asynchronism/7-4-background-jobs.md)), or giving outside callers direct, time-limited access to files (Lesson [10.6](10-6-valet-key-and-static-content-hosting.md)).

## 1 · The idea

At a theatre cloakroom, you do not carry your heavy coat to your seat. You hand it over and get a small numbered ticket. The ticket fits in a pocket, and anyone holding it can collect the coat later. At a dry cleaner's, something similar happens with time instead of size: you leave a suit, get a receipt, and come back when it is ready. Nobody stands at the counter for two days.

These two everyday habits are the two patterns of this lesson.

**Claim check.**

- *The problem:* a message queue (Lesson [7.1](../m07-asynchronism/7-1-message-queues.md)) is built for many small notes, not large files. Many queues refuse messages above a size limit; where big messages are allowed, they make the queue slow and costly, and every consumer must download the whole item even if it only wanted to know "something changed".
- *The solution:* store the large item somewhere built for large items, usually **object storage** (a store for whole files, read and written by name; Lesson [5.9](../m05-databases/5-9-choosing-a-store.md)). Then send a small message that carries only a **reference** to it, the "claim check": the file's name or address, plus a little metadata such as its size and a fingerprint of its content (a **hash**). The consumer reads the message, and fetches the item itself only if and when it needs it.
- *When to use it:* items that are large or vary wildly in size; messages that pass through several steps where only some need the content; content too sensitive to copy through every system a message touches.
- *When not to:* small messages, where a second store and a second read are pure cost. Even where it fits, it costs something: two places must stay in step, so you need a deletion rule (too early, and a delayed message points at nothing; never, and storage grows forever); consumers need permission to read the store; and the item must be written before the message is sent.
- *How to recognise it on a diagram:* a producer with two arrows, one to a store ("put file") and one to a queue ("pointer"), and a consumer with an arrow from the queue and another back to the same store ("get file"). If the message on the queue arrow is labelled with a path or an id rather than content, it is a claim check.

![A claim check: the large file goes to object storage; only a small pointer travels on the queue](../../.gitbook/assets/diagrams/m10-claim-check.png)

*The file takes the slow, roomy road; the message takes the fast, narrow one. The worker uses the pointer to fetch the file when it is ready to process it. Sizes are examples.*

**Asynchronous request-reply.**

- *The problem:* some requests take minutes. A web request that waits that long risks a timeout somewhere on the way (browser, load balancer, proxy) and ties up a server worker meanwhile (the busy front end of Lesson [8.1](../m08-performance-antipatterns/8-1-busy-database-and-busy-front-end.md)). If the connection drops, the caller cannot tell whether the work happened.
- *The solution:* split one long conversation into short ones. The caller sends the request. The service checks it, puts a job on a queue, and replies at once with **202 Accepted** (Lesson [1.3](../m01-how-computers-talk/1-3-http.md)) and a **status address**, for example `/jobs/5521`. The caller asks that address from time to time (**polling**). It answers "queued", "running", "failed" or "done", and when done, says where the result is. The reply can suggest how long to wait before asking again. Lesson [7.4](../m07-asynchronism/7-4-background-jobs.md) showed this for background jobs; the pattern offers the same shape on purpose to everyone who calls you.
- *When to use it:* work that takes more than a few seconds; callers that cannot receive a call back (a browser, a tool behind a firewall); anywhere a dropped connection should not mean lost or repeated work.
- *When not to:* fast requests, where extra round trips only add delay. Costs: job records to store and clean up; callers that must handle every status, including "failed" and "unknown job"; clients that poll too often; and a start request repeated after a timeout runs the job twice unless starting is safe to repeat (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)). When the caller can be reached, a **callback** saves the polling; many designs offer both.
- *How to recognise it on a diagram:* a request arrow labelled "202 + status URL", a dashed arrow back to the same service labelled "check status", and a job record in a store that both the worker and the status endpoint touch.

The two patterns often appear together. A large upload is stored and claimed by pointer; the request to process it is answered with 202 and a status address.

## 2 · Why it matters

- **Both keep the fast parts fast.** The queue stays a quick, small-message system; the service that answers people never holds a worker for minutes. Each part does the work it is built for.
- **Both make failure survivable.** A crashed worker fetches the file again by its pointer; a caller whose connection drops can still ask the status address.
- **Both are cheap to decide early and painful to retrofit,** because changing them touches every producer, consumer or client at once.
- **Both are easy to overdo.** The question is not "can we use this pattern?" but "is the item too big, or the work too slow, for the simple way?"

## 3 · In our pipeline

**Claim check for large source files.** When the change detector finds a new 200-page manual (say 40 MB as a file), it does not put the file on the job queue. It saves the original into object storage under a name that includes its hash, for example `sources/wiki/manual-ops/3f9a…pdf`, and then puts a small message on the queue: "document 812, source wiki, version 4, file at `sources/wiki/manual-ops/3f9a…pdf`, 40 MB, hash 3f9a…". The embedding worker fetches the file and processes it. A worker that retries after a crash gets exactly the same file, because the name includes the hash, and a second consumer such as the keyword indexer can use the same pointer. The rule to write down: original files stay for, say, 30 days after a newer version replaces them, longer than any message could wait.

**Asynchronous request-reply for "summarise this folder".** A person picks a folder of 300 documents and asks for a summary, which can take several minutes. The question service accepts the request, checks the person may read the folder, records a job in the metadata store, queues it, and answers at once: "202 Accepted, check `/summaries/77` (try again in 10 seconds)". The chat app shows "working on it" and checks the address. A summary worker writes progress ("120 of 300 documents") into the job record, then stores the summary and marks the job done. If the person closes the tab, the job carries on and the address still works later.

Two details matter. The status address checks permissions too: guessing `/summaries/77` must not reveal someone else's summary. And the same request sent twice after a timeout should return the same job, not start a second one.

Questions to bring to the team:

- Do any messages on our queues carry whole documents or large blobs of text today?
- How long do original files stay in storage, and is that longer than the longest a message can wait?
- Which requests from people or tools can take more than a few seconds, and what do they return today?

## 4 · Try it

Here are five situations. For each, decide: **claim check**, **asynchronous request-reply**, **both** or **neither**. Ten minutes.

1. A message says "document 5 changed"; the worker already knows where to find it.
2. A scanned contract of 80 MB must be processed by three different workers.
3. A person asks a question and gets an answer in about three seconds.
4. A tool asks the pipeline to re-index a whole source, which takes about an hour.
5. A person uploads a 500-page file and wants to ask about it once it is ready.

**What you should see:** (1) Neither: the message is already a small pointer in all but name. (2) Claim check: store the file once and send each worker a reference. (3) Neither: the person needs the answer now, and three seconds is fine as a single request. (4) Asynchronous request-reply: 202, a job address, polling or a callback. (5) Both: the upload goes to storage and is claimed by pointer, and the request to process it returns 202 and a status address. If you chose async request-reply for (3), you added a round trip to the one path where people are waiting.

## 5 · Check yourself

1. What does a claim check message carry? **A small reference to a large item kept in another store (its name or address, often with its size and hash), not the item itself.**
2. Name two costs of the claim check pattern. **A second store to run and keep in step, a deletion rule so pointers never outlive their files, and permission for consumers to read that store.**
3. What does the service return when it accepts a long request in asynchronous request-reply? **202 Accepted with a status address the caller can check, ideally with a suggested wait before asking again.**
4. When is asynchronous request-reply the wrong choice? **When the work is fast enough to answer in one request; the extra round trips only add delay and complexity.**
5. Why must starting an asynchronous job be safe to repeat? **A caller that times out may send the start request again; without that safety, the work runs twice.**

## 6 · Design note

In section 6 of your design document (deep dives), list every message type on the pipeline's queues with its typical and largest size, and mark any that carry content rather than a pointer. Then list every request that can take more than a few seconds and write what it returns today, and what it should return.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Claim-Check pattern" and "Asynchronous Request-Reply pattern".
- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns* (2003): the claim check as a messaging pattern.
- IETF, RFC 9110 "HTTP Semantics": the meaning of 202 Accepted.

All text and examples in this lesson are original. Numbers and file names are examples.

</details>

<details>

<summary>Video script</summary>

At a theatre, you don't carry your heavy coat to your seat. You hand it in at the cloakroom and get a small numbered ticket. The ticket fits in your pocket. Later, the ticket gets you the coat.

At the dry cleaner's, it's the same idea, but with time instead of size. You leave a suit, you get a receipt, and you come back when it's ready. Nobody stands at the counter for two days.

Those two habits are the two patterns in this lesson.

[ pause ]

The first is called the claim check.

Here's the problem. A message queue is built for lots of small notes. Not for big files. Many queues refuse messages over a certain size. And even where big messages are allowed, they make the queue slow and expensive. Every consumer has to download the whole thing, even if all it wanted to know was "something changed".

The solution is the cloakroom. Put the big item somewhere built for big items. Usually that's object storage, a store for whole files, read and written by name. Then send a small message that carries only a pointer to it. The file's name. Maybe its size, and a fingerprint of its content called a hash. That pointer is the claim check. The consumer reads the message, and fetches the file itself, when it's ready.

When should you use it? When items are large, or vary a lot in size. When a message passes several steps and only some of them need the content.

When not? When messages are small. Then a second store and a second read are pure cost. And even when it fits, there are costs. Two places now have to stay in step. You need a rule for deleting old files. Delete too early, and a slow message points at nothing. Never delete, and storage grows forever. And always write the file first, then send the message.

On a diagram, you'll see it as a producer with two arrows. One to a store, "put file". One to a queue, "pointer". And a consumer that reads the queue, then goes back to the same store.

[ pause ]

The second pattern is asynchronous request-reply.

The problem: some requests take minutes. Holding a web connection open that long is risky. Somewhere along the way, a browser, a proxy, a load balancer, something times out. Meanwhile a worker on the server sits tied up. And if the connection drops, the caller has no idea whether the work happened.

The solution is the dry cleaner's receipt. The caller sends the request. The service checks it, queues a job, and replies straight away. Status two oh two, accepted, plus a status address. Remember two oh two from lesson one point three. The caller asks that address now and then. Queued. Running. Failed. Or done, and here's where the result is. The reply can even say how long to wait before asking again.

Use it for work that takes more than a few seconds. Don't use it for fast requests. Two round trips are slower than one. And it has costs. Job records to store and clean up. Callers that must handle every status, including failed. And if a caller times out and sends the start request again, the job might run twice, unless starting it is safe to repeat.

On a diagram, look for a request arrow labelled two oh two plus status URL, and a dashed arrow back saying "check status".

[ pause ]

In our pipeline, both show up.

The change detector finds a new two-hundred-page manual. It doesn't put the file on the queue. It saves it to object storage, under a name that includes its hash. Then it queues a small message. Document eight twelve, version four, file at this address, this size, this hash. The worker fetches the file. If it crashes and retries, it gets exactly the same file. And the keyword indexer can use the same pointer.

Now imagine a person asks for a summary of a folder with three hundred documents. That takes minutes. So the service checks the person may read the folder, records a job, queues it, and answers at once. Two oh two, check this address, try again in ten seconds. The chat app shows "working on it". The worker writes progress as it goes. When it's done, the summary appears. Close the tab and come back later, and it's still there.

Two details. The status address checks permissions too. And sending the same request twice should give back the same job, not a second one.

For your design document, list every message type with its size, and every request that can take more than a few seconds.

Next: two patterns about handing out files. One lets people fetch a document directly, safely. The other serves the chat app itself.

</details>
