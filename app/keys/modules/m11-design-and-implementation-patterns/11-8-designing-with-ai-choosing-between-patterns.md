# Key points · 11.8 Designing with AI: choosing between patterns

## What this lesson covers
at: how to use an AI assistant to choose between design and implementation patterns
Using an AI assistant to choose patterns **sized to your team and clients**, and catching the reply that hands you an architecture built for a much **larger organisation**.

## Every pattern has a running cost
at: Each one is also one more thing to build, deploy, watch and repair.
Each pattern solves a real problem and is **one more thing to run**. Ask "what patterns should we use?" and the assistant often answers for **fifty engineers and six apps**.

## The deciding facts are not technical
at: The deciding facts are usually not technical.
Give the **size and skills of the team**: "two people, both part-time, no one on call at night". This single line changes most answers.

## What else to give it
at: Gateways and backends for frontends only make sense relative to this list.
- The **clients, as a list**.
- The current design.
- Real **problems, with evidence**.
- The pattern catalog, parts 1 and 2.
- A format: problem, **running cost**, simpler option, later signal.
- The rule: no pattern without a problem.

## A worked prompt
at: suggest design and implementation patterns for our pipeline
The prompt names the team (two, part-time), two clients, the design, and two problems: settings in **four places**, and a re-index that ran **three times** with three scheduler copies.

## Four suggestions, three flaws
at: Leader election** for problem (b), using leases with renewal
The reply suggests a **configuration store**, then **leader election**, a gateway plus a BFF, and a sidecar on every service. Only the first is sound.

## A good row
at: The first suggestion is a good row.
The first suggestion quotes problem (a), names a **running cost** and offers a cheaper option with its drawback. That is what **every row** should look like.

## Flaw 1: too big a member
at: right family, too big a member
One nightly start needs a **lock per run**, not leader election. Ask: "what does the leader do **between runs**?" If the answer is "nothing", the lock wins.

## Flaw 2: sized for many clients
at: patterns sized for many clients, given one
With one browser app, a **BFF** is just a second question service. A full gateway for two services is a product to run. Better: **one front door** that checks sign-in, added when a third service or client appears.

## Flaw 3: a slogan
at: a pattern with no problem, and a slogan for a reason
No problem mentions logging, retries or encryption. A sidecar **doubles the running parts**. "Industry standard" describes **fashion**, not this design. All three flaws answered a generic, larger system.

## Check the reply: problems and parts
at: Every suggestion quotes a problem from your list.
1. Every suggestion **quotes a problem**.
2. **Count the clients** before a gateway or BFF.
3. **Count the running parts** against the team.
4. Ask for the **smaller sibling**: lock per run, shared file, proxy rule, library.

## Check the reply: later, secrets, endings
at: Ask what would make you adopt it later.
5. Postpone with a **named trigger** in the decision log.
6. Check isolation, and that secrets are **references**.
7. A migration needs a plan to **end**.

Trick: ask for the **first incident** each suggestion could cause.

## The pattern catalog, part 2
at: one entry for each of the eleven design and implementation patterns
The catalog gets **eleven entries**: problem, use when, avoid when, place in our pipeline, lesson. Give it to the assistant as the **only names** it may use, with your team size and client list.
