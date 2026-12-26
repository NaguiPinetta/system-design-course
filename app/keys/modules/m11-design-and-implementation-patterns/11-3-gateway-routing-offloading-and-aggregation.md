# Key points · 11.3 Gateway routing, offloading and aggregation

## What this lesson covers
at: the API gateway as a design pattern in three parts
The **API gateway** as three patterns: **routing** (one address, right service), **offloading** (shared jobs done once at the door) and **aggregation** (one request in, several calls behind, one answer out).

## The hospital front desk
at: A large hospital has one main entrance.
At one entrance, visitors show who they are, get a badge and a ward. The desk phones three departments and hands back **one sheet**. Departments can move without changing the address.

## A reverse proxy for APIs
at: An **API gateway** is a reverse proxy built for the requests
An **API gateway** is a reverse proxy for requests programs send to an API, with extras like sign-in checks, per-caller rate limits and request reshaping. This lesson names the three patterns it carries out.

## Routing: one address
at: One address for all outside traffic.
Without it, every client must know every service. With **one address**, the gateway forwards `/ask` and `/upload` to the right service. Services can move or split unnoticed. Spot it: one box, many arrows labelled with paths.

## Offloading: edge jobs once
at: Every service needs the same edge jobs
TLS, sign-in token checks, rate limits, size caps and logging are done **once, at the gateway**. Services behind it get requests already decrypted, signed in and within limits.

## Identity, not data access
at: The gateway can check **who you are**.
The gateway checks **who you are**, not **what you may see**: retrieval still filters chunks by permission. Offloading only works if nothing can reach services **without passing the gateway**.

## Aggregation: one request, many calls
at: One screen needs data from several services.
Instead of **chatty I/O** from the client, the gateway calls several services at once on the fast internal network and returns one response. Business rules belong in a proper service, not the front door.

## Slowest call and partial answers
at: the answer is only as fast as the **slowest** call
The answer is only as fast as the **slowest** call, and one failing service must not fail the page: decide what a **partial answer** looks like. Spot it: one arrow in, several out.

## Keep the gateway thin
at: The costs of a gateway in general.
One more hop. A **single point of failure**, so run at least two copies. A **bottleneck** for traffic and for teams. It attracts business logic. **Keep it thin.**

![Three clients reach one API gateway, which ends encryption, checks sign-in with the identity provider, limits rates, routes /ask and /upload, and fans the admin overview request out to three services](../../.gitbook/assets/diagrams/m11-gateway.png)

## Why it matters
at: The front door is where security rules live.
- **Security rules live at the door**, written once.
- **Clients are decoupled** from the inside: the chat app keeps one address.
- **Risk is concentrated**: its availability and change process matter most.

## Routing and offloading here
at: Say the pipeline has three kinds of outside traffic
`/ask`, `/upload`, and `/admin/*` from the office network only. Internal calls skip the gateway. It ends TLS, checks sign-in, limits **30 questions a minute** per person and refuses uploads over 50 MB.

## The admin overview
at: The admin overview page needs documents per source
One request to `/admin/overview` makes **three parallel calls**: sources, jobs and usage. If usage is slow, after about two seconds the page shows the other two and marks usage **"unavailable"**.

## Questions for the team
at: Can any service be reached from outside without passing the front door?
Can any service be reached without passing the front door? How many gateway copies run, and what happens when one fails? Who changes gateway rules, and **how long** does it take?
