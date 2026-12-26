# Key points · 4.6 The application layer: microservices and service discovery

## What this lesson covers
at: separating the application layer from the front door
Separating the **application layer** from the front door, microservices versus a modular monolith, a sensible split for the pipeline, and **service discovery**.

## Kitchen stations
at: A small restaurant has one kitchen where everyone does everything.
Stations let a restaurant grow one station alone, and a broken pastry oven doesn't stop the grill. But orders must be passed and tracked, and a three-station dish can go wrong **in three places**.

## Behind the front door
at: So far this module has looked at the front door
Behind the CDN, proxy and load balancer is the **application layer**: the code that checks access, retrieves chunks and asks the model. Separating it is already a useful split.

## Microservices and what they buy
at: the application is split into many small services
Many small services, each one job, released alone, owning its data, talking over the network. **Scale** and **release** each alone, contain failures, let teams own parts.

## What microservices cost
at: Calls that took microseconds inside one program
Every call becomes a **network call** that can time out or fail. Data is spread out. Each service needs deployment, monitoring and alerts. Services that must change together were never independent.

## The modular monolith
at: The alternative is one program, released as one unit
One deployable program with firm internal **modules**, each with its own code and tables. It still scales horizontally as copies, but cannot scale or release one module alone.

## Split later, not early
at: microservices solve problems of scale and of many teams
Microservices solve scale and many teams. A small team usually gets more from a **modular monolith**. Splitting later along existing boundaries is easier than **merging services split too early**.

## Finding the other parts
at: is how a part finds the current, healthy copies
**Service discovery** finds healthy copies. **DNS** names are simple but may serve old addresses. A **registry** checks health; Consul, etcd and ZooKeeper have been used. Most teams use the **platform's** discovery.

## The split shapes everything
at: The split shapes everything else.
The number of services decides network calls, failure points and monitoring. Microservices are **a cost you pay every day**, worth it only when their benefits are real for you.

## Options open, copies invisible
at: The modular monolith keeps options open.
Clear internal boundaries let you **split later**, when you know where the pressure is. **Discovery** makes copies invisible, so nobody updates addresses by hand.

## One split, not six
at: A split that follows real differences.
The **question path** is about latency; the **document path** about throughput, in bursts. Two separately scaled parts, with modules inside each that can be lifted out later.

## Shared things, reached by name
at: The index, the metadata store and the job queue sit outside
The index, metadata store and job queue sit outside both parts. Every part reaches others by a **stable internal name**, never a machine's address. This goes into the call map.

## Questions for the team
at: Which parts of the pipeline have clearly different needs
Which parts have clearly different needs? How many teams will work on it? How do our parts find each other today: fixed addresses, DNS or the platform?
