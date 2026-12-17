# Traffic checklist

Questions to answer, layer by layer, before a design meets real traffic. It answers: **what happens when the
whole company asks at once?** Copy it into section 5 of your design document and answer each question in a line
or two, marking each answer as **decided**, **guess (?)** or **open**. Method and reasoning:
[Module 4](../modules/m04-handling-traffic/README.md). A simulator for the load balancer questions:
[Lab 7](../modules/m04-handling-traffic/lab-07-load-balancer-playground.md).

## 1 · Peak load (from the estimation sheet)

| Question | Answer | Decided, guess or open |
|---|---|---|
| Busy-hour questions per second ([estimation sheet](estimation-sheet.md), load chain step 3) | | |
| Answers in progress at the busy hour (step 4, Little's law) | | |
| The worst burst we can name (a company-wide announcement, a Monday morning, a tool run in a loop) | | |
| Busy-hour rate for the document path (changes per hour, a full rebuild) | | |
| Planned headroom: how busy is each part at the busy hour? (aim for 70% or less, Lesson 2.2) | | |

## 2 · The edge (Lesson 4.1)

- [ ] Where are the people who use the pipeline: one office, one region, worldwide?
- [ ] What is the same for everyone (app files, public documents) and could be served from a CDN?
- [ ] What depends on who is asking (answers, search results, anything behind sign-in) and must **never** be
      cached at a shared edge?
- [ ] How quickly must a fix to the chat app reach everyone (sets the time to live, or use versioned file names)?

## 3 · The front door (Lessons 4.2 and 4.3)

- [ ] What is the single entry point, and which jobs does it do: ending encryption, routing by path, sign-in
      checks, rate limits, spreading over copies, blocking admin addresses?
- [ ] Is there a rate limit per person or per tool, so one caller cannot use the whole model allowance?
- [ ] What takes over if the load balancer or reverse proxy itself fails?

## 4 · How traffic is spread (Lesson 4.4)

- [ ] Which balancing rule, and why (how much question cost varies, whether answers are streamed)?
- [ ] Layer 4 or layer 7 at the front, and why?
- [ ] Does anything force sticky sessions? If yes, what state would be lost when a copy dies, and can it move to a
      shared store instead?

## 5 · What is stateless (Lesson 4.5)

| Part | Keeps anything in memory between requests? | If yes, where should it live instead? |
|---|---|---|
| Question service | | |
| Document workers | | |
| Chat app | | |

## 6 · Health checks and failure of one copy (Lesson 4.2)

| Question | Answer |
|---|---|
| What does the health check test (runs only, or also reaches the index and model)? | |
| Check interval × failures in a row = how long a dead copy may still get traffic | |
| What does a person see during that gap (an error, a retry, a wait)? | |
| With one copy gone at the busy hour, how busy are the others? (still 70% or less?) | |
| If a shared part fails (the index), do all health checks fail at once, and is that what we want? | |

## 7 · Limits of outside and shared services (Lesson 4.5)

| Service | Limit per minute | Limit in progress | Shared between paths? | Busy-hour use | Plan when traffic doubles |
|---|---|---|---|---|---|
| Language model | | | | | |
| Embedding service | | | | | |
| Index (vector and keyword) | | | | | |
| Metadata store | | | | | |

Use the same names as the [call map](call-map.md), with a link to where each limit is documented.

## 8 · Parts and discovery (Lesson 4.6)

- [ ] Which parts run and scale separately, and the reason for each boundary?
- [ ] How does each part find the others (DNS name, registry, platform), and what name does it use?

## Checks before a review

1. Every number comes from the estimation sheet or is marked as a guess.
2. With one copy of each part gone at the busy hour, nothing runs above about 70% of its capacity.
3. Nothing personal is cached at a shared edge.
4. Every outside service on the question path has a known limit, and the busy-hour use is below it with
   headroom.
5. The parts that do **not** scale by adding copies are listed, each with a plan.
