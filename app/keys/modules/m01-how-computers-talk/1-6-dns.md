# Key points · 1.6 DNS

## What this lesson covers
at: what DNS does, how a name is turned into an address step by step
What **DNS** does, how a name becomes an address, records and **time to live**, caching, and DNS for routing and failover.

## The internet's directory
at: is the internet's directory that turns names into addresses
**DNS** turns names into **IP addresses**. Every request begins with a lookup. Like reception pointing you to a department, then a team, and you remember the number for a while.

![How a DNS name is resolved, and cached](../../.gitbook/assets/diagrams/m01-dns-lookup.png)

## A lookup, step by step
at: It asks the operating system, which checks its own cache.
The OS checks its cache, then a **resolver** asks a root server, a .com server, then the **authoritative server**. Everyone caches the answer, so a lookup usually takes a few milliseconds or none.

## Common records
at: The IP address (old and new address formats)
- **A / AAAA**: the IP address
- **CNAME**: another name for a name
- MX: email delivery
- TXT: free text, proof of ownership
- NS: authoritative servers

## Time to live
at: Every record says how long it may be cached, in seconds.
A long **TTL** means fewer lookups but slow changes; a short one spreads changes fast at more lookup cost. Before a move, teams **shorten the TTL** a few days ahead.

## DNS steers traffic
at: so that clients spread across several servers
- Several addresses spread clients (crude **load balancing**).
- Different answers by **location**.
- **Failover** when a site is down, as fast as the TTL allows.

## When DNS breaks
at: When DNS breaks, everything looks broken.
If a name can't be resolved, no request starts, though every server is fine. DNS mistakes cause some of the **widest outages**. Treat DNS changes **like code changes**.

## Why DNS matters
at: It is the first hop of every request.
- **First hop** of every request.
- TTL is a trade-off you'll be asked about.
- Routing, failover and content delivery rely on it.
- **Names make designs portable.**

## DNS in the pipeline
at: Every part should call others **by name**, never by a fixed address
Call parts **by name**, never fixed addresses. An outside DNS problem looks like their service down; monitoring should tell the difference. The question API's **TTL** sets how fast people switch over.
