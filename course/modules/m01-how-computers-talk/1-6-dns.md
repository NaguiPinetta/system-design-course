# Lesson 1.6 · DNS

**Covers:** what DNS does, how a name is turned into an address step by step, records and time to live, caching, and how DNS is used for routing and failover. **Does not cover:** load balancers and content delivery networks in depth (Module 4).

## 1 · The idea

Programs reach servers by **IP address**, a number such as `192.0.2.10` (an address reserved for examples). People and configuration files use names, such as `search.example.com`. **DNS** (Domain Name System) is the internet's directory that turns names into addresses. Every request in Lessons 1.3 and 1.4 begins, invisibly, with a DNS lookup.

It works like asking for a phone number in a large organisation: you ask reception, reception does not know but tells you which department to ask, the department tells you which team, and the team gives you the number. Next time, you remember it for a while instead of asking again.

![How a DNS name is resolved, and cached](../../.gitbook/assets/diagrams/m01-dns-lookup.png)

*A DNS lookup. After the first time, the answer comes from a cache until its time to live runs out.*

**A lookup, step by step.**

1. A program wants `search.example.com`. It asks the operating system, which checks its own cache.
2. If the answer is not cached, the question goes to a **resolver**, usually run by your company network or internet provider. The resolver does the legwork.
3. The resolver asks a **root server**: "who handles `.com`?" The root server names the servers for `.com`.
4. The resolver asks a `.com` server: "who handles `example.com`?" It names the **authoritative servers** for `example.com`, the ones that hold its records.
5. The resolver asks the authoritative server: "what is `search.example.com`?" and gets the address.
6. The resolver returns the address, and everyone along the way caches it.

This looks slow, but in practice almost every step is answered from a cache, and a lookup usually takes a few milliseconds or none at all.

**Records.** A domain's authoritative servers hold **records**. The common types:

| Record | What it holds | Example use |
|---|---|---|
| A / AAAA | The IP address (old and new address formats) | `search.example.com` → an address |
| CNAME | "This name is another name for that one" | `docs.example.com` → a hosting provider's name |
| MX | Where to deliver email for the domain | the company mail service |
| TXT | Free text, often proof of ownership or email security settings | verifying a domain with a vendor |
| NS | Which servers are authoritative for the domain | delegating a subdomain |

**Time to live (TTL).** Every record says how long it may be cached, in seconds. A long TTL (a day) means fewer lookups and faster answers, but a change takes up to a day to reach everyone. A short TTL (a minute) means changes spread quickly, at the cost of more lookups. Teams that plan to move a service usually shorten the TTL a few days in advance.

**DNS as a traffic tool.** Because DNS decides where a name points, it can do more than a phone book:

- **Several addresses for one name**, so that clients spread across several servers (a crude form of load balancing).
- **Different answers by location**, sending users to the nearest copy of a service (used by content delivery networks, Module 4).
- **Failover**, changing the answer when one site is down, with the TTL setting how fast clients notice.

**When DNS breaks, everything looks broken.** If a name cannot be resolved, no request can start, even though every server is fine. DNS mistakes (a wrong record, an expired domain, a misconfigured change) are behind some of the most widespread outages on the internet. Changes to DNS deserve the same care as changes to code.

## 2 · Why it matters

- **It is the first hop of every request.** Usually invisible and fast; occasionally the cause of an outage everyone else gets blamed for.
- **TTL is a trade-off you will be asked about.** Speed of change against lookup cost and dependence on DNS servers.
- **It is part of how traffic is routed.** Multi-region designs, failover plans and content delivery all rely on DNS answers.
- **Names make designs portable.** Parts that call each other by name, not by fixed address, can be moved without reconfiguring every caller.

## 3 · In our pipeline

- Every part should call others **by name**, never by a fixed address, so that parts can be moved or replaced. Inside cloud platforms and container systems, an internal DNS often does this automatically (service discovery, Module 4).
- The outside services we depend on (model provider, sources) are reached through their DNS names. If their DNS has a problem, our pipeline fails in a way that looks like their service being down; our monitoring (Module 9) should be able to tell the difference.
- If the question API ever needs to move or run in two places, the TTL on its name decides how quickly people are switched over.

## 4 · Try it

In a terminal, look up a name: `nslookup example.com` (works on macOS and Windows), or `dig example.com` on macOS.

1. Find the address returned.
2. Look up a large site you use daily and note whether it returns more than one address.
3. With `dig`, find the number before `IN A` in the answer: that is the remaining time to live, in seconds. Run it again a minute later and see it count down (the answer is coming from a cache).

**What you should see:** a name resolves to one or several addresses, large services often return several, and the TTL decreases between runs because the resolver is answering from its cache.

## 5 · Check yourself

1. What does DNS do? **It turns names into IP addresses, so that programs can find servers by name.**
2. Why is a DNS lookup usually fast despite the many steps? **Almost every step is answered from a cache at some level.**
3. You plan to move a service to a new address tomorrow. What should you do with its DNS record's TTL now? **Shorten it in advance, so the change reaches clients quickly when you make it.**
4. Why should parts of our pipeline call each other by name rather than by address? **So that a part can be moved or replaced by updating DNS, without reconfiguring every caller.**

## 6 · Design note

List the names our pipeline depends on: its own (question API, internal services) and outside ones (model provider, each source). For each outside name, write who owns it. This is the start of the call map, the kit piece this module adds.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "DNS" node.
- IETF, RFC 1034 and RFC 1035 (1987), the original definitions of DNS concepts and records.

All text and diagrams in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Programs find servers by address. A long number, called an IP address. People, and configuration files, use names. Search dot example dot com. Something has to turn the name into the number. That's DNS, the Domain Name System. The internet's directory. Every request we've talked about in this module begins, invisibly, with a DNS lookup.

It works a lot like finding a phone number in a big organisation. You ask reception. Reception doesn't know, but tells you which department to ask. The department sends you to the right team. The team gives you the number. And next time, you remember it for a while instead of asking again.

Here's a lookup step by step. A program wants search dot example dot com. First it asks the operating system, which checks its own memory. Not there? The question goes to a resolver, usually run by your company network or your internet provider. The resolver does the legwork.

It asks a root server: who handles dot com? It gets pointed to the dot com servers. It asks them: who handles example dot com? It gets pointed to the authoritative servers, the ones that hold that domain's records. And it asks those: what's the address for search? Answer. Done.

Everyone along the way keeps a copy. So in practice, almost every step is answered from memory, and a lookup takes a few milliseconds, or nothing at all.

Those authoritative servers hold records, and there are a few kinds worth recognising. The most common one simply holds the address. Another kind says "this name is just another name for that one", which is how a company's docs site can point at a hosting provider. Another says where to deliver email for the domain. A free-text kind is often used to prove to a vendor that you own the domain. And one kind says which servers are in charge of the domain in the first place.

[ pause ]

Each answer comes with a time to live. How many seconds it may be remembered. That's a real trade-off.

A long time to live, say a day, means fewer lookups and faster answers. But if you change the address, it can take a day to reach everyone.

A short one, say a minute, means changes spread fast. But more lookups, and more dependence on the DNS servers being there.

So teams who plan to move a service shorten the time to live a few days ahead. Then, when they make the change, it reaches everyone quickly.

Because DNS decides where a name points, it's also a traffic tool. One name can return several addresses, to spread clients across servers. That's a crude form of load balancing. It can give different answers in different places, to send people to the nearest copy of a service. Content delivery networks rely on that, and we'll meet them in Module 4. And it can switch the answer when a site goes down. The time to live then decides how fast clients notice.

[ pause ]

And here's the warning. When DNS breaks, everything looks broken. Every server can be perfectly fine, but if the name can't be found, no request can even start. A wrong record, an expired domain, a careless change. Some of the most widespread outages on the internet have been DNS mistakes, and other parts often get the blame. So changes to DNS deserve the same care as changes to code.

For our pipeline, the rule is simple. Every part calls the others by name, never by a fixed address. That way, a part can be moved or replaced by updating DNS, without reconfiguring everyone who calls it. Inside cloud platforms and container systems, an internal DNS often does this for you. That's called service discovery, and it's in Module 4 too.

There are two more consequences. The outside services we depend on, the model provider and the sources, are reached through their DNS names. If their DNS has a problem, our pipeline fails in a way that looks just like their service being down. Our monitoring should be able to tell the difference. And if the question API ever needs to move, or run in two places, the time to live on its name decides how quickly people get switched over.

[ pause ]

You can watch DNS work from a terminal. Type "nslookup example dot com". That works on a Mac and on Windows. On a Mac, "dig example dot com" shows a bit more. Find the address that comes back. Then look up a large site you use every day, and see whether it returns more than one address. With dig, there's a number in the answer just before the record type. That's the remaining time to live, in seconds. Run it again a minute later, and watch it count down. That tells you the answer is coming from a cache.

For your design note, list the names our pipeline depends on. Its own names, for the question API and the internal services. And the outside ones, for the model provider and each source. For every outside name, write who owns it. That list is the start of the call map, the piece of the design kit this module adds.

And that's the end of the lessons in this module. Next, a short capsule: using an AI assistant to map who calls whom in our pipeline.

</details>
