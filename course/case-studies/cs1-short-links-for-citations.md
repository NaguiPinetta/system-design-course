# Case study 1 · Short links for citations

**Best after:** Module 6 (Caching).

**Uses:** [Lesson 1.3](../modules/m01-how-computers-talk/1-3-http.md), [Lesson 2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md), [Lesson 3.3](../modules/m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md), [Lesson 4.1](../modules/m04-handling-traffic/4-1-content-delivery-networks.md), [Lesson 4.2](../modules/m04-handling-traffic/4-2-load-balancers.md), [Lesson 5.2](../modules/m05-databases/5-2-database-replication.md), [Lesson 5.3](../modules/m05-databases/5-3-sharding-and-federation.md), [Lesson 5.5](../modules/m05-databases/5-5-key-value-and-document-stores.md), [Lesson 6.2](../modules/m06-caching/6-2-cache-aside.md).

## 1 · The situation

Every answer from our knowledge pipeline ends with its sources: today, the raw addresses of the documents. People have started to complain.

Some addresses are three lines long. Some are **share links**: addresses with a secret token that lets anyone holding them open the file, access list or not. And some stop working after a few months, because a wiki space was reorganised or a file moved.

People paste these sources into chats, tickets and other documents, so a broken or leaky address spreads. The team wants a short, stable link for each source, for example `cite.example/k7Qx2mP`. When someone opens it, they should land on the document's current location, but only if they are allowed to read it. The team would also like to know which sources are opened most.

All numbers below are examples, not facts about any real system.

## 2 · Try it first

Stop here and try it yourself before reading on. Give yourself 30 to 45 minutes, a sheet of paper and the [estimation sheet](../kit/estimation-sheet.md).

1. Write three functional requirements and three non-functional ones, each with a number.
2. Estimate: how many links are opened a day, and at the busy hour? How many new links are made a day? How much storage after a year? Mark every input as known or guess.
3. Draw a first design with the boxes from the course's diagram standard: who calls whom, and where the data lives.
4. Name the two problems you think are hardest, and write one sentence on how you would handle each.

## 3 · Requirements

**Functional**

- **F-1** The answer service can get a short link for any cited document, or a section of it. Asking twice for the same document returns the same link.
- **F-2** Opening a short link sends a signed-in person to the document's current location if they may read it.
- **F-3** Someone who may not read the document sees a polite "no access" page that reveals nothing about it, not even its title.
- **F-4** A link keeps working when its document moves, and says "this document was removed" when it is deleted.
- **F-5** The team can see how often each link was opened, per day.

**Non-functional** (example proposals)

| Label | Requirement |
|---|---|
| R-1 | Redirect time, measured at our service: p95 under 100 ms. |
| R-2 | Available 99.9% of the time, over a month ([Lesson 3.6](../modules/m03-availability-and-consistency/3-6-availability-in-numbers.md)). |
| R-3 | A move or an access change takes effect on the next click, within 1 minute. |
| R-4 | Codes cannot be guessed in practice. |
| R-5 | Click counts may be up to 15 minutes behind. |

**Out of scope:** custom names chosen by people, links to anything outside our indexed documents, and public use by people outside the company.

## 4 · Estimates

Using the estimation sheet. Inputs marked (?) are guesses.

| Step | Working | Result |
|---|---|---|
| Questions per day | 2,000 people × 3 (course example) | 6,000 |
| Citations per day | 6,000 × 3 sources per answer (?) | 18,000 |
| Opens per day, way 1 | 18,000 × 1 in 3 clicked (?) + 4,000 from pasted links (?) | 10,000 |
| Opens per day, way 2 | 2,000 people × 5 opens each (?) | 10,000 |
| Average opens per second | 10,000 ÷ 100,000 | 0.1 |
| Busy-hour rate | 0.1 × 10 (?) | about 1 a second |
| One link in a company-wide announcement | 1,000 clicks (?) in 10 minutes = 1,000 ÷ 600 s | about 1.7 a second, all on one code |
| Codes in total | 50,000 documents (course example) × up to 10 sections (?) | at most 500,000 |
| New codes per day | new documents and newly cited sections (?) | about 500 |
| Opens to new codes | 10,000 ÷ 500 | about 20 to 1 |
| Storage for links | 500,000 × 200 bytes | about 100 MB |
| Click events per year | 10,000 × 365 × 100 bytes | about 365 MB |

Two ways of counting opens agree, a good sign. The most sensitive inputs: the busy-hour factor and the announcement spike.

The real message: **this is a small system**. All links fit in one machine's memory many times over, and one copy serves the busy hour easily. No sharding. The hard parts are permissions, moving documents, guessing and counting.

Code length is the one place where big numbers matter. With 62 characters (a to z, A to Z, 0 to 9):

- 6 characters give 62⁶, about 57 billion codes. With 500,000 in use, a random guess finds a real link about 1 time in 110,000.
- 7 characters give 62⁷, about 3.5 trillion codes. A random guess finds a real link about 1 time in 7 million.

## 5 · A first design

![First design: one link service, one table with an auto-numbered id, a 301 redirect and a click counter, with weak spots marked](../.gitbook/assets/diagrams/cs1-first-design.png)

*The obvious first design. The orange labels mark the weak spots that section 6 finds.*

The answer service saves each cited address in a table and gets back the row number, written in base 62 as the code (row 1 is `1`, row 62 is `10`, and so on). On a click, the link service reads the address, adds one to the row's click counter, and replies **301 Moved permanently** to the saved address.

A reasonable start: simple, no new kind of store, one machine carries the load, and codes never collide. The trouble only shows when you walk through the course's checklists.

## 6 · Where it breaks

**The codes are a list anyone can read.** Row numbers count up, so codes do too. Someone who sees `cite.example/4Fz` can try `4Fy` and `4G0` and walk through every link ever made. With the next problem, they can open them too.

**The link carries the key to the door.** The table saved the full address, share token included. Whoever has the short link now has a working share link. The permission check done so carefully at question time (Lesson 3.3) is skipped at click time.

**301 means "never ask me again".** [Lesson 1.3](../modules/m01-how-computers-talk/1-3-http.md) lists 301 among the "look elsewhere" codes. A **permanent** redirect tells the browser it may remember the answer, and most browsers do. From the second click on, the browser goes straight to the old address without asking us: no count, no new permission check after someone loses access, and after a move it keeps going to the old place.

**Moves break links.** The table holds an address, not a document: the original complaint, unsolved.

**One row takes every click.** "Clicks plus one" writes the same row on every open. During the announcement spike, each click waits its turn, slowed by bookkeeping nobody is waiting for.

**Duplicates split the counts.** One code per citation means 18,000 new codes a day, about 6.6 million a year, mostly for the same popular documents, with their clicks spread across them.

**One copy, used for years.** Short links live in documents for years. If the only copy restarts, every source link everywhere fails at once. The [traffic checklist](../kit/traffic-checklist.md) asks what happens when one copy is gone; here, everything.

**Link previews.** Chat apps fetch a pasted link to show a preview card, from their own server, not as a person. If that fetch reaches a title, a private document's title appears in the chat for everyone.

## 7 · A better design

![Better design: two stateless link services behind a load balancer, a shared cache, a key-value links store, an access check in the metadata store, a 302 redirect, and click events counted by a background job](../.gitbook/assets/diagrams/cs1-better-design.png)

*Every click is checked; nothing personal is cached at the edge; counting happens off the redirect path.*

What changed and why:

- **Store the document, not the address.** The links store maps a code to a document id (and section). The current address lives in the pipeline's metadata store, which ingestion already updates on a move. Share tokens are stripped before saving. Moves and leaky tokens are fixed in one step.
- **Random codes of 7 characters.** The link service draws a random code and saves it only if that code is free ("insert if absent"); on the rare clash, about 1 time in 7 million, it draws again. Sign-in plus a limit of, say, 60 unknown codes per person per minute makes guessing slow and visible.
- **One code per document.** A second key, document id to code, lets the answer service "get or create": the same document always gets the same link, and counts are not split.
- **A key-value store.** Every read is "the record for this exact key", what a key-value store does best (Lesson 5.5). A replica copies it for availability.
- **302 Found, with "do not cache".** A **temporary** redirect brings the browser back to us on every click, so every click is counted and checked, at the cost of one extra round trip.
- **Check access on every click.** May this person read this document? People without access get the "no access" page; unsigned visitors, such as preview fetchers, get a card with no title.
- **Cache-aside for the lookups, not for the decision.** Two shared entries are cached: code to document id (never changes) and document id to address (deleted on a move, with a 10-minute time to live as a safety net). Permission answers are never shared between people.
- **Counts in the background.** The service drops a click event into a queue and replies at once; a job counts in batches every few minutes. No hot row.
- **Two copies behind a load balancer.** Not for load, but so a restart does not break every link (Lesson 4.2).

## 8 · Trade-offs and decisions

### D-01 · Random 7-character codes
**Status:** proposed · 2026-12-08 · design group
**Context:** R-4 says codes cannot be guessed; F-1 says links stay short.
**Options:**
1. Row number in base 62 — shortest, but anyone can walk the list.
2. A hash of the document id, cut to 7 characters — same document, same code, but anyone who knows an id can compute it, and clashes remain.
3. Random 7 characters, saved only if free — unguessable, but needs a retry on a clash and a second key for "get or create".
**Decision:** Option 3.
**Trade-off accepted:** a slightly longer code, a retry path, and a second lookup key.
**Revisit when:** codes in use pass 50 million (guess ?), or links must be read aloud (drop look-alikes such as 0 and O).

### D-02 · 302 with "do not cache", not 301
**Status:** proposed · 2026-12-08 · design group
**Context:** R-3 needs access changes and moves to apply on the next click; F-5 needs counts.
**Options:**
1. 301 — fastest repeat clicks; then no counts, no checks, stale addresses.
2. 302 with "do not cache" — every click reaches us.
**Decision:** Option 2.
**Trade-off accepted:** one extra round trip per click, and our service on the path of every source link, for years.
**Revisit when:** p95 redirect time goes above 100 ms at the busy hour.

### D-03 · Access checked on every click; no CDN
**Status:** proposed · 2026-12-08 · design group
**Context:** F-3 and R-3. Our redirects depend on who is asking.
**Options:**
1. Cache redirects in a CDN (Lesson 4.1) — fast, but serves one person's answer to another.
2. Cache shared lookups ourselves; check access live — correct, a few milliseconds slower.
**Decision:** Option 2.
**Trade-off accepted:** every click costs an access check; if the metadata store is unreachable, links show "try again" instead of guessing.
**Revisit when:** access checks become the largest part of the redirect time.

### D-04 · Click counts written in the background
**Status:** proposed · 2026-12-08 · design group
**Context:** F-5 and R-5; the announcement spike puts every click on one row.
**Options:**
1. Update a counter per click — current, but slows the redirect; hot row.
2. Queue an event; count in batches — the redirect never waits; a crash may lose a few events.
**Decision:** Option 2.
**Trade-off accepted:** counts are up to 15 minutes behind and approximate.
**Revisit when:** someone needs exact counts, for example for billing.

### D-05 · Links do not expire by time
**Status:** proposed · 2026-12-08 · design group
**Context:** Links live in documents for years; all links take about 100 MB.
**Options:**
1. Expire after a year unused — frees codes nobody needs, but breaks old documents.
2. Never expire; a link retires only when its document is deleted — stable, costs a little storage.
**Decision:** Option 2.
**Trade-off accepted:** codes are never reused, and the short domain name must be kept forever ([Lesson 1.6](../modules/m01-how-computers-talk/1-6-dns.md)).
**Revisit when:** links are opened to people outside the company.

## 9 · What this case teaches

- **Estimate before you scale.** The numbers said "small" ([Lesson 2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md)). If the store ever outgrows a machine, the code is a natural shard key, spread by hash ([Lesson 5.3](../modules/m05-databases/5-3-sharding-and-federation.md)).
- **Status codes are design choices.** 301 and 302 look alike but decide who remembers the answer ([Lesson 1.3](../modules/m01-how-computers-talk/1-3-http.md)).
- **Pick the store from the question it must answer.** "Record for this exact key" means key-value ([Lesson 5.5](../modules/m05-databases/5-5-key-value-and-document-stores.md)).
- **Cache what is shared, check what is personal; delete on change, keep a TTL as the net** ([Lesson 4.1](../modules/m04-handling-traffic/4-1-content-delivery-networks.md), [Lesson 6.2](../modules/m06-caching/6-2-cache-aside.md)).
- **Replicas can lag.** On a miss for a brand-new link, ask the primary before saying "not found" ([Lesson 5.2](../modules/m05-databases/5-2-database-replication.md)).
- **Redundancy is about failure, not load.** Two copies even when one is enough ([Lesson 4.2](../modules/m04-handling-traffic/4-2-load-balancers.md)).
- **Work nobody waits for leaves the request path.** Counting moved to a queue, a preview of [Module 7](../modules/m07-asynchronism/README.md).

## 10 · Check yourself

1. Why do row numbers make poor codes here? **They count up, so anyone can walk through every link ever made.**
2. What do we lose with a 301 redirect? **The browser remembers it and stops asking us, so later clicks are not counted, not checked for access, and keep going to the old address after a move.**
3. Why does the links store hold a document id instead of an address? **Addresses change when documents move and may carry share tokens; the id stays the same, and the current address is looked up at click time.**
4. Why is there no CDN in front of the redirects? **Each redirect depends on who is asking, so an edge copy could send one person's answer to someone without access.**
5. The estimate says one machine is enough. Why run two copies? **So that a restart or a failure does not break every source link in every document at once.**

<details>

<summary>Sources and further reading</summary>

- Donne Martin, *The System Design Primer*: the exercise "Design Pastebin.com (or Bit.ly)" (code generation, read-heavy traffic, analytics). This case adapts the classic exercise to permissions and moving documents.
- roadmap.sh, System Design roadmap: nodes on HTTP, caching, key-value stores and load balancing.
- Microsoft Azure Architecture Center: "Cache-Aside pattern" and "Queue-Based Load Leveling pattern".

All text, numbers and examples in this case study are original; every number is an example.

</details>

<details>

<summary>Video script</summary>

Every answer our pipeline gives ends with its sources. And today, those sources are ugly.

Some are three lines long. Some are share links, with a secret token inside, so anyone holding the link can open the file. And some simply stop working a few months later, because someone tidied up the wiki.

People paste these links everywhere. Chats, tickets, other documents. So the team asks for something better. A short link for every source. Paste it anywhere. Open it, and you land on the document, wherever it lives now. But only if you're allowed to read it.

That's a classic exercise, the URL shortener, with two twists. Permissions, and documents that move.

[ pause ]

If you haven't tried it yet, pause here. Write your requirements, do a quick estimate, and draw a first design. Then come back.

[ pause ]

Let's start with the numbers. Two thousand people, six thousand questions a day, about three sources each. That's eighteen thousand citations a day. Say one in three gets clicked, plus a few thousand clicks on links pasted elsewhere. About ten thousand opens a day. Count it another way, five opens per person, and you land on ten thousand again. Good sign.

Ten thousand a day is about one tenth of a request per second. At the busy hour, maybe one a second. Even when a link goes into a company-wide announcement, we're talking about two a second, all on one link.

And storage? At most half a million links, a couple of hundred bytes each. About a hundred megabytes. That fits in memory many times over.

So here's the real lesson of the estimate. This system is small. No sharding. No big cluster. The hard parts are somewhere else.

[ pause ]

The first design almost everyone draws: one table, one service. Save the address, take the next row number, write it in base sixty-two as the code. When someone clicks, read the address, add one to a counter, and send a three-oh-one redirect.

It's simple, and it works on day one. Then you walk through the checklists.

Row numbers count up. So anyone can try the next code, and the next, and walk through every link ever made.

The table saved the full address, share token included. So the short link is a working key to the file, for anyone. The permission check we do so carefully at question time is skipped completely.

Three-oh-one means moved permanently. Browsers remember it. From the second click on, the browser goes straight to the old address without asking us. No count. No permission check. And when the document moves, our fix never reaches that browser.

Then the counter. Every click updates the same row. During that announcement, clicks queue up behind bookkeeping nobody is waiting for.

And there's only one copy. These links live in documents for years. One restart, and every source link everywhere is broken at once.

[ pause ]

So, the better design.

Store the document, not the address. The code points to a document id. The current address comes from the pipeline's metadata store, which already tracks moves. Tokens are stripped before anything is saved.

Use random codes, seven characters long. That's about three and a half trillion possible codes. With half a million in use, a random guess hits about one time in seven million. Save a code only if it's free, and on the rare clash, draw again. And keep one code per document, so counts aren't split.

The store is a key-value store, because every read is: give me the record for this exact code.

Send a three-oh-two, a temporary redirect, and tell the browser not to cache it. Now every click comes back to us. It costs one extra round trip. That's the price of checking every time.

And we do check every time. May this person read this document? If not, a polite page that reveals nothing, not even the title.

We use cache-aside for the shared lookups: code to document, and document to address. When a document moves, we delete that entry. We never share the permission answer between people. And there's no content delivery network in front, because every redirect depends on who is asking.

Two copies sit behind a load balancer. Not for load. For failure.

[ pause ]

One piece is left. The click counts. Instead of updating a row while the person waits, the service drops a small event into a queue and replies at once. A background job adds them up every few minutes. The counts run a little behind. Nobody minds.

That move, taking work nobody waits for out of the request, is the whole subject of the next module. In module seven, we look at queues, workers, and background jobs, starting with message queues.

</details>
