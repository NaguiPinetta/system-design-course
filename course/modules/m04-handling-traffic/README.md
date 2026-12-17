# Module 4 · Handling traffic

What happens when the whole company asks at once: how requests reach the system, how they are spread over many
copies of a service, what happens when one copy dies, and which parts of a knowledge pipeline cannot be fixed by
adding copies.

| | Page | Time |
|---|---|---|
| 4.1 | [Content delivery networks](4-1-content-delivery-networks.md) | 25 min |
| 4.2 | [Load balancers](4-2-load-balancers.md) | 30 min |
| 4.3 | [Load balancer vs reverse proxy](4-3-load-balancer-vs-reverse-proxy.md) | 25 min |
| 4.4 | [Balancing algorithms, layer 4 and layer 7](4-4-balancing-algorithms-layer-4-and-layer-7.md) | 35 min |
| 4.5 | [Horizontal scaling](4-5-horizontal-scaling.md) | 30 min |
| 4.6 | [The application layer: microservices and service discovery](4-6-the-application-layer.md) | 30 min |
| 4.7 | [Designing with AI: planning for traffic](4-7-designing-with-ai-planning-for-traffic.md) | 15 min |
| Lab 7 | [Load balancer playground](lab-07-load-balancer-playground.md) | 40 min |

**By the end of this module** you can say what a CDN can and cannot do for a knowledge pipeline, explain what a
load balancer and a reverse proxy do at the front door, choose a balancing rule for uneven traffic, say why
copies must be stateless, name the parts of our pipeline that do not scale by adding copies, and argue for or
against splitting the pipeline into services.

**Adds to the design kit:** the [traffic checklist](../../kit/traffic-checklist.md).

**Design review (optional, about an hour):** walk the busiest hour from the estimation sheet through the traffic
checklist together. Agree on the balancing rule and the health check for the question service, list the parts
that do not scale by adding copies (with the limit that stops each), and decide where the pipeline is split.
