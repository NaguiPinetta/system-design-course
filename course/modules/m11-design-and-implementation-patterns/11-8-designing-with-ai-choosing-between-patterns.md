# 11.8 · Designing with AI: choosing between patterns

**Capsule.** Short and practical: how to use an AI assistant to choose between design and implementation patterns, sized to your team and your clients, and how to catch the reply that hands you an architecture built for a much larger organisation. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

The patterns of this module are about the *shape* of services: who stands in front of them (gateways, backends for frontends), what runs beside them (sidecars, ambassadors), how an old system is replaced (strangler fig, anti-corruption layer), and how settings, machines and once-only tasks are handled (configuration store, consolidation, leader election). Each one solves a real problem. Each one is also one more thing to build, deploy, watch and repair. Ask an assistant "what patterns should our pipeline use?" and it will often answer for a company with fifty engineers and six apps, because that is where these patterns are written about most.

The deciding facts are usually not technical. Give the assistant:

- **The size and skills of the team**: "two people, both part-time on this, no one on call at night". This single line changes most answers.
- **The clients, as a list**: "one chat app used in the browser; no mobile app; one internal tool calls the question API". Gateways and backends for frontends only make sense relative to this list.
- **The current design**: the diagram as parts and arrows, the call map, the job and queue templates, and where settings and schedules live today.
- **The problems you actually have, with evidence**: "settings are in four places and disagreed last month", "the nightly re-index ran twice after we added a second scheduler copy". If something is not a problem, say so.
- **The [pattern catalog](../../kit/pattern-catalog.md)**, parts 1 and 2, so the assistant uses the course's names and its "use when" and "avoid when" lines.
- **The format you want back**: for each suggestion, the problem it answers (quoted), what it costs to *run*, not only to build, the simpler option it beats, and the signal that would justify it later if not now.
- **The rule**: no pattern without a problem from the list, and no pattern the team cannot operate.

## A worked conversation

A shortened example. The prompt:

> Using the pattern catalog (attached), suggest design and implementation patterns for our pipeline. Team:
> two people, part-time. Clients: one browser chat app; one internal tool that calls the question API.
> Design (excerpt, examples): a question service and a retrieval service; ingestion workers on a queue;
> three copies of a scheduler. Problems: (a) chunk size, model name and top-k are set in four places and
> disagreed last month; (b) the nightly re-index ran three times after we scaled the scheduler to three
> copies. For each suggestion give the problem, the running cost and the simpler option.

An excerpt of the kind of reply to expect, with notes:

> **1. External configuration store** for problem (a): one versioned store for chunk size, model name,
> top-k and schedules, read by every service, with an audit trail. Running cost: one small store, and each
> service keeps a last-known-good copy. Simpler option: one shared file in the repository, which still
> needs a redeploy per change.
> **2. Leader election** for problem (b), using leases with renewal and fencing tokens, so one scheduler copy
> owns all scheduled work. *(Flaw 1)*
> **3. API gateway** in front of all services for routing, authentication, rate limiting and response
> aggregation, plus a **backend for frontends** for the chat app, to tailor responses to the web
> experience. *(Flaw 2)*
> **4. Sidecar** next to each service for logging, retries and encrypted connections, which is the
> industry-standard way to build cloud-native systems. *(Flaw 3)*

What to notice:

- **The first suggestion is a good row.** It quotes problem (a), names a running cost, and even offers a cheaper option with its drawback. That is what every row should look like. A team of two might still choose the shared file first; the reply gave them the facts to decide.
- **Flaw 1: right family, too big a member.** Problem (b) is a single scheduled start each night. A lock per run (the first copy to create "run for 8 December" wins, the others skip) solves it with no renewal, no followers and no fencing logic to get right (Lesson [11.7](11-7-leader-election.md)). Leader election earns its place when the leader has ongoing duties. Ask: "what does the leader do between runs?" If the answer is "nothing", the lock wins.
- **Flaw 2: patterns sized for many clients, given one.** A backend for frontends exists to give *each* kind of client its own back end (Lesson [11.4](11-4-backends-for-frontends.md)). With one browser app there is nothing to separate from; the "BFF" would be a second copy of the question service. The gateway is softer: offloading authentication to one front door can help even with two services (Lesson [11.3](11-3-gateway-routing-offloading-and-aggregation.md)). But "routing, authentication, rate limiting and aggregation" for two services and two callers is a product to run, not a fix. The honest version: "one front door that checks sign-in, added when a third service or client appears".
- **Flaw 3: a pattern with no problem, and a slogan for a reason.** No problem in the prompt mentions logging, retries or encryption. A sidecar on every service doubles the number of running parts (Lesson [11.2](11-2-sidecar-and-ambassador.md)), and someone must upgrade and debug them, at night if needed, with no one on call. "Industry standard" and "cloud-native" describe fashion, not this design. Cross it out, or ask the assistant to tie it to a problem.

The pattern in all three flaws is the same: the reply answered a generic, larger system, not the two-person team and single client in the prompt.

## How to check what comes back

A checklist built from this module. Run it on every AI reply that recommends design patterns:

1. **Every suggestion quotes a problem from your list.** No problem, no pattern. A suggestion justified by "best practice", "industry standard" or "future-proof" has no problem attached.
2. **Count the clients before accepting a gateway or a BFF.** Gateway aggregation needs calls worth combining; a backend for frontends needs at least two kinds of client that want different things.
3. **Count the running parts.** For each suggestion, ask how many new things must be deployed, upgraded, monitored and woken up for. Compare that with the team's size and its on-call reality.
4. **Ask for the smaller sibling.** Lock per run before leader election; a shared settings file before a configuration store; a reverse proxy rule before a full gateway; a shared library before a sidecar, where only one language is used. Prefer the small one until a signal says otherwise.
5. **Ask what would make you adopt it later.** "Add a BFF when a mobile app ships"; "move to leader election when the scheduler gains all-day duties". A pattern postponed with a named trigger goes in the decision log, not in the bin.
6. **Check isolation and secrets.** Consolidation must not put a sensitive job beside an exposed one; a configuration store must hold references to secrets, never the secrets.
7. **Check the replacement patterns end to end.** A strangler fig needs a plan to retire the old system; an anti-corruption layer needs an owner. A reply that starts a migration without saying how it ends is half an answer.

**A useful trick:** tell the assistant who will run the result. "Assume two part-time people, no night cover. For each suggestion, describe the first incident it could cause and who would handle it." Suggestions that survive this are sized for you; the rest were sized for someone else.

## Toolkit card

Module 11 adds one piece to the design kit:

- **[Pattern catalog](../../kit/pattern-catalog.md), part 2:** one entry for each of the eleven design and implementation patterns, with the problem in one line, when to use it, when to avoid it, where it could appear in our pipeline, and the lesson that explains it. Paste parts 1 and 2 into an assistant's instructions as the only names it may use, add your team size and client list, and check the reply with the list above.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Cloud design patterns" catalog, the source of the patterns in this module (credited on each lesson), including its notes on when each pattern is not suitable.
- Sam Newman, "Backends For Frontends" (2015), on BFFs as one back end per user experience.
- Anthropic, Claude documentation: prompting best practices (give context and constraints, ask for structured output, ask the model to state its evidence and assumptions).

All text in this capsule is original. The example conversation is illustrative, written for this course; its details are examples.

</details>

<details>

<summary>Video script</summary>

The patterns in this module are about the shape of services. Who stands in front of them. What runs beside them. How an old system gets replaced. How settings, machines and once-only tasks are handled.

Every one of them solves a real problem. And every one of them is one more thing to build, deploy, watch and repair.

Ask an assistant which patterns your pipeline should use, and it'll often answer for a company with fifty engineers and six apps. Because that's where these patterns get written about most.

[ pause ]

So the most important things you give it aren't technical. The size of the team. Two people, part-time, nobody on call at night. That one line changes most answers. And the list of clients. One chat app in the browser. One internal tool. Gateways and backends for frontends only make sense against that list.

Then the current design, and your real problems, with evidence. Settings in four places that disagreed last month. A re-index that ran three times. Attach the pattern catalog. And ask, for each suggestion, what it costs to run, not just to build, and what simpler option it beats.

[ pause ]

Here's a reply to that kind of prompt.

First, an external configuration store for the scattered settings. With a running cost, and a cheaper option, one shared file. That's a good row. Real problem, honest cost, a real choice.

Second, leader election for the triple re-index. Leases, renewal, fencing tokens. Right family, too big a member. The problem is one start each night. A lock per run does it. The first copy to create tonight's run record wins. The others skip. Ask, what does the leader do between runs? If the answer is nothing, the lock wins.

Third, a gateway in front of everything, plus a backend for frontends for the chat app. But a backend for frontends gives each kind of client its own back end. There's one client. The BFF would just be a second copy of the question service. And a gateway doing routing, authentication, rate limiting and aggregation, for two services, is a product to run, not a fix.

Fourth, a sidecar next to every service. The industry-standard way to build cloud-native systems. No problem in the prompt mentions any of it. And it doubles the number of running parts, for a team with nobody on call. "Industry standard" describes fashion, not your design.

All three flaws have the same root. The reply answered a bigger, generic system. Not the two-person team in the prompt.

[ pause ]

So check what comes back. Does every suggestion quote a problem from your list? Count the clients before accepting a gateway or a BFF. Count the new running parts, and compare them with the team. Ask for the smaller sibling. A lock before an election. A shared file before a config store. And ask what would make you adopt it later. Add a BFF when a mobile app ships. Write that trigger in the decision log.

Here's a trick. Tell the assistant who will run the result. Then ask, for each suggestion, what's the first incident it could cause, and who handles it.

This module adds part two of the pattern catalog. Eleven design and implementation patterns, each with its problem, when to use it, and when not to.

Next, module twelve, reliability patterns. What to do when parts fail, as they will, starting with the simplest and most misused of all. Retry.

</details>
