# Key points · 11.4 Backends for frontends

## What this lesson covers
at: one small backend per kind of client, shaping data for that client
**Backends for frontends**: one small backend per kind of client, shaping data for it while sharing the core services. When to use it, when one backend is enough, and the costs.

## One kitchen, three exits
at: A restaurant has one kitchen but three ways out
Same food, three exits: plated dishes, packed boxes, sealed delivery bags. Each exit has someone who knows what that customer needs. **Nobody asks the chef** to plate a delivery order.

## Frontend and backend
at: Here, a **frontend** is anything a person uses
A **frontend** is anything a person uses to reach the system: web app, mobile app, chat bot, admin console. A **backend** is the server-side code that frontend talks to.

## One API stretched too far
at: Different frontends need different shapes of the same data.
One general API serving all clients means **extraneous fetching**, **chatty I/O**, or an API full of special cases. The team that owns it becomes a **queue** every frontend team waits in.

## A small backend per frontend
at: Give each kind of frontend its **own small backend**
Each frontend gets its **own small backend** (BFF), offering exactly the calls it needs. Ideally the frontend team owns it. Core services (retrieval, answering, metadata, permissions) stay shared and know nothing about screens.

## Business rules stay out
at: What stays out of a BFF.
Permission checks, chunk choice, answer wording: put in BFFs, they are written three times and **drift**. A BFF **reshapes, combines and trims**; the core services decide.

## When a BFF fits
at: Frontends differ a lot in what they show
Use it when frontends **differ a lot** and separate teams build them. Not for one frontend or near-identical ones; GraphQL can also help. Costs: one more service each, repeated code, creeping business logic.

## Spot a BFF
at: One backend box per client box
On a diagram: **one backend box per client box**, named after the client, all calling the same core services. The shared gateway usually sits in front, routing each client to its BFF.

## BFF versus gateway aggregation
at: Both combine several calls into one.
Gateway aggregation combines calls in a **shared front door**, for a few requests. A BFF does it for **everything one client needs**. When aggregation rules multiply and differ by client, move them to a BFF.

## Why it matters
at: Each frontend gets what it needs and no more.
- **Fewer calls, less data**, simpler client code.
- **Teams stop queuing** for each other.
- **Easy to overdo**: the test is a **real difference** in what clients need.

## Three different frontends
at: The chat web app** shows answers as they are written
The **web app** streams answers with citations. The **bot** shows short plain text, replies "looking that up" within about three seconds, then posts the answer. The **admin console** needs bulk tables, never streaming.

## A plausible design
at: These needs differ enough that a single API would be stretched three ways.
A gateway in front, then a **web backend**, **bot backend** and **admin backend**, each owned with its frontend, all calling the same core. Permissions are checked **once, in retrieval**.

## When one backend is enough
at: If the team is small and the bot is a simple wrapper
A small team may use **one question API** with two extra calls. Start there; split when one client's changes keep breaking another. Record the choice in the **decision log**.
