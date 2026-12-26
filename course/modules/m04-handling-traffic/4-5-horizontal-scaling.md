# Lesson 4.5 · Horizontal scaling

**Covers:** vertical and horizontal scaling and what each costs, why horizontal scaling needs stateless services, where the state goes instead, automatic scaling, and the parts of a knowledge pipeline that are hard to scale out: the index and the model provider's limits. **Does not cover:** splitting a database across machines (Module 5), caching (Module 6), or queues that smooth out bursts (Module 7).

## 1 · The idea

A food truck is selling out every lunchtime. The owner has two choices. Buy a bigger truck, with a bigger grill and two more cooks inside. Or buy three more trucks just like the first one and park them side by side. The first is simpler: one truck, one menu, one set of keys. The second can grow almost without limit, and if one truck breaks down the others keep selling. But now orders must be spread across trucks, and every truck needs the same recipes.

- **Vertical scaling** (scaling up) means giving one machine more power: more processors, more memory, faster disks. Nothing in the design changes. But there is a ceiling (the biggest machine you can buy or rent), the price climbs steeply near the top, and the machine is still a single point of failure. Changing size often means a restart.
- **Horizontal scaling** (scaling out) means adding more machines that each run a copy of the same service, with a load balancer in front (Lesson 4.2). There is no fixed ceiling, one machine failing is survivable, and you can add or remove copies as traffic changes. The cost is complexity: something must spread the work, and the copies must be interchangeable.

Neither is "right". Vertical scaling is often the cheapest first step and is perfectly sensible for a part that is small or hard to copy. Horizontal scaling is how services survive large or unpredictable traffic.

**Copies must be interchangeable: statelessness.** Lesson 1.3 introduced the idea that HTTP is **stateless**: each request carries everything needed to handle it, so the server need not remember earlier requests. A service is stateless in the same sense when no copy keeps anything about a person or a conversation in its own memory between requests. Then any copy can answer any request, the load balancer can use any rule it likes, and a copy that dies takes nothing with it.

A service that keeps state in memory, such as a person's conversation so far, is **stateful**. It forces sticky sessions (Lesson 4.4), with their uneven load and lost state on failure.

**Where the state goes instead.** State does not disappear; it moves out of the copies into something shared that all copies can reach:

- conversation history and preferences go into a database or a fast shared store;
- sign-in information travels with each request, as a token (Lesson 1.3);
- uploaded files go into shared storage, not onto one copy's disk.

The copies become like the food trucks with identical recipes: any of them will do. The shared store now matters a great deal, and it must itself be built not to fail (Module 3) and to keep up (Module 5).

**Automatic scaling.** Once copies are interchangeable, you can let the platform add copies when a measure crosses a line (say, average busyness above 60%) and remove them when it falls. This is **autoscaling**. It saves money on quiet nights and helps at the busy hour, with two caveats. New copies take time to start, from seconds to minutes, so autoscaling reacts to a rise rather than preventing it. And it adds copies of your service, not capacity to the things your service depends on.

**The parts that do not copy easily.** That last point is the heart of the lesson. Adding copies of a stateless service is easy. The hard limits sit in the shared things behind it:

- **Stores.** Every copy reads the same database or index. Ten copies of the service send it ten times the load.
- **Outside services.** Every copy calls the same outside services, which have their own limits on requests per minute and requests in progress. Ten copies do not get ten times the allowance.

## 2 · Why it matters

- **It decides how a design grows.** Knowing which parts can be copied and which cannot tells you where the real ceiling is.
- **Statelessness is cheap early and expensive later.** Keeping state out of the copies from the start costs little. Removing it from a service built around it is a rewrite.
- **More copies can make things worse.** If the bottleneck is a shared store or an outside limit, extra copies just queue up against it faster, and can push it over.
- **Autoscaling is not a plan for a known peak.** If you know when the rush comes (nine on Monday morning), start the copies before it.

## 3 · In our pipeline

- **Easy to scale out:** the question service, if it keeps no conversation or sign-in state in memory, and the document workers that take jobs from a queue. Add copies, and the load balancer or the queue spreads the work.
- **Hard to scale out: the index.** Every question searches the vector and keyword index. A small index (a few gigabytes, as in the Lesson 2.3 example) often fits on one machine, which can be scaled up, with read-only copies (replicas, Module 3) added to share searches. Splitting a large index across machines is real work, covered in Module 5.
- **Hard to scale out: the model provider's limits.** The language model and the embedding service usually allow a fixed number of requests or tokens per minute, and sometimes a fixed number in progress. Little's law (Lesson 2.2) tells you what that means: if at most 20 answers may be in progress and each takes 5 seconds, the answer step can deliver at most 4 answers a second, however many copies of the question service you run. Raising that ceiling means asking the provider for more, using a second provider or region, or making each answer cheaper (shorter prompts, fewer chunks, caching in Module 6).
- **Shared limits between paths.** A big ingestion run uses the same embedding allowance as questions do. Scaling out the document workers can starve the question path unless the two are given separate limits.

Questions to bring to the team:

- Does any part of the question service keep something in memory between requests?
- What are the exact limits of our model and embedding providers (per minute, in progress), and are they shared between paths?
- At our estimated busy-hour rate (estimation sheet), how close are we to those limits?

## 4 · Try it

Use your busy-hour numbers from the estimation sheet, or these examples: 6 questions a second at the busiest minute, 5 seconds per answer, a provider limit of 20 answers in progress, and one copy of the question service handling 10 questions in progress.

1. How many answers are in progress at the busiest minute? (Little's law.)
2. How many copies of the question service do you need, keeping each at about 70% of its capacity or less?
3. Is the provider limit enough? If not, by how much is it short?
4. Name two ways to close the gap that do not involve more copies of the question service.

**What you should see:** (1) 6 × 5 = 30 in progress. (2) 30 ÷ (10 × 0.7) is about 4.3, so 5 copies. (3) No: 30 is more than 20, so a third of the answers would wait for a free slot however many copies you run. (4) For example: ask the provider for a higher limit, spread answers over a second provider or region, shorten answers or prompts so each takes less time, or cache repeated answers (Module 6). Copies of the service were never the bottleneck.

## 5 · Check yourself

1. What is the difference between vertical and horizontal scaling? **Vertical gives one machine more power; horizontal adds more machines running copies of the service.**
2. Name two drawbacks of vertical scaling. **A ceiling on machine size with steep prices near the top, and the machine remains a single point of failure.**
3. What makes a service stateless, and why does it matter for scaling out? **No copy keeps anything about a person or conversation in memory between requests, so any copy can handle any request and a dead copy loses nothing.**
4. Where does state go in a stateless design? **Into shared stores (a database, a shared cache, shared file storage) or into the request itself, such as a token.**
5. Why might ten copies of the question service not answer ten times as many questions? **They all share the same index and the same model provider limits, which do not grow with the copies.**

## 6 · Design note

In section 8 of your design document (risks and bottlenecks), make two lists: the parts of our pipeline that scale out by adding copies, and the parts that do not (with the limit that stops each one, such as the provider's limit in progress or the index's size). For the second list, write the plan for each when traffic doubles.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Horizontal Scaling" and "Performance vs Scalability" nodes.
- Donne Martin, *The System Design Primer*: "Horizontal scaling" and "Load balancer" (on statelessness and sessions).
- Microsoft Azure Architecture Center: "Autoscaling" best practices, and the "Design to scale out" principle.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A food truck sells out every lunchtime. The owner has two choices.

Buy a bigger truck, with a bigger grill and two more cooks inside. Or buy three more trucks just like the first one, and park them side by side.

The bigger truck is simpler. One truck, one menu, one set of keys. The extra trucks can grow almost without limit, and if one breaks down, the others keep selling. But now someone has to spread the orders across trucks. And every truck needs exactly the same recipes.

[ pause ]

Those are the two ways to scale a system.

Vertical scaling, or scaling up, means giving one machine more power. More processors, more memory, faster disks. Nothing in the design changes. But there's a ceiling, the biggest machine you can buy. The price climbs steeply near the top. And it's still one machine. If it fails, everything stops.

Horizontal scaling, or scaling out, means adding more machines, each running a copy of the same service, with a load balancer in front. There's no fixed ceiling. One machine failing is survivable. You can add copies when it's busy and remove them when it's quiet. The cost is complexity. Something has to spread the work, and the copies have to be interchangeable.

Neither one is right. Scaling up is often the cheapest first step. Scaling out is how services survive big or unpredictable traffic.

[ pause ]

So what makes copies interchangeable? In lesson one point three we said HTTP is stateless. Each request carries everything needed to handle it. A service is stateless in the same way when no copy keeps anything about a person in its own memory between requests.

Then any copy can answer any request. The load balancer can use any rule it likes. And a copy that dies takes nothing with it.

A service that keeps a person's conversation in memory is stateful. And that forces sticky sessions, with the uneven load and lost sessions we saw in the last lesson.

State doesn't disappear, though. It moves. Conversation history goes into a shared database. Sign-in travels with each request, as a token. Uploaded files go into shared storage. The copies become like food trucks with identical recipes. Any of them will do. The shared store now matters a lot, and it has to be built not to fail.

Once copies are interchangeable, you can let the platform add them automatically when things get busy, and remove them when it's quiet. That's called autoscaling. Two warnings. New copies take time to start, so autoscaling reacts to a rush, it doesn't prevent one. If you know the rush comes at nine on Monday, start the copies before nine. And autoscaling adds copies of your service. Not capacity to the things your service depends on.

[ pause ]

That last point is the heart of this lesson. Copies of a stateless service are easy. The hard limits sit behind it.

In our pipeline, two things don't copy easily.

The first is the index. Every question searches it. Ten copies of the question service send it ten times the searches. A small index often fits on one machine, which you can scale up, and you can add read-only copies to share the searching. Splitting a big index across machines is real work. We'll get to it in module five.

The second is the model provider. The language model and the embedding service usually allow a fixed number of requests per minute, and sometimes a fixed number in progress at once. Remember Little's law. If at most twenty answers may be in progress, and each takes five seconds, the answer step delivers at most four answers a second. However many copies you run.

So to raise that ceiling, you don't add copies. You ask the provider for more. Or use a second provider or region. Or make each answer cheaper, with shorter prompts, fewer chunks, or caching.

And watch the shared allowance. A big ingestion run uses the same embedding limit as questions. Scale out the document workers, and you might starve the people asking.

Here's a quick way to check your own numbers. Say six questions a second at the busiest minute, five seconds per answer. That's thirty answers in progress. Keep each copy of the question service under seventy percent, and five copies are plenty. But if the provider allows twenty in progress, a third of the answers still wait. The copies were never the problem.

For your design document, make two lists. What scales out by adding copies. And what doesn't, with the limit that stops it, and your plan for when traffic doubles.

Next: how to divide the application itself into parts, and how those parts find each other.

</details>
