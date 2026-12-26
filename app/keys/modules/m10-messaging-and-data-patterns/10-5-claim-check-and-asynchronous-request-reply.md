# Key points · 10.5 Claim check and asynchronous request-reply

## What this lesson covers
at: the claim check (send a pointer to a large item
The **claim check** (send a pointer to a large item, not the item) and **asynchronous request-reply** (accept a long request at once, then the caller checks a status address): problem, solution, uses and diagram signs.

## Coat ticket and cleaner's receipt
at: At a theatre cloakroom, you do not carry your heavy coat
At the cloakroom you swap a heavy coat for a **small ticket**. At the dry cleaner's you leave a suit and **come back when it is ready**. One habit handles size, the other time.

## Queues want small notes
at: is built for many small notes, not large files
A **message queue** is built for many small notes. Big messages are refused, or make the queue slow and costly, and every consumer downloads the whole item.

## Send the ticket, not the coat
at: store the large item somewhere built for large items
Store the item in **object storage**. Send a small message with a **reference**: its name, size and a **hash**. The consumer fetches the item only when it needs it.

## When the claim check fits
at: items that are large or vary wildly in size
Use it for **large or wildly varying** items, messages passing steps where only some need the content, and content **too sensitive** to copy everywhere.

## When it does not
at: small messages, where a second store and a second read are pure cost
Not for small messages. Costs: a **deletion rule** (too early, a message points at nothing; never, storage grows forever), read permission for consumers, and writing the item **before** sending the message.

## Spot a claim check
at: a producer with two arrows, one to a store
A producer with arrows to a store ("put file") and a queue ("pointer"); a consumer reading the queue and the same store. A queue message labelled with **a path or id**, not content.

![A claim check: the large file goes to object storage; only a small pointer travels on the queue](../../.gitbook/assets/diagrams/m10-claim-check.png)

## Long requests break
at: some requests take minutes
A request waiting minutes risks a **timeout** somewhere on the way and ties up a server worker. If the connection drops, the caller **cannot tell** whether the work happened.

## 202 and a status address
at: split one long conversation into short ones
The service queues a job and replies at once: **202 Accepted** and a **status address** like `/jobs/5521`. The caller **polls** it: queued, running, failed or done, and where the result is.

## When to reply later
at: work that takes more than a few seconds
Use it for work taking **more than a few seconds**, callers that cannot receive a call back, and anywhere a dropped connection must not mean **lost or repeated work**.

## Costs and callbacks
at: fast requests, where extra round trips only add delay
Not for fast requests. Costs: job records, every status handled, clients polling too often, and a repeated start **running twice** unless safe to repeat. A **callback** saves polling; many designs offer both.

## Spot it, and pair them
at: a request arrow labelled "202 + status URL"
A "202 + status URL" arrow, a dashed "check status" arrow, and a shared **job record**. The patterns often pair: a large upload claimed by pointer, its processing answered with 202.

## Why it matters
at: Both keep the fast parts fast.
- **Fast parts stay fast.**
- **Failure is survivable:** refetch by pointer, re-ask the status.
- **Cheap early, painful to retrofit.**
- **Easy to overdo:** is the item too big, or the work too slow, for the simple way?

## Large source files by pointer
at: When the change detector finds a new 200-page manual
A 40 MB manual goes to object storage under a name **including its hash**; a small message points to it. A retrying worker gets exactly the same file. Keep originals **30 days** after replacement.

## Summarise this folder
at: A person picks a folder of 300 documents
The service checks access, queues the job and answers "202, check `/summaries/77`". The worker writes progress ("120 of 300"). If the person **closes the tab**, the job carries on.

## Two details
at: The status address checks permissions too
The status address **checks permissions**: guessing `/summaries/77` must not reveal someone else's summary. The same request sent twice after a timeout returns **the same job**.

## Questions for the team
at: Do any messages on our queues carry whole documents
Do messages carry **whole documents**? Do originals outlive the longest message wait? Which requests take more than a few seconds, and **what do they return** today?
