# Case study 2 · A crawler for public documentation

**Best after:** [Module 8](../modules/m08-performance-antipatterns/README.md).

**Uses:** [1.3 HTTP](../modules/m01-how-computers-talk/1-3-http.md), [1.6 DNS](../modules/m01-how-computers-talk/1-6-dns.md), [2.3 Estimates](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md), [4.5 Horizontal scaling](../modules/m04-handling-traffic/4-5-horizontal-scaling.md), [6.1 Where caches live](../modules/m06-caching/6-1-where-caches-live.md), [7.1 Message queues](../modules/m07-asynchronism/7-1-message-queues.md), [7.3 Back pressure](../modules/m07-asynchronism/7-3-back-pressure.md), [7.4 Background jobs](../modules/m07-asynchronism/7-4-background-jobs.md), [7.5 Idempotent operations](../modules/m07-asynchronism/7-5-idempotent-operations.md), [7.6 Putting it together](../modules/m07-asynchronism/7-6-putting-it-together.md), [8.2 Chatty I/O](../modules/m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md), [8.3 Synchronous I/O](../modules/m08-performance-antipatterns/8-3-synchronous-io-and-improper-instantiation.md), [8.5 Retry storm and no caching](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md).

## 1 · The situation

People keep asking the knowledge pipeline questions it cannot answer: "Which settings does our database tool accept?", "What does this standard say about date formats?" The answers live outside the company, in the public documentation of the tools the company uses: vendor docs sites, standards pages, project handbooks.

The team wants that documentation in the index. Someone drafts a list, and it is long. Say **2,000 sites** with about **5 million pages** in all (both example numbers). Some sites change every day (release notes, a fast-moving product). Most change a few times a month. Some have not changed in years.

These sites belong to other people. Each owner decides what may be fetched, how fast, and on what terms. Many publish a **robots file** (`robots.txt`, a short text file at the root of a site that says which paths automated visitors may fetch, and sometimes how long to wait between requests). A crawler that ignores it, or simply goes too fast, gets blocked. It deserves to be.

The job: a **crawler**, a program that fetches pages, finds the links in them, and fetches those too, keeping 5 million pages fresh enough to be useful without being a nuisance to anyone.

## 2 · Try it first

Stop here. Before reading on, spend **30 to 45 minutes** with paper or the [design document template](../kit/design-doc-template.md) and answer:

1. **Requirements.** What must the crawler do? What does "fresh enough" mean, in a number? What does "polite" mean, in a number? What is out of scope?
2. **Estimates.** With the [estimation sheet](../kit/estimation-sheet.md): how many pages do you need to fetch each day? How many each second? How much storage? Write down every guess.
3. **A first diagram.** Boxes and arrows from the site list to the existing ingestion queue.
4. **The two hardest problems.** Which two things will hurt most at this size? Write one sentence on how you might handle each.

Then read on and compare. Your design will differ; what matters is whether you can say why.

## 3 · Requirements

**Functional**

- **F-1** Fetch pages only from sites on an approved list, each with a named owner inside the team. Follow links within those sites, never beyond them.
- **F-2** Obey each site's robots file and stated crawl delay. Respect the site's terms; a site whose terms forbid automated use stays off the list.
- **F-3** Find new pages, notice changed pages, and remove pages that are gone (404 or 410).
- **F-4** Send only pages whose text really changed to the existing ingestion queue.

**Non-functional** (all example proposals)

| Label | Requirement |
|---|---|
| N-1 Freshness | Pages that change often (about 10%): checked at least once a day. All others: at least once every 30 days. |
| N-2 Politeness | At most one request every 2 seconds per site, or slower if its robots file asks. Back off the whole site on 429 or 503. |
| N-3 Isolation | One slow or broken site never holds up the others. |
| N-4 Safe repeats | Any fetch or processing job can run twice with no duplicate pages in the index. |

**Out of scope:** the open web, pages behind sign-in, and the answering side (the existing pipeline handles chunks, embeddings and answers).

## 4 · Estimates

Using the [estimation sheet](../kit/estimation-sheet.md), every input a **guess (?)**.

| Step | Working | Result |
|---|---|---|
| Pages | 2,000 sites × 2,500 pages (?) | 5 million |
| Daily checks, fast pages | 10% × 5 million, every day | 500,000 a day |
| Daily checks, other pages | 4.5 million ÷ 30 days | 150,000 a day |
| New pages found (?) | about 1% of 5 million | 50,000 a day |
| Fetches per day | 500,000 + 150,000 + 50,000 | about 700,000 |
| Average per second | 700,000 ÷ 100,000 | about 7 |
| Plan for catch-up | × 2 | about 15 a second |
| Fetches in progress | 15 a second × 1 second each (?) (Little's law) | about 15 |
| Polite limit per site | 86,400 seconds ÷ 2 seconds | 43,200 a day |
| Average need per site | 700,000 ÷ 2,000 sites | 350 a day |
| Biggest site, one full pass | 200,000 pages (?) × 2 seconds | 400,000 s ≈ 4.6 days |

Two things stand out. Our own machines are not the limit: about 15 fetches at once is small. **Politeness is the limit.** The biggest site cannot be fully re-fetched more than about once every five days, so the crawler must choose which pages to check.

Now bandwidth and storage, with a raw page of about 100 KB (?):

| Step | Working | Result |
|---|---|---|
| Download everything every time | 700,000 × 100 KB | 70 GB a day |
| Re-checks answered "not modified" (?) | 80% of 650,000 | 520,000 short replies |
| Full downloads | 130,000 changed + 50,000 new | 180,000 a day, about 18 GB |
| Text really changed (?) | half of the 180,000 | 90,000 pages a day to ingestion, about 1 a second |
| Raw pages, latest copy only | 5 million × 100 KB | 500 GB before compression |
| Records per URL | 5 million × 1 KB | 5 GB |
| Chunks for the index | 5 million × about 4 | 20 million chunks |
| Vectors | 20 million × 1,024 × 4 bytes | about 80 GB |

The last line is the surprise worth taking to the team: the main pipeline's example index was a few gigabytes, and this one source is about fifty times that.

## 5 · A first design

![A first crawler: a seed list feeds one crawl script that looks up each host, fetches every page every night, checks every link in a URL table, sends every page to ingestion and retries failures at once](../.gitbook/assets/diagrams/cs2-first-design.png)

*The obvious first version: one loop, run every night, doing everything in order.*

One program reads the seed list. For each URL it looks up the host's address, fetches the page, pulls out the links, asks the URL table "have I seen this link?" for each one, adds the new ones to its list, and sends the page to ingestion. If a fetch fails, it tries again at once, up to five times. Every night it starts over.

It is a reasonable start. It is easy to explain, easy to run on one machine, and it works perfectly on ten sites. Many crawlers start out this way.

## 6 · Where it breaks

Walk the [antipattern checklist](../kit/antipattern-checklist.md) over the diagram, arrow by arrow.

- **Synchronous I/O** ([8.3](../modules/m08-performance-antipatterns/8-3-synchronous-io-and-improper-instantiation.md)). The loop waits for each page before asking for the next. At one second each, 5 million pages take 5 million seconds: about **58 days**, for a job meant to finish overnight. The processor sits idle almost all that time.
- **Chatty I/O** ([8.2](../modules/m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md)). A docs page has, say, 100 links. One query per link is 500 million queries a night to the URL table, almost all answering "yes, seen it".
- **No caching** ([8.5](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md)). The script asks DNS for the same 2,000 hosts 5 million times ([1.6](../modules/m01-how-computers-talk/1-6-dns.md)). Worse, it downloads all 5 million pages though most have not changed, and sends them all to be re-embedded: 70 GB a day of downloads and millions of embedding calls to learn nothing.
- **Retry storm** ([8.5](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md)). A site answers 503 because it is struggling, or 429 because we are too fast. The script tries again at once, five times. Speed it up with more copies and every copy does the same. We turn a site's bad minute into a bad hour, and get blocked.
- **No politeness.** Nothing limits requests per site, and nothing reads robots files. To finish in an 8-hour night (about 29,000 seconds), the biggest site alone would need 200,000 ÷ 29,000, about 7 requests a second: fourteen times our own polite limit.
- **Traps.** Some sites generate pages without end: a calendar with a "next month" link forever, or a search page where every filter and sort order makes a new URL (`?sort=date&page=2&lang=en`...). The same page also hides under many addresses (with and without a trailing slash, with tracking tags). The list never stops growing.
- **No memory.** The list lives in the program. A crash at 3 a.m. loses the night's place, and a re-run sends duplicates downstream.

## 7 · A better design

![A polite crawler: a scheduler sets due times; the URL frontier releases one URL per host at a time to many fetch workers that use a DNS and robots cache and ask only for changed pages; process workers drop duplicates, add new URLs back and send changed text to ingestion, whose queue length slows the scheduler](../.gitbook/assets/diagrams/cs2-better-design.png)

*The crawl becomes a set of small jobs joined by queues. Politeness lives in one place, the frontier.*

**The URL frontier** (the list of URLs waiting to be fetched) is now a queue with **one lane per site** ([7.1](../modules/m07-asynchronism/7-1-message-queues.md)). Each lane remembers when its site may next be asked, from the 2-second default or the robots file's crawl delay, whichever is longer. A lane releases its next URL only when that time has passed. Many sites are served at once; no single site is hurried.

**Fetch workers** run many requests at once and never sit idle waiting ([8.3](../modules/m08-performance-antipatterns/8-3-synchronous-io-and-improper-instantiation.md)); more can be added when needed ([4.5](../modules/m04-handling-traffic/4-5-horizontal-scaling.md)). Each keeps a **DNS and robots cache** per site, refreshed when its time to live runs out or once a day ([6.1](../modules/m06-caching/6-1-where-caches-live.md)).

**Conditional requests** ([1.3](../modules/m01-how-computers-talk/1-3-http.md)). With each page we keep the site's **ETag** (a version label the server gives the page) and **Last-Modified** date. The next fetch sends them back: "only send this if it changed". An unchanged page answers **304 Not Modified** with no body. In the estimate, that cut 70 GB a day to about 18.

**Failures.** On 429 or 503 the worker pauses the **whole site's lane**, honouring Retry-After when given, rather than retrying the one URL. Other failures retry a few times with growing waits and jitter ([7.6](../modules/m07-asynchronism/7-6-putting-it-together.md)). A 404 or 410 becomes a "remove this page" job. What still fails goes to **dead letters** for a person.

**Raw pages go to storage; the queue carries only a reference.** The process queue holds the URL, the storage address and a hash, not 100 KB of HTML. (Module 10 gives this a name, [claim check](../modules/m10-messaging-and-data-patterns/10-5-claim-check-and-asynchronous-request-reply.md); you will meet it later.)

**Process workers** clean the page, then remove duplicates in two ways:

- **Duplicate URLs.** Each link is rewritten to one standard form (lower-case host, no `#` part, tracking tags removed, query parameters sorted, the page's declared canonical address preferred), then checked against the seen-URL store **in one batch per page**, not one call per link.
- **Duplicate content.** A **hash** of the cleaned text (a short code that changes if any character changes) catches exact copies. A **fingerprint** built so that nearly identical texts get nearly identical codes catches near-copies, such as the same page under two product versions.

**Trap rules** cap what any site can add: a maximum link depth, a maximum number of URLs per site, at most a few query parameters, and no URL whose path repeats itself.

**The scheduler** sets each page's next due time from its history: changed since last time, halve the interval (not below 1 day); unchanged, double it (not above 30). A site's sitemap, when it lists change dates, is a useful hint.

**Back pressure** ([7.3](../modules/m07-asynchronism/7-3-back-pressure.md)). When the ingestion queue passes a set length, the scheduler releases fewer URLs. The crawl is never urgent; questions are.

**Safe repeats** ([7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md)). A fetch job is keyed by URL and due time; a process job by URL and content hash; pages are upserted by their standard URL. Replaying a day, or the dead letters, does no harm.

**Watching freshness.** The share of fast pages checked in the last day, the oldest overdue URL in each tier, the 304 rate, errors and pauses per site, and dead letters above zero.

## 8 · Trade-offs and decisions

In the [decision log](../kit/decision-log.md) format, shortened.

**D-01 · Politeness is enforced in the frontier, not in each worker.** *Options:* each worker throttles itself (simple, but ten workers can all hit one site); a shared lane per site. *Decision:* one lane per site. *Trade-off:* the frontier is now a part that must not fail, and a site with many pages cannot be crawled faster than its lane allows. *Revisit when:* a site owner offers a higher limit in writing.

**D-02 · Re-check by observed change rate.** *Options:* everything every night (impossible, section 6); a fixed interval for all (wastes checks on static pages, misses fast ones); an adaptive interval from 1 to 30 days. *Decision:* adaptive. *Trade-off:* a page that suddenly starts changing is caught late, up to 30 days. *Revisit when:* freshness complaints cluster on slow-tier pages.

**D-03 · Near-duplicates are linked, not dropped.** *Options:* index every copy (bigger index, repeated answers); drop near-copies (may lose a version-specific detail). *Decision:* keep one canonical page in the index; record the copies in the URL store so answers can cite either. *Trade-off:* a small but important difference between versions can be missed. *Revisit when:* people report wrong-version answers.

**D-04 · Keep only the latest raw copy of each page.** *Options:* keep history (several times the 500 GB); keep latest only. *Decision:* latest only, compressed. *Trade-off:* we cannot show what a page said last month. *Revisit when:* someone needs "what changed" history (see [Case study 3](cs3-a-what-changed-digest.md)).

## 9 · What this case teaches

- **Estimate before you build** ([2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md)): the 58-day night and the 4.6-day biggest site settled the design before any code.
- **HTTP status codes drive behaviour** ([1.3](../modules/m01-how-computers-talk/1-3-http.md)): 304 saves bandwidth, 429 and 503 mean slow down, 404 means remove.
- **Cache what repeats** ([1.6](../modules/m01-how-computers-talk/1-6-dns.md), [6.1](../modules/m06-caching/6-1-where-caches-live.md)): DNS answers, robots rules, versions of pages.
- **Queues turn one big loop into small jobs** ([7.1](../modules/m07-asynchronism/7-1-message-queues.md), [7.4](../modules/m07-asynchronism/7-4-background-jobs.md)) that survive a crash.
- **Back pressure protects what matters more** ([7.3](../modules/m07-asynchronism/7-3-back-pressure.md)).
- **Idempotency makes replay safe** ([7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md)), and dead letters make failure visible ([7.6](../modules/m07-asynchronism/7-6-putting-it-together.md)).
- **The antipattern checklist finds real problems** ([8.2](../modules/m08-performance-antipatterns/8-2-chatty-io-and-extraneous-fetching.md), [8.3](../modules/m08-performance-antipatterns/8-3-synchronous-io-and-improper-instantiation.md), [8.5](../modules/m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md)), and every fix is one you already know.

## 10 · Check yourself

1. What limits this crawler's speed: our machines or something else? **Politeness: each site's limit. About 15 fetches at once is easy; the biggest site still needs days for one full pass.**
2. What does a 304 answer save, and what must we have kept to get it? **The page body; we must have kept the page's ETag or Last-Modified date from the last fetch.**
3. Why pause a whole site on a 429, rather than retrying that one URL later? **The site is telling us we are too fast overall; retrying other URLs on the same site would keep the pressure on, a small retry storm.**
4. Name two kinds of crawler trap and one rule against each. **An endless calendar (a maximum depth, no repeating paths); filters and sort orders creating endless URLs (few query parameters allowed, a maximum number of URLs per site).**
5. Why does the process queue carry a reference instead of the page? **The page can be 100 KB; a small message keeps the queue light, and the page waits in storage (the claim check idea from Module 10).**

<details>

<summary>Sources and further reading</summary>

- Donne Martin, *The System Design Primer*: the "Design a web crawler" exercise, for the classic shape of the problem.
- roadmap.sh, System Design roadmap: "Back of the Envelope Calculations", "HTTP", "DNS", "Message Queues", "Back Pressure", "Idempotent Operations" and the performance antipatterns nodes.
- Microsoft Azure Architecture Center: the "Chatty I/O", "Synchronous I/O", "Retry Storm" and "No Caching" antipatterns; the "Retry", "Throttling", "Queue-Based Load Leveling" and "Claim-Check" patterns.
- The Robots Exclusion Protocol (IETF RFC 9309) and HTTP conditional requests (IETF RFC 9110, ETag and Last-Modified).

All text and examples in this case study are original. Sites, page counts, sizes, rates and times are examples, not facts about any real pipeline or website.

</details>

<details>

<summary>Video script</summary>

People keep asking our pipeline questions it can't answer. Which settings does this database tool accept? What does that standard say about dates? The answers are out there, in public documentation. Vendor docs sites. Standards pages. So the team says: let's crawl them.

The list is long. Say two thousand sites, about five million pages. Some change every day. Most change a few times a month. Some haven't changed in years.

And here's the first thing to hold on to. These sites belong to other people. Each owner decides what we may fetch, and how fast. Many publish a robots file that says so. If we ignore it, or just go too fast, we get blocked. And we deserve to be.

[ pause ]

Before going on, pause the video and try it yourself. Requirements, a rough estimate, a first diagram, and the two hardest problems. Half an hour. Then come back.

[ pause ]

Let's estimate. Say one page in ten changes often, and we check those every day. That's five hundred thousand. The rest, every thirty days. That's another hundred and fifty thousand a day. Add some new pages. About seven hundred thousand fetches a day. Divide by a hundred thousand seconds. About seven a second.

Seven a second is nothing. One small machine could do that. So what's hard?

Politeness. Say we promise one request every two seconds per site. Our biggest site has two hundred thousand pages. One full pass takes four hundred thousand seconds. Almost five days. We can't refresh that site every night, however many machines we buy. The limit isn't us. It's them. So the crawler has to choose which pages to check.

[ pause ]

Now the first design. The obvious one. One program, one loop. Read a URL. Look up the address. Fetch the page. Pull out the links. For each link, ask a table: have I seen this? Send the page to ingestion. If anything fails, try again at once, five times. Every night, start over.

It works beautifully on ten sites. Then let's walk the antipattern checklist over it.

Synchronous input and output. The loop waits for each page. At a second each, five million pages take fifty-eight days. For a nightly job.

Chatty input and output. A hundred links a page, one question each. Five hundred million questions a night, nearly all answered "yes, seen it".

No caching. We ask for the same two thousand addresses five million times. We download every page, changed or not, and re-embed it all.

Retry storm. A site says "slow down", and we try again at once, five times. Add copies of the script, and every copy does it. We turn their bad minute into a bad hour.

And two more. Traps: a calendar with a "next month" link forever. A search page where every sort order is a new address. The list never ends. And no memory: crash at three in the morning, and the night's work is lost.

[ pause ]

So here's the better design. The heart of it is the frontier, the list of addresses waiting to be fetched. It becomes a queue with one lane per site. Each lane knows when its site may next be asked. Two seconds, or longer if the robots file says so. Many sites are served at once. None is hurried.

Fetch workers run many requests at once, and keep a small cache of addresses and robots rules.

And they ask politely. With each page we keep the version label the site gave us, called an ETag, and the date it last changed. Next time, we send them back. Only send this if it changed. If not, the site answers three-oh-four, not modified, with no body. In our example that cuts downloads from seventy gigabytes a day to about eighteen.

When a site says slow down, we pause its whole lane, and wait as long as it asks. Other failures retry a few times, with growing waits. What still fails goes to dead letters, for a person.

Raw pages go to storage. The queue carries only a note saying where. Later in the course, you'll see a name for that.

Process workers clean each page and remove duplicates. Links are tidied into one standard form and checked in one batch per page. A hash of the text catches exact copies. A fingerprint catches near copies, like the same page for two product versions. And trap rules cap what any site can add.

Then the scheduler. If a page changed, check it twice as often. If it didn't, half as often. Between one day and thirty.

And if the ingestion queue gets too long, the scheduler slows down. The crawl is never urgent. Questions are.

[ pause ]

Every job can run twice safely. And we watch freshness: how many of the fast pages were checked today, and the oldest page that's overdue.

Notice something. Nothing here is new. Status codes from Module one. Estimates from Module two. Queues, back pressure and safe repeats from Module seven. The checklist from Module eight. The case just put them together.

But how would we actually know the crawler is healthy? Which numbers, which alerts, and who gets woken up? That's Module nine: monitoring. See you there.

</details>
