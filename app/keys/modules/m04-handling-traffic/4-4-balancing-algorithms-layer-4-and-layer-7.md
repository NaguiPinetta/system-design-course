# Key points · 4.4 Balancing algorithms, layer 4 and layer 7

## What this lesson covers
at: the common rules a load balancer uses to choose a copy
The rules a load balancer uses to choose a copy, what each costs, and the difference between **layer 4** and **layer 7** load balancing.

## The bank needs a rule
at: the person at the entrance needs a rule
Next window in turn, the shortest line, or always the same cashier who knows your file. Each rule works well in some cases and badly in others. Load balancers use the same rules.

## Round robin
at: Send each request to the next copy in turn
Each request goes to the next copy: 1, 2, 3, 4, 1. Simple, fair by count, needs no information. But it counts **requests, not work**, so one copy can queue several slow ones.

## Weighted round robin
at: Like round robin, but a bigger copy gets more turns.
A bigger copy gets more turns: twice the capacity, two requests for every one. Useful when copies differ, such as during a move to bigger machines.

## Least connections
at: Send each request to the copy with the fewest requests
Send to the copy with the **fewest requests in progress**. It adapts to uneven work. Its relative, **least response time**, also considers how fast each copy answers.

## Hashing and sticky sessions
at: Turn something about the request (the caller's address
Turn the caller's address or user ID into a number, so the same caller lands on the same copy. Main use: **sticky sessions**, when a copy holds a person's state. Often done with a cookie.

## The cost of stickiness
at: Some people ask far more than others.
**Uneven load:** a heavy user stuck to one copy overloads it. **Lost state:** when a sticky copy dies, its people are signed out or lose their conversation.

## A rule of thumb
at: prefer least connections when work per request varies
Least connections when work varies a lot, round robin when requests are similar. **Avoid sticky sessions** unless there is no other choice; keep state somewhere shared instead.

## The four rules compared
at: Rule | Chooses by | Good when | Watch out for
- **Round robin:** similar requests.
- **Weighted:** copies differ; keep weights current.
- **Least connections:** uneven cost.
- **Hash / sticky:** a copy holds state; uneven load, lost state.

## The fast-failing copy
at: That warning in the least connections row
A crashed copy that fails connections instantly has almost nothing in progress. Least connections sees it as **least busy** and sends it more. Health checks stop this.

## Layer 4 and layer 7
at: Network traffic is often described in layers.
**Layer 4** is transport: TCP connections, addresses and ports. **Layer 7** is the application: the HTTP request with path, headers and cookies. Layer 4 sees the envelope; layer 7 reads the letter.

![A layer 4 balancer forwards connections without reading them; a layer 7 reverse proxy reads each request and routes by path](../../.gitbook/assets/diagrams/m04-l4-vs-l7.png)

## What each layer can do
at: looks only at the outside of the traffic
**Layer 4:** forwards bytes per connection. Fast, any traffic, but no path routing or cookies.

**Layer 7:** reads each request to route by path, use cookies, retry and rate-limit. Costs more work and needs certificates.

## Both together
at: Many systems use both
A **layer 4** balancer at the very front for raw speed spreads connections over a few **layer 7** proxies that do the clever routing.

## The rule decides who waits
at: The rule decides who waits.
A poor rule leaves people in long queues while capacity sits idle. Sticky sessions are a **design smell**: state is in the wrong place.

## Layer 7 and defaults
at: Layer 7 enables most routing ideas.
Path routing, per-user limits, cookie stickiness and smart retries all need **layer 7**. Many balancers default to round robin; whether that suits us should be **chosen on purpose**.

## Uneven questions, open streams
at: Questions vary a lot in cost.
A short question takes a second or two; a long summary far longer. **Streamed answers** hold connections open. Both favour **least connections** over round robin.

## History and layer 7
at: Conversation history tempts people towards sticky sessions.
Keeping history in one copy's memory breaks when it dies and overloads copies with heavy users; use a **shared store**. Path routing or per-person limits need **layer 7** at the front door.

## Questions for the team
at: How much does the time per question vary
How much does time per question vary? Does the question service keep anything about a person in memory? Do we route by path or limit per person, and so need layer 7?
