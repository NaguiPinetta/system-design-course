# Key points · 4.2 Load balancers

## What this lesson covers
at: what a load balancer does, health checks, why one entry point
What a **load balancer** does, health checks, why one entry point helps with failures and releases, its own risk as a single point of failure, and where the pipeline needs one.

## The person at the bank entrance
at: Imagine a bank with one cashier.
On payday the bank opens four more windows, and someone at the entrance says "window three is free". That person is the **load balancer**.

## One address, many copies
at: is the part that sits in front of those copies
When one copy can't keep up, run several. The **load balancer** receives every request and passes it to a copy. Callers see **one address**. A copy failing its health check gets no traffic.

![A load balancer spreads questions over identical copies and stops sending to a copy that fails its health check](../../.gitbook/assets/diagrams/m04-load-balancer.png)

## Three jobs
at: Each request goes to one copy, chosen by a rule
- **Spread the work** by a rule.
- **Watch the copies** with a **health check**, such as `/health`; failing copies leave the list.
- **Give one stable address**, so copies change freely behind it.

## The gap before removal
at: Health checks are what make copies useful in a failure.
Between a crash and enough failed checks, some requests still fail. Check every 2 seconds, require 2 failures: about **2 to 4 seconds**. Shorter reacts faster but may throw out a briefly slow copy.

## What a health check tests
at: A good health check tests what matters.
"Running" is weak. "Running and can reach the index" is stronger, but if the index fails, **every copy fails at once** and all are removed. What to test is a design decision.

## Passive checks
at: Some load balancers also watch real traffic
**Passive** checking backs off from a copy that returns errors on real requests, without waiting for the next **active** check.

## The balancer can fail
at: The load balancer can itself fail.
One load balancer is a **single point of failure**. Use a pair, one active and one ready, or both active. Cloud load balancers come built this way.

## Rolling updates
at: Releases get easier too.
Update one copy at a time: take it off the list, update, check, put it back. People keep getting answers. This is a **rolling update**.

## Grow, survive, hide
at: It is how a service grows past one machine.
Without something to spread requests, more copies are useless. With health checks, a crash costs **seconds of errors, not an outage**. People call one address while the team changes what is behind it.

## It moves the risk
at: It moves the risk.
The load balancer becomes the part that **must not fail**. That is a good trade only if it is built to fail over.

## The question service needs one
at: (the part that receives a question, retrieves chunks
The **question service** is the obvious place: several copies share the load, and one crashing must not stop answers. The chat app's files may sit behind it or come from a CDN.

## What doesn't need one
at: The document path usually does not need one.
Document workers take jobs from a **queue**, which spreads work by itself. The index and model provider are shared by all copies, so adding copies **adds no capacity** there.

## Questions for the team
at: If one copy of the question service crashed during the busiest hour
If a question service copy crashed at peak, how long would errors last? Should the health check test the index and model? Who runs the load balancer, and does it have a partner?
