# Lesson 4.6 · The application layer: microservices and service discovery

**Covers:** separating the application layer from the front door, what microservices are, what they cost compared with a modular monolith, a sensible split for a knowledge pipeline, and service discovery: how parts find each other when copies come and go. **Does not cover:** how parts talk to each other (Lessons 1.2 and 1.5), queues between parts (Module 7), or design patterns for splitting systems (Module 11).

## 1 · The idea

A small restaurant has one kitchen where everyone does everything. A large one splits into stations: a grill, a pastry corner, a cold kitchen, each with its own cooks, tools and fridge. Stations let the restaurant grow a busy station without growing the rest, and a broken oven in pastry does not stop the grill. But now orders must be passed between stations, timed and tracked, and a dish that needs three stations can go wrong in three places.

**The application layer.** So far this module has looked at the front door: the CDN, the reverse proxy, the load balancer. Behind it sits the **application layer**: the code that does the actual work, such as checking access, retrieving chunks and asking the model. Keeping the front door separate from the application layer is already a split, and a useful one: the front door can be scaled and configured on its own, and the work behind it can change without anyone outside noticing.

The bigger question is how to divide the work behind the door.

**Microservices.** In a **microservice** design, the application is split into many small services, each doing one job, each run and released on its own, each usually owning its own data and talking to the others over the network (Lesson 1.5). A knowledge pipeline split this way might have an ingestion service, a chunking service, an embedding service, a retrieval service, an answer service and an access service.

What that buys:

- **Scale each part on its own.** Ingestion can run twenty workers overnight while the answer service runs four copies.
- **Release each part on its own.** A change to chunking does not mean redeploying the answer service.
- **Contain failures.** If chunking crashes, people can still ask questions about what is already indexed.
- **Let teams own parts.** Each team can work on its service without stepping on others.

What it costs, which is often underestimated:

- **Every call is now a network call.** Calls that took microseconds inside one program now take milliseconds, can time out, and can fail (Lesson 1.4). A question that passes through five services has five chances to be slow (Lesson 2.4).
- **Data is spread out.** When each service owns its data, keeping them in agreement is hard (Module 3).
- **More to run.** Each service needs its own deployment, monitoring, alerts, health checks and access rules. Finding a problem means following one request across many services (Module 9).
- **Changes across services need care.** If two services must change together, the independence was an illusion.

**The modular monolith.** The alternative is one program, released as one unit, but divided inside into clear modules with firm boundaries: ingestion, chunking, retrieval, answering, access, each with its own code and its own tables, calling each other only through defined entry points. A **monolith** is a single deployable program; "modular" means it is organised so that any module could be lifted out later. It can still run as many identical copies behind a load balancer (Lesson 4.5), so it still scales horizontally. What it cannot do is scale or release one module separately.

An honest summary: microservices solve problems of scale and of many teams. A small team with modest traffic usually gets more from a modular monolith, plus a separate piece for any part whose needs are clearly different. Splitting later, along boundaries that already exist, is far easier than merging services that were split too early.

**Service discovery.** Once there is more than one service, each needs to find the others. With copies being added, removed and replaced all the time, their addresses change constantly. **Service discovery** is how a part finds the current, healthy copies of another part:

- **DNS-based.** Each service gets an internal name, such as `retrieval.internal`, and DNS (Lesson 1.6) returns the current addresses. Simple and familiar, but caching with a time to live means clients may keep using an old address for a while after a copy disappears.
- **A service registry.** Each copy registers itself when it starts, the registry checks its health (as a load balancer does, Lesson 4.2), and callers ask the registry, or a load balancer that reads it, for a healthy copy. Tools such as Consul, etcd and ZooKeeper have been used for this.
- **Built into the platform.** Container platforms and cloud services usually provide discovery: you call a service by name, and the platform routes the call to a healthy copy. For most teams, this is the answer, and the main design work is choosing the names.

## 2 · Why it matters

- **The split shapes everything else.** How many services there are decides how many network calls a question makes, how many things can fail, and how many things must be monitored.
- **Microservices are a cost you pay every day.** They are worth it when the benefits (separate scaling, separate releases, separate teams) are real for you, not because large companies use them.
- **The modular monolith keeps options open.** Clear internal boundaries let you split later, when you know where the pressure is.
- **Discovery is what makes copies invisible.** Without it, every change in the number of copies would mean updating addresses by hand.

## 3 · In our pipeline

- **A split that follows real differences.** The question path and the document path have different shapes (Lesson 2.2): one is about latency and must answer while a person waits; the other is about throughput, runs in bursts and can wait in a queue. Running them as two separately scaled parts is usually worth it. That is one split, not six.
- **Inside each part, modules.** The question service can contain retrieval, access filtering and answering as modules of one program. The document workers can contain fetching, cleaning, chunking and embedding as modules. Each can be lifted out later if it develops different needs.
- **Shared things stay shared.** The index, the metadata store and the job queue sit outside both parts and are reached by name.
- **Discovery by name.** Every part reaches the others by a stable internal name (Lesson 1.6), never by a machine's address. This goes straight into the call map.

Questions to bring to the team:

- Which parts of the pipeline have clearly different needs (scaling, release rhythm, owners)?
- How many teams will work on the pipeline? One team rarely needs many services.
- How do our parts find each other today: by fixed addresses, DNS names or the platform's discovery?

## 4 · Try it

A paper exercise, about 15 minutes. Use the pipeline from Lesson 0.4.

1. Draw the pipeline as six microservices: ingestion, chunking, embedding, retrieval, answering and access. Draw every network call on the question path. Count them.
2. Now draw it as two parts: a question service (retrieval, access, answering as modules) and document workers (ingestion, chunking, embedding as modules), plus the shared index, metadata store and queue. Count the network calls on the question path again.
3. For each design, write one thing it does better than the other.

**What you should see:** the six-service design has noticeably more network calls on the question path (for example, front door to answering, answering to retrieval, retrieval to access, retrieval to the index, answering to the model), each a place to add latency and fail. The two-part design keeps the question path to a few calls (front door, index, model, and perhaps the metadata store). The six-service design lets you scale and release each step alone; the two-part design is simpler to run, faster and easier to follow when something breaks.

## 5 · Check yourself

1. What is a microservice? **A small service that does one job, is run and released on its own, usually owns its data, and talks to others over the network.**
2. Name two costs of microservices. **For example: every call becomes a network call that can be slow or fail; data is spread out; there is much more to deploy, monitor and debug.**
3. What is a modular monolith, and can it scale horizontally? **One program released as one unit, divided inside into modules with firm boundaries; yes, by running identical copies behind a load balancer.**
4. What is service discovery? **The way a part finds the current, healthy copies of another part as copies come and go.**
5. Why can DNS-based discovery send calls to a copy that is gone? **Because answers are cached for their time to live, so callers may keep an old address for a while.**

## 6 · Design note

In section 5 of your design document, draw the parts of our pipeline behind the front door and give one reason for each boundary (different scaling, different release rhythm, different owner). For each part, write the internal name others use to reach it.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Application Layer", "Microservices" and "Service Discovery" nodes.
- Donne Martin, *The System Design Primer*: "Application layer", "Microservices" and "Service discovery".
- Microsoft Azure Architecture Center: "Microservices architecture style" and "Web-Queue-Worker architecture style".

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

A small restaurant has one kitchen, where everyone does everything. A big restaurant splits into stations. A grill. A pastry corner. A cold kitchen. Each with its own cooks, its own tools, its own fridge.

Stations let the restaurant grow the busy station without growing the rest. And a broken oven in pastry doesn't stop the grill. But now orders have to be passed between stations, timed, and tracked. And a dish that needs three stations can go wrong in three places.

That's the trade-off in this lesson.

[ pause ]

So far in this module we've looked at the front door. The CDN, the reverse proxy, the load balancer. Behind the door sits the application layer. That's the code that does the actual work. Checking access, finding chunks, asking the model.

Keeping the front door separate from that work is already a useful split. The door can be scaled and configured on its own, and the work behind it can change without anyone outside noticing.

The bigger question is how to divide the work behind the door.

[ pause ]

One answer is microservices. Split the application into many small services. Each does one job, is run and released on its own, usually owns its own data, and talks to the others over the network. Our pipeline might become an ingestion service, a chunking service, an embedding service, a retrieval service, an answer service and an access service.

What does that buy? You can scale each part on its own. Twenty ingestion workers overnight, four copies of the answer service by day. You can release each part on its own. A failure in one part doesn't have to stop the others. And different teams can own different services.

What does it cost? This part is often underestimated.

Every call between parts is now a network call. Something that took microseconds inside one program now takes milliseconds, can time out, and can fail. A question passing through five services has five chances to be slow.

Data gets spread out, and keeping it in agreement is hard. There's much more to run. Each service needs its own deployment, monitoring, alerts and health checks. And when something breaks, you have to follow one request across many services to find out where.

[ pause ]

The alternative is a modular monolith. One program, released as one unit, but divided inside into clear modules with firm boundaries. Ingestion, chunking, retrieval, answering, access. Each with its own code, each calling the others only through defined entry points.

And it can still scale out. You run identical copies of the whole program behind a load balancer. What you can't do is scale or release one module on its own.

So here's the honest summary. Microservices solve problems of big scale and many teams. A small team with modest traffic usually gets more from a modular monolith, plus a separate piece for any part whose needs are clearly different. Splitting later, along boundaries that already exist, is much easier than merging services that were split too early.

[ pause ]

For our pipeline, there's one split that follows a real difference. The question path is about latency. A person is waiting. The document path is about throughput. It runs in bursts, and work can wait in a queue. So two separately scaled parts make sense. A question service, and document workers. That's one split, not six. Inside each, modules.

[ pause ]

Last idea: service discovery. Once there's more than one part, each needs to find the others. And with copies being added and removed all the time, addresses keep changing.

There are three common ways. DNS, where each service gets an internal name, and DNS returns the current addresses. Simple, but remember caching. A caller may keep using an old address until the time to live runs out. A service registry, where each copy signs in when it starts, the registry checks its health, and callers ask the registry for a healthy copy. Or discovery built into the platform, where you call a service by name and the platform finds a healthy copy. For most teams, that's the answer, and the real design work is picking good names.

Whatever you choose, every part should reach the others by a stable name, never by a machine's address. Machines come and go. Names stay. And those names go straight into your call map.

For your design document, draw the parts behind the front door, give one reason for each boundary, and write down the name each part is reached by.

Next, in the capsule, we put this whole module to work, by planning for traffic together with an AI assistant.

</details>
