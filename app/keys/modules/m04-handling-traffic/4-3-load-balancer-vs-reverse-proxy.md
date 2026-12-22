# Key points · 4.3 Load balancer vs reverse proxy

## What this lesson covers
at: what a reverse proxy is, how it differs from a forward proxy
What a **reverse proxy** is, how it differs from a forward proxy, its jobs at the door, how it relates to a load balancer, and the cost of adding one.

## The hotel front desk
at: A hotel has a front desk.
Guests never walk into the kitchen. They talk to the desk, which passes requests on, checks they are staying there, and hands back the answer. Behind it, the hotel can reorganise freely.

## Forward and reverse
at: is that front desk for a set of servers
A **reverse proxy** receives requests on behalf of the servers behind it. A **forward proxy** acts for the senders, so websites see the proxy. A reverse proxy acts for the servers, so people see the proxy.

## Encryption and routing
at: It can be useful even in front of a single server
Useful even with one server. **TLS termination:** decrypt HTTPS once, at the door. **Routing by path:** `/app` to the app's files, `/ask` to the question service, `/admin` elsewhere or refused.

## Caching, checks, hiding
at: It can keep copies of files that are the same for everyone
It caches shared files and compresses responses. It refuses requests without a valid token, applies a **rate limit** and caps request sizes. Outsiders see **one address**; the services stay private.

## A load balancer is a reverse proxy
at: A load balancer is a reverse proxy whose main job
A **load balancer** is a reverse proxy whose main job is spreading requests over copies. The reverse proxy is the general idea; load balancing is one job it can do.

## Name the jobs, not the box
at: In practice, the line is blurry.
One product often does both, and words are used loosely. Say **where encryption ends**, where paths are routed, where rate limits apply and where traffic is spread.

## The cost
at: Every box in the path is one more thing that can fail
Each box adds a failure point, a little latency and configuration. Usually worth it, but as part of the front door it **must not be a single point of failure**.

## Chores once, at the door
at: It stops every service from doing the same chores.
Encryption, sign-in checks and rate limits written once are easier to get right than in five services. Many **security rules** live here: what is reachable, who must sign in, how many requests.

## Outside decoupled from inside
at: It decouples outside from inside.
Services can move, split or merge without changing the address people use. Knowing a load balancer is a kind of reverse proxy makes **vendor pages and diagrams** easier to read.

## One front door for the pipeline
at: One front door, several jobs.
One reverse proxy can end encryption, route `/app` and `/ask`, refuse unsigned requests and spread `/ask` over copies. A **per-person rate limit** stops one runaway script using the model allowance.

## Not all checks happen at the door
at: Access control is not finished at the door.
The proxy checks sign-in, but **which chunks** a person may see is decided in retrieval. Admin and ingestion endpoints, like "re-index this source", should be **blocked from outside**.

## Questions for the team
at: Where does encryption end today
Where does encryption end, and is traffic behind it private? Which addresses should be reachable from outside? Is there a per-person or per-tool rate limit, and where?
