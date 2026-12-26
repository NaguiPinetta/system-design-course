# Lesson 11.3 · Gateway routing, offloading and aggregation

**Covers:** the API gateway as a design pattern in three parts: gateway routing (one address, requests sent to the right service), gateway offloading (shared jobs such as encryption, sign-in checks and rate limits done once at the door) and gateway aggregation (one request in, several calls behind, one answer out), each with its problem, solution, uses, costs and diagram signs. **Does not cover:** the reverse proxy and its jobs (Lesson [4.3](../m04-handling-traffic/4-3-load-balancer-vs-reverse-proxy.md)), load balancers and keeping the front door from being a single point of failure (Lesson [4.2](../m04-handling-traffic/4-2-load-balancers.md)), API styles such as REST and GraphQL (Lesson [1.5](../m01-how-computers-talk/1-5-rest-rpc-grpc-and-graphql.md)), or a separate backend for each kind of client (Lesson [11.4](11-4-backends-for-frontends.md)).

## 1 · The idea

A large hospital has one main entrance. At the desk, visitors show who they are, get a badge, and are told which ward to go to. Some visitors want a summary from three departments; the desk phones each one and hands back one sheet. The departments behind can move floors without anyone changing the address on the letters.

Lesson 4.3 met this front desk as the **reverse proxy**: it ends encryption, routes by path and checks requests at the door. An **API gateway** is a reverse proxy built for the requests that programs send to an API, usually with extras such as sign-in checks, rate limits per caller and request reshaping. This lesson does not re-teach those jobs. It names the three patterns a gateway carries out, so you can say which ones a design uses and what each costs.

**Gateway routing**

- *The problem.* A client needs several services. If it calls each at its own address, every client must know them all, and moving or splitting a service breaks every client.
- *The solution.* One address for all outside traffic. The gateway reads each request (its path, sometimes a header) and forwards it to the right service: `/ask` to the question service, `/upload` to the upload service. Services can move, split or get a new version behind the gateway without clients noticing. This is also the routing point a strangler fig needs (Lesson [11.1](11-1-strangler-fig-and-anti-corruption-layer.md)).
- *When not to.* One service behind one address: a plain reverse proxy or load balancer is enough.
- *How to recognise it.* One box with many arrows out, each labelled with a path.

**Gateway offloading**

- *The problem.* Every service needs the same edge jobs: end the HTTPS encryption (TLS), check the caller's sign-in token, apply rate limits, cap request sizes, log every request. Done in each service, they are done several ways, some of them wrong.
- *The solution.* Do them once, at the gateway. Services behind it receive requests that are already decrypted, signed in and within limits.
- *What must not move.* The gateway can check **who you are**. It cannot decide **what you may see** inside the data: whether this person may read this chunk is decided by the retrieval service, filtering by permission (Lesson [5.7](../m05-databases/5-7-vector-databases.md)). And offloading only works if nothing can reach the services without passing the gateway.
- *When not to.* When a service needs something the gateway cannot do in a standard way; then that check stays in the service.
- *How to recognise it.* A gateway box with a note such as "TLS, sign-in, limits", and an identity provider connected to it rather than to each service.

**Gateway aggregation**

- *The problem.* One screen needs data from several services. If the client calls each one, it makes several round trips across a slow network, which is chatty I/O (Lesson [8.2](../m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md)).
- *The solution.* The client sends one request. The gateway, or a small service next to it, calls the services at the same time inside the fast internal network, combines the answers and returns one response.
- *When not to.* When the combining needs real business rules: that work belongs in a proper service, not in the front door. Costs: the answer is only as fast as the **slowest** call; one failing service must not fail the whole page, so decide what a partial answer looks like.
- *How to recognise it.* One incoming arrow and several outgoing arrows from the gateway for the same request, fanning out to services.

**The costs of a gateway in general.** It is one more hop on every request. It is a **single point of failure**: if it is down, everything is down, so it runs as at least two copies behind a load balancer. It can become a **bottleneck**, both for traffic and for people, when every team's change waits for the gateway team. And it attracts work: a few lines of business logic added "just here" turn the front door into a second application. Keep it thin.

![Three clients reach one API gateway, which ends encryption, checks sign-in with the identity provider, limits rates, routes /ask and /upload, and fans the admin overview request out to three services](../../.gitbook/assets/diagrams/m11-gateway.png)

*Routing and offloading happen for every request; aggregation only for the admin overview, where one request becomes three calls and one answer.*

## 2 · Why it matters

- **The front door is where security rules live.** What is reachable from outside, who must be signed in, how many requests are allowed: written once, at the gateway, these are easier to review and harder to forget.
- **It decouples clients from the inside.** The pipeline can split, merge and replace services, and the chat app keeps one address.
- **It concentrates risk.** Everything passes through one component, so its availability and its change process matter more than any single service's.

## 3 · In our pipeline

Say the pipeline has three kinds of outside traffic: the question API (chat app and chat-tool bot), the upload API (people adding files) and the admin API (the admin console for operators).

- **Routing.** One address. `/ask` goes to the question service, `/upload` to the upload service, `/admin/*` to the admin services, and only from the office network. Internal calls, such as an embedding worker writing to the index, do not go out and back through the gateway; they use the internal network.
- **Offloading.** The gateway ends TLS, checks the sign-in token with the company's identity provider, applies rate limits (for example 30 questions a minute per person, 10 uploads a minute) and refuses uploads above, say, 50 MB. The retrieval service still filters every chunk by the person's permissions.
- **Aggregation.** The admin overview page needs documents per source (sources service), queue length and failed jobs (jobs service) and questions per day (usage service). One request to `/admin/overview` makes three parallel calls inside. If the usage service is slow, the page shows the other two and marks usage "unavailable" after, say, two seconds.

Questions to bring to the team:

- Can any service be reached from outside without passing the front door?
- How many copies of the gateway run, and what happens when one fails?
- Who changes gateway rules, and how long does a change take?

## 4 · Try it

For each item, decide: belongs in the **gateway**, in a **service**, or in **neither**. Ten minutes.

1. Ending HTTPS encryption.
2. Checking the person's sign-in token.
3. Removing chunks the person may not read from search results.
4. Limiting each person to 30 questions a minute.
5. Choosing which chunks to send to the model.
6. Combining three admin counts into one response.
7. Translating the legacy document system's status codes.

**What you should see:** (1) Gateway: offloading. (2) Gateway: offloading of the sign-in check. (3) Service: permissions on the data are business rules, decided by retrieval. (4) Gateway: a rate limit per caller. (5) Service: the core of the answer logic. (6) Gateway aggregation, as long as it only combines; if it starts computing or applying rules, move it to a small service. (7) Neither: that is the anti-corruption layer on the ingestion side (Lesson 11.1), not outside traffic. If your gateway list grew past items 1, 2, 4 and 6, it is turning into a second application.

## 5 · Check yourself

1. What do gateway routing, offloading and aggregation each do? **Routing sends each request to the right service behind one address; offloading does shared edge jobs once; aggregation turns one client request into several internal calls and one answer.**
2. What can offloading not take away from the services? **Decisions about what a person may see inside the data, such as filtering chunks by permission.**
3. What decides how fast an aggregated response is? **The slowest of the calls behind it, unless the gateway returns a partial answer after a time limit.**
4. Name three costs of a gateway. **An extra hop on every request; a single point of failure unless it runs as several copies; and a bottleneck, for traffic and for teams waiting to change it.**
5. What is the warning sign that a gateway is doing too much? **Business logic inside it: rules about data, answers or permissions that belong in services.**

## 6 · Design note

In section 5 of your design document, draw the front door. List each outside route and the service it reaches, the jobs done at the gateway, any aggregated request with its time limit and partial answer, how many gateway copies run, and who may change its rules.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Gateway Routing pattern", "Gateway Offloading pattern" and "Gateway Aggregation pattern".
- Lessons 4.2, 4.3, 5.7 and 8.2 of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A big hospital has one main entrance. At the desk, visitors show who they are, get a badge, and are told which ward to go to. Sometimes a visitor needs a summary from three departments. The desk phones all three and hands back one sheet. And the departments can move floors without anyone changing the address on the letters.

That desk is an API gateway.

[ pause ]

You've met it before. In lesson four point three, we called it a reverse proxy. It ends encryption, routes by path, and checks requests at the door. An API gateway is a reverse proxy built for programs calling an API, with extras like sign-in checks and rate limits for each caller.

Today we don't re-teach those jobs. We name the three patterns a gateway carries out. Routing. Offloading. And aggregation.

[ pause ]

Gateway routing. The problem: a client needs several services. If it calls each one at its own address, every client has to know them all. And moving a service breaks every client.

The solution: one address for all outside traffic. The gateway reads each request and forwards it. Slash ask goes to the question service. Slash upload goes to the upload service. Behind the door, services can move, split, or get a new version, and clients never notice. It's also the routing point a strangler fig needs, from the last lesson.

[ pause ]

Gateway offloading. The problem: every service needs the same jobs at the edge. End the encryption. Check the sign-in token. Apply rate limits. Cap the size of uploads. Done in each service, they're done five different ways, and some of them wrong.

The solution: do them once, at the gateway.

But here's the line you must not cross. The gateway can check who you are. It can't decide what you may see inside the data. Whether this person may read this chunk is decided by the retrieval service, filtering by permission. And offloading only works if nothing can reach the services without going through the door.

[ pause ]

Gateway aggregation. The problem: one screen needs data from several services. Our admin overview page wants documents per source, failed jobs, and questions per day. Three services. If the browser calls each one, that's three round trips over a slow network. Chatty input and output, from module eight.

The solution: the browser sends one request. The gateway calls the three services at the same time, inside the fast internal network, and sends back one answer.

Two catches. The answer is only as fast as the slowest call. And one failing service shouldn't break the whole page. So decide in advance. Say, after two seconds, show the two counts you have and mark usage as unavailable.

[ pause ]

Now the honest part. What does a gateway cost?

It's one more hop on every request. It's a single point of failure. If it's down, everything is down. So it runs as at least two copies, behind a load balancer. It can become a bottleneck, for traffic, and for people, when every team's change waits for the gateway team. And it attracts work. A few lines of business logic added "just here", and soon the front door is a second application. Keep it thin.

Here's a quick test. Ending encryption? Gateway. Checking the sign-in token? Gateway. A rate limit for each person? Gateway. Combining three admin counts? Gateway, as long as it only combines. But removing chunks a person may not read? That's the retrieval service. Choosing which chunks go to the model? A service again. If your gateway list grows beyond those first four, it's turning into an application.

When don't you need one? If there's one service behind one address, a plain reverse proxy is enough.

On a diagram, look for one box that every outside arrow enters, with many arrows leaving it, each labelled with a path. And an identity provider connected to that box, not to every service.

[ pause ]

In our pipeline, the gateway gives one address to the question API, the upload API and the admin API, with admin reachable only from the office network. It ends encryption, checks sign-in with the company's identity provider, limits each person to, say, thirty questions a minute, and refuses huge uploads. Internal calls, like a worker writing to the index, don't go out and back through it.

For your design document, draw the front door. Each route, the jobs done at the gateway, any combined request with its time limit, and how many copies run.

Next: when a chat app, a chat-tool bot and an admin console want such different things that each deserves a backend of its own.

</details>
