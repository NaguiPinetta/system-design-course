# Lesson 11.4 · Backends for frontends

**Covers:** backends for frontends (one small backend per kind of client, shaping data for that client while sharing the core services): the problem, the solution, when to use it, when one backend is enough, the costs, and how to spot it on a diagram. **Does not cover:** the shared front door and its jobs (Lesson [11.3](11-3-gateway-routing-offloading-and-aggregation.md)), API styles such as REST and GraphQL (Lesson [1.5](../m01-how-computers-talk/1-5-rest-rpc-grpc-and-graphql.md)), chatty and wasteful calls in general (Lesson [8.2](../m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md)), or how long-running replies work (Lesson [10.5](../m10-messaging-and-data-patterns/10-5-claim-check-and-asynchronous-request-reply.md)).

## 1 · The idea

A restaurant has one kitchen but three ways out: the dining room, the takeaway counter and the delivery riders. The food is the same. What goes out is not: plated dishes for the room, packed boxes for takeaway, sealed bags with a printed slip for delivery. Each exit has someone who knows what that customer needs. Nobody asks the chef to plate a delivery order.

**Backends for frontends**

Here, a **frontend** is anything a person uses to reach the system: a web app, a mobile app, a bot inside a chat tool, an admin console. A **backend** is the server-side code that frontend talks to.

- *The problem.* Different frontends need different shapes of the same data. One general-purpose API tries to serve them all. Then one of three things happens. Each client receives far more than it needs (extraneous fetching). Or it makes many calls to assemble one screen (chatty I/O, Lesson 8.2). Or the shared API fills up with options and special cases for each client, and every change for one client risks breaking another. The team that owns the shared API becomes a queue that every frontend team waits in.
- *The solution.* Give each kind of frontend its **own small backend**, a "backend for frontend" or BFF. It offers exactly the calls its frontend needs, in the shape it needs, and calls the shared core services to get the data. Ideally the team that builds the frontend also owns its backend, so they can change both together. The core services (retrieval, answering, metadata, permissions) stay shared and know nothing about screens.
- *What stays out of a BFF.* Business rules. A permission check, the way chunks are chosen, the wording rules for answers: if these live in BFFs, they are written three times and drift. A BFF reshapes, combines and trims; the core services decide.
- *When to use it.* Frontends differ a lot in what they show, how much data they can handle, or how they receive replies; separate teams build them; and they change at different speeds.
- *When not to.* One frontend, or several that need nearly the same thing: one backend is simpler, and a couple of tailored calls inside it often solve the difference. An API style that lets each client choose its fields, such as GraphQL (Lesson 1.5), can also remove much of the need. The costs: one more service per frontend to build, run, monitor and secure; similar code repeated across BFFs; and the temptation to move business logic into them.
- *How to recognise it on a diagram.* One backend box per client box, named after the client ("web backend", "bot backend", "admin backend"), all calling the same set of core services. The shared gateway of Lesson 11.3 usually sits in front, routing each client to its own BFF.

**BFF and gateway aggregation.** Both combine several calls into one. Gateway aggregation does it in a shared front door, for a few requests. A BFF does it in a backend owned by one client team, for everything that client needs. When aggregation rules multiply and differ by client, they have outgrown the gateway, and a BFF is where they go.

## 2 · Why it matters

- **Each frontend gets what it needs and no more.** Fewer calls, less data over slow networks, simpler client code.
- **Teams stop queuing.** A frontend team can change its backend without negotiating with every other frontend.
- **It is easy to overdo.** Three BFFs for three nearly identical clients triple the work with no gain. The test is a real difference in what the clients need.

## 3 · In our pipeline

Say the pipeline has three frontends, all served from the same core: retrieval, answer generation, the metadata store and permissions.

- **The chat web app** shows answers as they are written (streamed word by word), with numbered citations, links to the source documents, and the conversation so far. It needs one call that streams the answer and a list of citations with titles and links.
- **The chat-tool bot** lives inside the team's chat tool. It shows short, plain-text answers with limited formatting and at most three source links. The chat tool expects a reply within a few seconds, say three, so the bot backend replies "looking that up" at once and posts the full answer when it is ready, the asynchronous shape of Lesson 10.5. It must also map chat-tool user ids to company identities before the permission check.
- **The admin console** shows tables: sources, document counts, failed jobs, usage per team, with filters and paging. It needs bulk data, never streaming, and calls that operators alone may use.

These needs differ enough that a single API would be stretched three ways. A plausible design: a gateway in front (Lesson 11.3), then a **web backend**, a **bot backend** and an **admin backend**, each owned with its frontend, all calling the same retrieval and answer services. Permissions are checked once, in retrieval, for all three.

**When one backend is enough.** If the team is small and the bot is a simple wrapper, a single question API with two extra calls (one for "short plain-text answer", one for "admin summary") may serve everyone. Start there, and split when one client's changes keep breaking another, or when the two teams keep waiting for each other. Record the choice in the decision log either way (Lesson [3.7](../m03-availability-and-consistency/3-7-designing-with-ai-recording-a-decision.md)).

Questions to bring to the team:

- Which frontends exist today, and which teams build them?
- Has a change made for one frontend ever broken another?

## 4 · Try it

For each situation, decide: **one shared backend**, **a separate BFF**, or **a shared backend with a tailored call**. Ten minutes.

1. A mobile app is planned that shows the same answers as the web app, on a smaller screen.
2. The chat-tool bot needs answers under 400 characters, plain text, with a quick first reply.
3. A second web app for a partner team, identical to the first but with a different logo.
4. A voice assistant that reads answers aloud and cannot show links.
5. The admin console needs a new chart of failures per source.

**What you should see:** (1) Often a tailored call, or a shared backend with the web app; a separate mobile BFF only if its needs grow apart (slow networks, offline use). (2) A separate BFF or a tailored call, depending on team size: its timing and format rules are real differences. (3) One shared backend: a logo is not a different need. (4) A strong case for a BFF: no links, spoken text, different pacing. Citations must still come from the core. (5) The admin backend, or the gateway aggregation of Lesson 11.3 if no admin BFF exists. The pattern rule: split by real differences in need, not by the number of clients.

## 5 · Check yourself

1. What problem do backends for frontends solve? **One general API forcing very different frontends to over-fetch, make many calls, or fill the API with client-specific options, with every team waiting on one backend team.**
2. Who ideally owns a BFF? **The team that builds the frontend it serves, so both can change together.**
3. What must not live in a BFF? **Business rules such as permission checks and how chunks are chosen; those stay in the shared core services.**
4. When is one backend enough? **When there is one frontend, or several with nearly the same needs; a couple of tailored calls or a field-choosing API style can cover small differences.**
5. How does a BFF differ from gateway aggregation? **Gateway aggregation combines calls for a few requests in the shared front door; a BFF does all the shaping for one kind of client, owned by that client's team.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), list the pipeline's frontends and what each needs that the others do not. Decide one shared backend or a backend per frontend, name who owns each, and write the signal that would make you change the decision.

<details>

<summary>Sources and further reading</summary>

- Sam Newman, "Backends For Frontends" (samnewman.io), for the origin of the pattern and the advice on team ownership.
- Microsoft Azure Architecture Center, cloud design patterns: "Backends for Frontends pattern".
- Lessons 1.5, 8.2, 10.5 and 11.3 of this course.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A restaurant has one kitchen, but three ways out. The dining room. The takeaway counter. And the delivery riders. The food is the same. What goes out isn't. Plated dishes for the room. Packed boxes for takeaway. Sealed bags with a printed slip for delivery. And each exit has someone who knows what that customer needs. Nobody asks the chef to plate a delivery order.

That's the idea behind backends for frontends.

[ pause ]

First, two words. A frontend is anything a person uses to reach the system. A web app. A bot in a chat tool. An admin console. A backend is the server code that frontend talks to.

The problem: different frontends need different shapes of the same data. One general API tries to serve them all. Then one of three things happens. Each client gets far more data than it needs. Or it makes many calls to build one screen. Or the shared API fills up with special options for each client, and every change for one risks breaking another. And the team that owns that API becomes a queue that everyone waits in.

[ pause ]

The solution: give each kind of frontend its own small backend. A backend for frontend, or B F F. It offers exactly the calls its frontend needs, in the shape it needs, and it gets the data from the shared core services. Ideally, the team that builds the frontend owns its backend too, so they can change both together.

The core services stay shared, and know nothing about screens.

And here's the rule that keeps it healthy. Business rules don't go into a B F F. Permission checks. How chunks are chosen. How answers are worded. Put those in three backends, and you've written them three times, and they'll drift. A B F F reshapes, combines and trims. The core decides.

[ pause ]

Let's look at our pipeline. Three frontends.

The chat web app shows answers as they're written, word by word, with numbered citations, links to sources, and the conversation so far.

The chat-tool bot lives inside the team's chat tool. Short, plain-text answers. Three links at most. And the chat tool expects a reply within a few seconds. Say three. So the bot's backend answers "looking that up" straight away, and posts the full answer when it's ready. That's the asynchronous reply from module ten. It also has to turn chat-tool user names into company identities, before the permission check.

The admin console wants tables. Sources, document counts, failed jobs, usage per team. Filters and paging. Bulk data, never streaming. And only operators may use it.

Those needs pull one API in three directions. So a plausible design is a gateway in front, then a web backend, a bot backend and an admin backend, each owned with its frontend, all calling the same retrieval and answer services. And permissions checked once, in retrieval, for all three.

[ pause ]

Now, when is one backend enough?

Often. If the team is small and the bot is a simple wrapper, one question API with a couple of extra calls may serve everyone. An API style where each client picks its own fields, like GraphQL, can remove much of the need too. Each extra backend is one more service to build, run, monitor and secure. Three backends for three nearly identical clients is triple the work for nothing.

So split by real differences in need, not by the number of clients. A partner web app that only changes the logo? Same backend. A voice assistant that reads answers aloud and can't show links? That's a real difference.

Start with one, and split when one client's changes keep breaking another, or when two teams keep waiting for each other.

[ pause ]

How do you spot it on a diagram? One backend box per client box, named after the client. Web backend. Bot backend. Admin backend. All calling the same core services, usually with a shared gateway in front.

And how is it different from gateway aggregation? Both combine calls. Aggregation does it in the shared front door, for a few requests. A B F F does all the shaping for one kind of client, owned by that client's team.

For your design document, list the frontends and what each needs that the others don't. Decide one backend or several, name the owners, and write down what would make you change your mind.

Next, lesson eleven point five: the external configuration store, and why settings shouldn't be locked inside each program.

</details>
