# Lesson 4.2 · Load balancers

**Covers:** what a load balancer does, health checks, why one entry point helps with failures and releases, the load balancer as a single point of failure, and which parts of a knowledge pipeline need one. **Does not cover:** how a load balancer differs from a reverse proxy (Lesson 4.3), the rules it uses to choose a server (Lesson 4.4), or failover between whole sites (Module 3).

## 1 · The idea

Imagine a bank with one cashier. On a quiet morning that works. On payday, the line goes out the door. The bank opens four more windows, and now someone has to stand at the entrance and say "window three is free, please go there". That person is the load balancer.

In a computer system, when one copy of a service cannot keep up, you run several identical copies of it. A **load balancer** is the part that sits in front of those copies, receives every request, and passes each one to one of the copies. The people sending requests see one address. They do not know or care how many copies are behind it.

![A load balancer spreads questions over identical copies and stops sending to a copy that fails its health check](../../.gitbook/assets/diagrams/m04-load-balancer.png)

*One entry point, several copies. A copy that fails its health check gets no traffic; all copies read the same shared index.*

A load balancer does three jobs:

1. **Spread the work.** Each request goes to one copy, chosen by a rule (Lesson 4.4 covers the rules). No single copy is overwhelmed while others sit idle.
2. **Watch the copies.** Every few seconds, the load balancer sends each copy a small test request, a **health check**, such as "are you there?" on a special address like `/health`. If a copy fails a set number of checks in a row, the load balancer takes it off its list and stops sending it traffic. When it passes again, it goes back on the list.
3. **Give everyone one stable address.** Copies can be added, removed, restarted or replaced behind the load balancer without anyone changing anything on their side.

**Health checks are what make copies useful in a failure.** Without them, a load balancer keeps sending requests to a copy that has crashed, and those requests fail. With them, there is still a short gap: between the moment a copy dies and the moment it fails enough checks, some requests go to it and fail. The gap depends on two settings: how often the checks run and how many failures in a row count as "down". Check every 2 seconds and require 2 failures, and the gap is roughly 2 to 4 seconds. Shorter is faster to react, but a copy that is briefly slow may be thrown out by mistake.

A good health check tests what matters. "The program is running" is a weak check. "The program is running and can reach the index" is a stronger one, but if the index itself goes down, every copy fails at once and the load balancer removes them all. Choosing what a health check tests is a design decision.

Some load balancers also watch real traffic: if a copy returns errors on actual requests, they back off from it without waiting for the next check. This is called **passive** health checking, as opposed to the **active** checks described above.

**The load balancer can itself fail.** If every request goes through one load balancer, that load balancer is a **single point of failure**: the one part whose failure stops everything. The usual answer is a pair: two load balancers, one active and one ready to take over, or both active. Module 3 covers how such pairs fail over. Cloud providers sell load balancers that are already built this way, which is one reason teams use them instead of running their own.

**Releases get easier too.** With several copies behind a load balancer, you can update one copy at a time: take it off the list, update it, check it, put it back, move to the next. People keep getting answers throughout. This is called a **rolling update**.

## 2 · Why it matters

- **It is how a service grows past one machine.** Without something to spread requests, more copies are useless (Lesson 4.5 covers adding copies).
- **It turns a crash into a short blip.** With health checks, one copy dying costs a few seconds of errors instead of an outage.
- **It hides the inside of the system.** People and tools call one address; the team can change what is behind it freely.
- **It moves the risk.** The load balancer becomes the part that must not fail. That is a good trade only if it is built to fail over.

## 3 · In our pipeline

- **The question service** (the part that receives a question, retrieves chunks and calls the model) is the obvious place for a load balancer. When the whole company asks at once, several copies share the work, and one crashing should not stop answers.
- **The chat app's files** may sit behind the same load balancer or come from a CDN (Lesson 4.1).
- **The document path usually does not need one.** Workers that collect, chunk and embed documents typically take jobs from a queue: each free worker takes the next job, which spreads the work without a load balancer. Module 7 covers queues.
- **The index and the model provider are not spread by our load balancer.** All copies of the question service read the same index and call the same model. Adding copies does not add capacity to those. Lesson 4.5 comes back to this.

Questions to bring to the team:

- If one copy of the question service crashed during the busiest hour, how long would people see errors?
- What should a health check for the question service test: only that it runs, or also that it can reach the index and the model?
- Who runs the load balancer, and does it have a partner that takes over if it fails?

## 4 · Try it

Open Lab 7 (the [load balancer playground](lab-07-load-balancer-playground.md)). About 10 minutes.

1. Keep the defaults (round robin, 4 copies, health checks on). Press **Run** and wait about 20 seconds.
2. Press **Stop this copy** on Copy 2. Watch the **Failed** count and the **What happened** log.
3. Note how many seconds pass between the stop and the log line saying Copy 2 was removed from the list.
4. Press **Start again**, set **Health checks** to **Off**, run 20 seconds, and stop Copy 2 again. Wait 20 more seconds.

**What you should see:** with health checks on, a few questions fail in the first 2 to 4 seconds, then failures stop because the copy is off the list, while the other copies' queues grow a little. With health checks off, failures never stop: about one question in four keeps going to the stopped copy.

## 5 · Check yourself

1. Name the three jobs of a load balancer. **Spread requests over copies, watch the copies with health checks, and give everyone one stable address.**
2. What is a health check? **A small, regular test request the load balancer sends each copy to decide whether to keep sending it traffic.**
3. Why do some requests still fail after a copy dies, even with health checks? **Because the load balancer only removes it after it fails a set number of checks, which takes a few seconds.**
4. What is the risk of a health check that tests too much, such as reaching the index? **If the shared thing fails, every copy fails its check and the load balancer removes them all at once.**
5. Why does the load balancer need a partner? **Because if every request goes through it, it is a single point of failure.**

## 6 · Design note

In section 5 of your design document, draw the load balancer in front of the question service and write three lines: what its health check tests, how long a failed copy may keep receiving traffic (check interval × failures in a row), and what takes over if the load balancer itself fails.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Load Balancers" node.
- Donne Martin, *The System Design Primer*: "Load balancer", including active-passive and active-active pairs.
- Microsoft Azure Architecture Center: "Health Endpoint Monitoring" pattern, and the guide to choosing a load-balancing service.

All text and examples in this lesson are original. Timings are examples.

</details>

<details>

<summary>Video script</summary>

Imagine a bank with one cashier. On a quiet morning, that's fine. On payday, the line goes out the door.

So the bank opens four more windows. And now somebody has to stand at the entrance and say: window three is free, please go there. That person is the load balancer.

[ pause ]

In a computer system, when one copy of a service can't keep up, you run several identical copies. The load balancer sits in front of them. It receives every request, and passes each one to one of the copies. The people sending requests see one address. They don't know, and don't care, how many copies sit behind it.

A load balancer does three jobs.

First, it spreads the work. Each request goes to one copy, picked by a rule. We look at those rules in lesson four point four. The point is that no copy drowns while the others sit idle.

Second, it watches the copies. Every few seconds, it sends each copy a small test request. Are you there? Are you healthy? That's called a health check. If a copy fails a few checks in a row, the load balancer takes it off its list and stops sending it anything. When the copy passes again, it goes back on the list.

Third, it gives everyone one stable address. The team can add copies, remove them, restart them or replace them, and nobody outside has to change a thing.

[ pause ]

Health checks are what make copies useful when something breaks. Without them, the load balancer keeps sending requests to a copy that has crashed. Those requests fail. Forever.

With health checks, there's still a short gap. Between the moment a copy dies and the moment it fails enough checks, some requests still go to it, and fail. How long is the gap? It depends on two settings. How often the checks run, and how many failures in a row count as down. Check every two seconds, require two failures, and the gap is roughly two to four seconds.

You could make it shorter. But then a copy that's just briefly slow might get thrown out by mistake. Like most things in this course, it's a trade-off.

And here's a subtle one. What should a health check actually test? "The program is running" is a weak check. "The program is running and can reach the index" sounds better. But think about what happens if the index goes down. Every copy fails its check at the same moment, and the load balancer removes all of them. Choosing what a health check tests is a real design decision.

[ pause ]

Now, notice something. Every request goes through the load balancer. So what happens if the load balancer fails? Everything stops. It has become a single point of failure.

The usual answer is a pair. Two load balancers. One working and one ready to take over, or both working at once. Module three covers how those pairs hand over. Cloud providers sell load balancers already built this way, which is one reason most teams use one instead of running their own.

There's a bonus, too. With several copies behind a load balancer, you can release a new version one copy at a time. Take a copy off the list, update it, check it, put it back, move to the next. People keep getting answers the whole time. That's called a rolling update.

[ pause ]

So where does this fit in our pipeline?

The question service is the obvious place. That's the part that takes a question, finds the chunks, and calls the model. When the whole company asks at once, several copies share the work. And if one crashes, people should barely notice.

The document path usually doesn't need a load balancer. Workers there typically take jobs from a queue. Each free worker grabs the next job, and that spreads the work on its own. We'll see queues in module seven.

And one warning. All copies of the question service read the same index, and call the same model. A load balancer spreads work over our copies. It does not add any capacity to those shared parts. We'll come back to that.

For your design document, draw the load balancer in front of the question service. Then write down what its health check tests, how long a dead copy might still get traffic, and what takes over if the load balancer itself fails.

Try it in lab seven. Stop a copy with health checks on, and watch the failures stop after a few seconds. Then turn health checks off, and watch them never stop.

Next, we clear up a common confusion: what's the difference between a load balancer and a reverse proxy?

</details>
