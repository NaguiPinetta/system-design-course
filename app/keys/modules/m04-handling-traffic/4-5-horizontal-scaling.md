# Key points · 4.5 Horizontal scaling

## What this lesson covers
at: vertical and horizontal scaling and what each costs
Vertical and horizontal scaling, why scaling out needs **stateless** services, where state goes, autoscaling, and the hard parts: the **index** and the **model provider's limits**.

## A bigger truck or more trucks
at: A food truck is selling out every lunchtime.
A bigger truck is simpler. More trucks can grow almost without limit and survive one breaking down, but orders must be spread and every truck needs the **same recipes**.

## Up or out
at: means giving one machine more power
**Vertical:** a bigger machine. No design change, but a ceiling, steep prices and a single point of failure.

**Horizontal:** more copies behind a load balancer. No ceiling, survives failures, but copies must be interchangeable.

## Neither is right
at: Neither is "right".
**Vertical** is often the cheapest first step, fine for a small or hard-to-copy part. **Horizontal** is how services survive large or unpredictable traffic.

## Stateless copies
at: Lesson 1.3 introduced the idea that HTTP is
A **stateless** service keeps nothing about a person in a copy's memory between requests. Any copy answers any request, and a dying copy takes nothing with it. **Stateful** services force sticky sessions.

## Where state goes
at: State does not disappear; it moves out of the copies
State moves into something shared: history into a database or shared store, sign-in into a **token** on each request, uploads into shared storage. That **shared store** must not fail and must keep up.

## Autoscaling
at: Once copies are interchangeable, you can let the platform
**Autoscaling** adds copies when a measure crosses a line, say 60% busy, and removes them later. New copies take seconds to minutes to start, and it adds **copies of your service**, not capacity behind it.

## Shared things don't copy
at: Every copy reads the same database or index.
**Stores:** ten copies send the database or index ten times the load. **Outside services:** ten copies do not get ten times the allowance.

## Where the real ceiling is
at: It decides how a design grows.
Knowing what can be copied shows the **real ceiling**. Keeping state out from the start is cheap; removing it later is a rewrite.

## More copies can hurt
at: More copies can make things worse.
Against a shared bottleneck, extra copies queue faster and can **push it over**. For a known peak, like nine on Monday morning, start copies before it.

## Easy parts and the index
at: the question service, if it keeps no conversation
**Easy:** a stateless question service and queue-fed document workers. **Hard:** the **index**. A few gigabytes fits on one machine, scaled up with read replicas. Splitting a large index is real work.

## The model provider's ceiling
at: The language model and the embedding service usually allow
Providers cap requests per minute or in progress. **Little's law:** 20 in progress at 5 seconds each is at most **4 answers a second**, whatever the copies. Ask for more, add a provider, or make answers cheaper.

## Shared limits between paths
at: A big ingestion run uses the same embedding allowance
A big ingestion run uses the same embedding allowance as questions. Scaling out document workers can **starve the question path** unless each gets separate limits.

## Questions for the team
at: What are the exact limits of our model and embedding providers
Does the question service keep anything in memory? What are our provider limits, and are they shared between paths? How close is our busy-hour rate to them?
