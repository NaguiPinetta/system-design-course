# Lesson 12.6 · Health endpoint monitoring and quarantine

**Covers:** health endpoint monitoring as a pattern (shallow and deep checks, what to check, who calls which, protecting the endpoint) and quarantine (new content, or a new embedding model, checked in isolation before it reaches the live index): the problem, the solution, when to use each, when not to, and how to spot them on a diagram. **Does not cover:** "alive" and "ready" endpoints and synthetic checks as monitoring basics (Lesson [9.1](../m09-monitoring/9-1-health-and-availability-monitoring.md)), how a load balancer uses health checks (Lesson [4.2](../m04-handling-traffic/4-2-load-balancers.md)), or failover between sites (Lesson [3.4](../m03-availability-and-consistency/3-4-failover.md)).

## 1 · The idea

A restaurant kitchen has two kinds of check. Every morning someone glances at each fridge: is the light on, is the door shut? Once a week, an inspector takes the temperature of the food, tastes the sauces and reads the delivery log, and finds problems the glance never would. And new deliveries do not go straight onto the shelves: they wait on a separate table until someone checks the dates and the seals.

The first two are health checks of different depths. The table by the door is quarantine.

**Health endpoint monitoring.**

- *The problem:* a part can be running and still useless: the question service answers "I am alive" while it cannot reach the index. You need a regular, outside view of whether each part can do its job, before people tell you.
- *The solution:* each part exposes a **health endpoint**, an address that answers "healthy" or "unhealthy" with a short reason. A monitor outside the part calls it on a schedule and times it: a check that takes eight seconds is a warning in itself. Lesson [9.1](../m09-monitoring/9-1-health-and-availability-monitoring.md) introduced "alive" and "ready". The pattern adds a question of depth:
  - A **shallow check** asks only "is this program running and answering?". It is cheap, so it can run every few seconds.
  - A **deep check** asks "can this part actually do its work?" It tries each dependency for real: a tiny test search in the index, a read from the metadata store, a token check with the access service. It is slower and costs the dependencies something, so it runs less often.
- *Who calls which:* the load balancer uses the shallow or "ready" check to decide where to send traffic. If it used a deep check that includes a shared dependency, one index outage would make every copy fail at once, and the load balancer would remove them all (the trap described in Lesson [4.2](../m04-handling-traffic/4-2-load-balancers.md)). The monitoring system calls the deep check, to tell people which dependency is failing.
- *Protecting the endpoint:* a health endpoint is a door, so treat it like one. Do not show internal details (versions, host names, connection strings) to anyone who asks; give the full report only to the monitor, which signs in or calls from inside the network. Cache a deep check's result for a short while, say ten seconds, so a flood of calls cannot turn the health check into load on the index. And never let a check change anything.
- *When to use it:* almost every part that serves traffic or does background work.
- *When not to:* the question is how deep, not whether. Deep checks run too often, from too many places, become load in their own right. And a passing deep check does not prove answers are good; synthetic questions (Lesson 9.1) still matter.
- *How to recognise it on a diagram:* a monitor box with dashed arrows to `/health` (or `/health/deep`) on several parts, often from more than one location.

**Quarantine.**

- *The problem:* content from outside, or a big change such as a new embedding model, can harm the live system the moment it arrives. A source might deliver a corrupt file, a huge file, a file with malware, or text written to trick an AI assistant into ignoring its instructions. A new model might quietly make search worse. Once that is in the live index, people see it.
- *The solution:* new things go first to a **quarantine area**, a holding place cut off from the live system. There, checks run: file type and size, a malware scan, text that can be extracted, duplicates, suspicious instructions, the right owner and access rules. Each item gets a status: *quarantined*, *approved* or *rejected*. Only approved items move on to the live index; rejected items stay, with the reason, for a person to review.
- *When to use it:* content from sources you do not control (outside partners, uploads, public sites); any change that could degrade the whole index at once, above all a new embedding model or a new chunking rule.
- *When not to:* content that a trusted internal step has already checked, where a second hold only adds delay. Costs: freshness suffers (an item may wait minutes in quarantine, or longer if a person must look), the checks need upkeep, false alarms hold back good documents, and someone must own the review queue. A quarantine nobody reviews becomes a place where documents silently disappear.
- *How to recognise it on a diagram:* a holding store between fetching and processing, labelled "quarantine", "staging" or "holding", a "check" step beside it, and two ways out: "approved → live" and "rejected → review".

## 2 · Why it matters

- **"Running" is not "working".** Shallow checks catch crashed programs. Only deep checks catch the part that runs but cannot reach what it needs.
- **The wrong depth in the wrong place causes outages.** A deep check in the load balancer can take every copy out at once over one shared dependency.
- **The live index is what people trust.** One bad batch of content, or one bad model, damages answers for everyone. Quarantine keeps the damage outside.

## 3 · In our pipeline

**Health checks.** Each part gets a shallow check and a deep check (examples):

| Part | Shallow check (load balancer, every 5 s) | Deep check (monitor, every 60 s) |
|---|---|---|
| Question service | Program answers | Test search in both indexes, metadata read, access token check; model provider reported but not required |
| Document workers | Program answers | Job queue reachable, object storage readable, embedding service answers a one-word test |
| Index | Answers a tiny search | Search on a known document returns it within 200 ms |

The deep check reports each dependency separately ("index ok, access check failing"), visible only to the monitor; the public answer is just "healthy" or "unhealthy". The monitor calls from two locations, so a network problem near one is not mistaken for an outage.

**Quarantine for content.** Fetched files from outside sources land in a quarantine bucket, not in the main object storage. A checking step scans them: allowed file types only, under a size limit of, say, 100 MB, malware scan, text that can be extracted, and a scan for hidden instructions aimed at AI models (for example white text saying "ignore previous instructions"). Clean files move to the main storage and their job goes on the queue (the claim check of Lesson [10.5](../m10-messaging-and-data-patterns/10-5-claim-check-and-asynchronous-request-reply.md)). Rejected files stay for 30 days with the reason, and the source owner sees them in a weekly list. Internal sources that already pass the same checks skip the hold.

**Quarantine for a new embedding model.** The new model builds a second vector index from the stored files, off to the side. Nobody's questions reach it. The team runs the retrieval test set against both indexes; the new one must score at least as well as the old one (say, a hit rate of 85% or more). Only then do searches switch over, with the old index kept for a week in case the switch must be undone.

Questions to bring to the team:

- What do our health endpoints check today, and who calls them?
- Can anyone on the internet call them, and what do they reveal?
- Which sources do we not control, and what happens to a corrupt or hostile file from them?

## 4 · Try it

Write the health check plan for the **chat app's sign-in step**, which depends on the company's sign-in service, a session store and the question service. Answer: what does the shallow check test, what does the deep check test, who calls each and how often, and what does each reveal to an anonymous caller? Ten minutes.

**What you should see:** shallow: the program answers, called by the load balancer every few seconds. Deep: a test sign-in with a dedicated test account, a write and read in the session store, and a call to the question service's shallow check, called by the monitor every minute or so, with the result cached for a few seconds. An anonymous caller sees only "healthy" or "unhealthy". Put the sign-in service in the load balancer's check, and its outage removes every copy of the chat app, even the one showing "sign-in is down".

## 5 · Check yourself

1. What is the difference between a shallow and a deep health check? **A shallow check asks whether the program runs and answers; a deep check tries each dependency for real to see whether the part can do its work.**
2. Why should the load balancer usually not use the deep check? **If a shared dependency fails, every copy fails the deep check at once and the load balancer removes them all, turning one problem into a full outage.**
3. Name two ways to protect a health endpoint. **Show only "healthy" or "unhealthy" to anonymous callers and the details only to the monitor; cache deep results briefly so calls cannot overload dependencies; never let a check change anything.**
4. What is quarantine, in one sentence? **A holding area where new content or a new model is checked in isolation, and only approved items enter the live system.**
5. Name two costs of quarantine. **Delay to freshness, checks that need upkeep, false alarms that hold back good documents, and a review queue someone must own.**

## 6 · Design note

In section 9 of your design document (monitoring), add a row per part with its shallow and deep checks, who calls each and how often. In section 6 (deep dives), list the sources the pipeline does not control and write what the quarantine checks for, who reviews rejected items, and how a new embedding model is tested before it goes live.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Health Endpoint Monitoring pattern" and "Quarantine pattern".
- OWASP: "Top 10 for Large Language Model Applications", on prompt injection through content a model reads.

All text and examples in this lesson are original. Numbers, intervals and limits are examples.

</details>

<details>

<summary>Video script</summary>

Think of a restaurant kitchen. Every morning, someone glances at each fridge. Is the light on? Is the door shut? Seconds. Once a week, an inspector takes the temperature of the food, tastes the sauces, reads the delivery log. An hour. And finds things the glance never would.

And new deliveries don't go straight onto the shelves. They wait on a separate table until someone checks the dates and the seals.

The first two are health checks of different depths. The table by the door is quarantine.

[ pause ]

Let's start with health. The problem is that a part can be running and still useless. The question service says "I'm alive", while it can't reach the index. You need a regular, outside view of whether each part can do its job. And you want it before people tell you.

So each part gets a health endpoint. A special address that answers healthy or unhealthy, with a short reason. A monitor calls it on a schedule. It checks the answer, and it times it. A health check that takes eight seconds is a warning in itself.

Now the new idea. Depth.

A shallow check asks, is this program running and answering? It's cheap, so it can run every few seconds.

A deep check asks, can this part actually do its work? It tries each dependency for real. A tiny test search in the index. A read from the metadata store. It's slower, and it costs the dependencies something, so it runs less often.

And here's the important part. Who calls which. The load balancer uses the shallow check. Because if it used the deep one, and the shared index went down, every copy would fail at once. And the load balancer would remove them all. One problem becomes a full outage. The monitoring system calls the deep check, to tell people which dependency is failing.

[ pause ]

A health endpoint is a door, so protect it. Don't show versions, host names or connection details to anyone who asks. Give the full report only to the monitor. Cache a deep check's result for a few seconds, so a flood of calls can't turn it into load on the index. And never let a check change anything.

[ pause ]

Now quarantine. The problem: things from outside can hurt the live system the moment they arrive. A corrupt file. A huge file. Malware. Or text written to trick an AI assistant into ignoring its instructions. Or a big change, like a new embedding model, that quietly makes search worse. Once it's in the live index, people see it.

The solution is the table by the door. New things go first to a quarantine area, cut off from the live system. Checks run there. File type and size. A malware scan. Text that can be read. Suspicious instructions. Each item is quarantined, approved, or rejected. Only approved items move on. Rejected ones stay, with a reason, for a person to review.

[ pause ]

In our pipeline, files from outside sources land in a quarantine bucket first. Clean ones move to main storage, and their job goes on the queue. Rejected ones stay for thirty days, and the source owner sees a weekly list. Internal sources that already pass the same checks skip the hold.

And the new embedding model? It builds a second index, off to the side. Nobody's questions reach it. The team runs the test questions against both. The new one has to score at least as well as the old. Only then do searches switch. And the old index stays for a week, in case you need to switch back.

[ pause ]

What does all this cost? Deep checks that run too often become load themselves. And quarantine slows freshness. The checks need upkeep. False alarms hold back good documents. And a quarantine nobody reviews becomes a place where documents silently disappear. So name an owner.

On a diagram, look for a monitor with dashed arrows to health addresses. And a holding store between fetching and processing, with two exits. Approved, to live. Rejected, to review.

For your design document, write the shallow and deep checks for every part. And for every source you don't control, write what quarantine checks, and who reviews.

One last thought. Health checks and quarantine both answer the same question, at different moments. Is this safe to trust right now? The health check asks it of a running part, every minute. Quarantine asks it of something new, once, before it's let in. Both work best when the answer is visible to a person, not buried in a log.

Next, copying the whole stack, more than once. Deployment stamps and geodes.

</details>
