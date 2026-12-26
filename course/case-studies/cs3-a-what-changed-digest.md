# Case study 3 · A "what changed" digest for every team

**Best after:** [Module 10](../modules/m10-messaging-and-data-patterns/README.md) · Messaging and data patterns.

**Uses:** [2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md) · [5.4](../modules/m05-databases/5-4-denormalization-and-sql-tuning.md) · [6.2](../modules/m06-caching/6-2-cache-aside.md) · [7.4](../modules/m07-asynchronism/7-4-background-jobs.md) · [7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md) · [8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md) · [9.3](../modules/m09-monitoring/9-3-security-monitoring.md) · [9.4](../modules/m09-monitoring/9-4-usage-monitoring.md) · [10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md) · [10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md)

## 1 · The situation

The knowledge pipeline is working. People ask questions and get answers with citations. Now a new kind of request keeps arriving: "I don't want to ask. I want to be told."

A support lead wants to know each morning which troubleshooting pages changed. A new engineer wants to follow the "onboarding" topic. Almost everyone wants to hear when the company handbook changes. Nobody wants to open twenty documents to see what is different.

So the product owner writes a one-line brief: **follow a source, a folder or a topic, and get a digest of what changed, with a short AI summary of each change, in an in-app feed and in a daily message.** One rule is not up for discussion: a person only ever sees changes to documents they are allowed to read.

The company is the course's example: 2,000 people, 50,000 documents. Every other number here is an example or a guess.

## 2 · Try it first

Stop here. Spend 30 to 40 minutes on these first, on paper or with an AI assistant you then check:

1. **Requirements.** Write four or five functional requirements and three or four non-functional ones with numbers. What is out of scope?
2. **Estimates.** How many follows exist? How many changes happen a day? For each change, how many people should hear about it? How many feed entries, model calls and messages does that make a day, and what does the model cost? Use the [estimation sheet](../kit/estimation-sheet.md) and mark every input as known or guess.
3. **A first diagram.** Draw the parts from "a document was indexed" to "a message arrives". Which store holds what?
4. **The two hardest problems.** Name the two things most likely to go wrong. One hint only: think about what happens *after* the work is done.

Write your answers down. What follows is one possible answer, not the answer.

## 3 · Requirements

**Functional**

- **F-1** Follow and unfollow a source, a folder or a topic.
- **F-2** An in-app feed of changes, newest first, each with a short AI summary and a link to the document.
- **F-3** A daily message at a time each person chooses, in their own time zone, only if something changed.
- **F-4** Only changes to documents the person may read *now*.
- **F-5** Unsubscribe from the daily message in one click; set quiet hours.

**Non-functional** (all values are example proposals)

| Label | Requirement | Measured as |
|---|---|---|
| N-1 | Feed is fresh | A change appears in followers' feeds within 15 minutes of being indexed, for 95 out of 100 changes |
| N-2 | Feed opens quickly | p95 under 1 second |
| N-3 | Daily message is on time | Within 30 minutes of the chosen local time, for 99% of people |
| N-4 | No double messages | Zero duplicates expected; any duplicate is investigated |
| N-5 | Removed access is honoured | No change shown or sent after access is removed in the metadata store |
| N-6 | Cost stays in budget | Summary spend under $500 a month |

**Out of scope:** a push notification for every change; editing summaries; weekly themes across many documents; per-section permissions inside one document.

## 4 · Estimates

Shown working, following the [estimation sheet](../kit/estimation-sheet.md). Rounded on purpose.

| Step | Working (example inputs) | Result |
|---|---|---|
| Follows | 2,000 people (known) × 15 follows each (guess ?) | 30,000 |
| Changes a day | 50,000 documents × 4% changed a day (guess ?) | 2,000 |
| Changes in popular sources | 5% of changes (guess ?), each followed by about 1,500 people (guess ?) | 100 a day |
| Feed entries, popular | 100 × 1,500 | 150,000 a day |
| Feed entries, everything else | 1,900 changes × 20 followers each (guess ?) | 38,000 a day |
| Feed entries in total | 150,000 + 38,000 | **188,000 a day** |
| Busy-hour write rate | 188,000 ÷ 100,000 × 10 | about 20 a second |
| Feed opens | 2,000 × 2 a day (guess ?) | 4,000 a day |
| Daily messages | 2,000 × 60% who opt in (guess ?) | 1,200 a day |
| Tokens per summary | 1,500 in (old and new text, instructions) + 150 out | 1,650 |
| Cost per summary | 1,650 × $5 per million tokens (example price) | about 0.8 cents |

Three things jump out.

- **Writes beat reads.** 188,000 entries written a day; only about 5,200 feeds and digests read.
- **A few popular sources make most of the work.** 100 changes create 80% of the entries.
- **The model cost depends on what you summarize.** One summary per follower per change: 188,000 × 0.8 cents ≈ $1,550 a day, about $46,500 a month. One summary per change: 2,000 × 0.8 cents ≈ $16.50 a day, about $500 a month. Same feature, ninety times the bill.

Most sensitive inputs: followers per popular change, and what counts as one summary.

## 5 · A first design

![First design: one worker loops over followers, summarizes per follower, and a daily job sends everything at server time](../.gitbook/assets/diagrams/cs3-first-design.png)

*The first design: one worker per change, one summary per follower, access checked once, one daily loop. Numbers are examples.*

The indexer already publishes "document indexed" ([Lesson 10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md)). A new **digest worker** subscribes. For each change it finds the followers, checks each one's access, asks the model for a summary and writes it into a **feed table**: one row per person per change. The app reads a person's rows. At 08:00 server time, a **daily job** reads everyone's rows and sends 1,200 messages in one loop.

Why this is a reasonable start:

- **It is the right event.** Lesson 10.2's trap was racing the indexer on "document changed". After "document indexed", the new text is ready.
- **The pipeline does not change.** The digest is one more subscriber; if it falls behind, indexing does not notice.
- **The feed is a prepared answer.** Each person's rows are a materialized view ([Lesson 10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md)), so opening the feed is one quick read. This is called **fan-out on write**: the work of "who should see this" is done once, when the change happens.

## 6 · Where it breaks

Walked through the [antipattern checklist](../kit/antipattern-checklist.md), [job template](../kit/job-template.md) and [monitoring plan](../kit/monitoring-plan.md):

1. **The bill.** About $46,500 a month against a $500 budget, for the same summary paid for again per follower.
2. **The handbook reorganization.** Someone moves 5,000 handbook pages; each move goes to 2,000 followers. That is 10 million entries: at an example 1,000 writes a second, about 10,000 seconds, nearly three hours, while every other change waits in the same subscription. One noisy source starves everyone ([Lesson 8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md)).
3. **Access checked at the wrong moment.** Access is checked when the entry is written. Priya follows the "reorg plans" folder; at 10:00 she is removed from the group that can read it. Entries written at 09:00 stay in her feed, and tomorrow's message sends them to her inbox. Unfollows have the same flaw. The prepared copy has become a security problem.
4. **One loop at server time.** 08:00 on the server is night in another office. If the job crashes at person 700 and restarts, 700 people get the message twice: nothing records who was sent.
5. **Missing basics.** No unsubscribe, no quiet hours, and empty messages go out daily.
6. **Silent failure.** If the worker stops, feeds just look quiet, and nobody is alerted.

## 7 · A better design

![Better design: summarize once per change, fan out pointers only for small audiences, filter by current access when reading, schedule digests per person in local time](../.gitbook/assets/diagrams/cs3-better-design.png)

*The better design: write side does each piece of work once; read side merges, filters by current access and follows, and serves both the feed and the digest. Numbers are examples.*

**Summarize once, and less.** A **change summarizer** subscribes to "document indexed" and stores one summary per document version. It skips tiny edits (a fixed typo) and merges edits to the same document within an hour. Say that removes 40% (guess ?): 1,200 summaries a day. It also **batches**: ten small changes go in one model call and share the 500 tokens of instructions, so each change costs about 1,200 tokens, 0.6 cents. Result: 1,200 × 0.6 cents ≈ $7.20 a day, about $216 a month. The summarizer then publishes "change summarized".

**Fan out pointers, and only for small audiences.** A **fan-out worker** subscribes to "change summarized". It finds followers through an **index table**: followers by source, folder and topic ([Lesson 10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md)). Below an example threshold of 500 followers, it writes one small entry per follower: person, document, version, time. No summary text is copied; that stays in one place. Above the threshold, it writes the change once to a shared **popular list**. This is the **hybrid**: fan-out on write for the many small audiences, **fan-out on read** for the few huge ones. Entries drop from 188,000 to about 38,000 a day; the handbook reorganization becomes 5,000 rows, not 10 million. Each entry is an upsert keyed by person, document and version, so a repeated event adds nothing ([Lesson 7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md)).

**Filter when reading.** A **feed service** builds what a person sees: their own entries, plus recent popular-list changes for the popular sources they follow (one cached copy shared by everyone, refreshed when a popular change is summarized; [Lesson 6.2](../modules/m06-caching/6-2-cache-aside.md)). It keeps only items the person may read *now* and still follows, with one batched lookup in the metadata store, the place of truth, then joins the summaries. Priya's 09:00 entries are still stored, but from 10:00 the filter drops them. The fan-out worker also skips people who cannot read a document, but only to save work; the read filter is the guarantee. At 4,000 opens a day, the check is cheap.

**Send each digest once, at the right local time.** A **digest scheduler** runs every 15 minutes. It picks people whose chosen time has just passed in their own time zone (stored as a zone name, so daylight saving is handled), who are subscribed, are not in quiet hours and have no "sent" record for today. It puts one job per person on a **digest queue**. A **digest sender** builds the digest through the same feed service, so the same filter applies; skips it if empty; and sends it with an idempotency key of person plus local date. It writes the "sent" record last ([Lesson 7.4](../modules/m07-asynchronism/7-4-background-jobs.md), [Lesson 7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md)). A crash at person 700 now means 500 jobs still waiting, not 700 duplicates. Unsubscribe and quiet hours are read at send time, so a click counts for the very next digest.

**Keep it in its lane.** Digest work runs in its own subscriptions, behind the pipeline's urgent work, with a capped share of the model allowance. If the allowance runs short, summaries wait and questions are still answered; a late summary shows as "summary coming".

**Watch it.** Rows added to the [monitoring plan](../kit/monitoring-plan.md), all example proposals:

- **Delivery lag**, indexed to visible: p95 under 15 minutes; ticket if the oldest fan-out message is over an hour old.
- **Digests on time**: 99% within 30 minutes; page if a whole time zone's batch is missing.
- **Duplicates**: two sends for one person and date; ticket on any.
- **Permission canary**: a test account removed from a test folder must never see its changes. Any hit is an incident ([Lesson 9.3](../modules/m09-monitoring/9-3-security-monitoring.md)).
- **Cost**: spend per day, and per digest sent ($7.20 ÷ 1,200 ≈ 0.6 cents) ([Lesson 9.4](../modules/m09-monitoring/9-4-usage-monitoring.md)).
- **Usage**: unsubscribe and empty-digest rates; rising unsubscribes may mean noise.

## 8 · Trade-offs and decisions

In [decision log](../kit/decision-log.md) form, shortened.

**D-1 · Hybrid fan-out, threshold 500 followers.** *Accepted.* Context: a few popular sources made 80% of entries. Options: write for everyone; read for everyone; hybrid. Trade-off: two code paths, a merge on every read, a threshold to tune. Revisit when: the merge becomes the slow part.

**D-2 · Access and follows checked at read and send time.** *Accepted.* Context: access changes after fan-out (N-5). Options: at write; at read; both. Decision: both; read time is the guarantee. Trade-off: a lookup on every open and digest; someone who *gains* access sees only later changes. Revisit when: the lookup threatens N-2.

**D-3 · One summary per document version, batched, tiny edits skipped.** *Accepted.* Context: per-follower summaries cost about ninety times the budget. Trade-off: no personal summaries ("since *you* last looked"); merging adds up to an hour's delay. Revisit when: people ask for personal summaries and the budget allows.

**D-4 · Digests keyed by person and local date, "sent" written last.** *Accepted.* Context: retries and restarts must not double-send. Trade-off: a crash after the email service accepted the message but before "sent" is written may resend, unless the service honours the key. A rare duplicate beats a silently missed digest. Revisit when: duplicates exceed a handful a month.

**D-5 · Digest work below questions.** *Accepted.* Context: one shared model allowance. Trade-off: summaries run late on busy days. Module 12 calls this cap a bulkhead ([Lesson 12.3](../modules/m12-reliability-patterns/12-3-bulkhead.md)).

## 9 · What this case teaches

- **Estimate before you choose.** The reads-versus-writes count, not habit, decided the fan-out ([Lesson 2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md)).
- **Subscribe to the right moment.** "Document indexed", not "document changed" ([Lesson 10.2](../modules/m10-messaging-and-data-patterns/10-2-publisher-subscriber-and-priority-queue.md)).
- **A feed is a materialized view, and followers-by-source is an index table** ([Lesson 10.7](../modules/m10-messaging-and-data-patterns/10-7-sharding-materialized-view-and-index-table.md)).
- **Copy pointers, not content; share what is the same for everyone** ([Lesson 5.4](../modules/m05-databases/5-4-denormalization-and-sql-tuning.md), [Lesson 6.2](../modules/m06-caching/6-2-cache-aside.md)).
- **A prepared copy must never be the permission check.** Filter against the truth when reading ([Lesson 3.3](../modules/m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md)).
- **Schedules and sends need idempotency keys** ([Lesson 7.4](../modules/m07-asynchronism/7-4-background-jobs.md), [Lesson 7.5](../modules/m07-asynchronism/7-5-idempotent-operations.md)).
- **One popular source can starve everyone** ([Lesson 8.4](../modules/m08-performance-antipatterns/8-4-monolithic-persistence-and-noisy-neighbor.md)).
- **Measure cost per unit people see**, here per digest ([Lesson 9.4](../modules/m09-monitoring/9-4-usage-monitoring.md)).

## 10 · Check yourself

1. Fan-out on write versus fan-out on read? **On write, each change is copied to every follower's feed when it happens, so reading is cheap; on read, the feed is assembled from followed sources when opened, so writing is cheap.**
2. Why does the hybrid treat the handbook differently? **Its huge audience makes fan-out on write slow and costly; one shared copy, merged at read time, does the job.**
3. Priya lost access at 10:00. Why does the better design not send her the 09:00 change? **Feed and digest check current access in the metadata store when reading; a stored entry is never trusted as permission.**
4. Why one summary per document version rather than per follower? **It is the same for every reader, so making it once divides model cost by roughly the number of followers.**
5. The digest job crashes halfway and restarts. What prevents duplicates? **One job per person, an idempotency key of person plus local date, and a "sent" record checked before and written after sending.**

<details>

<summary>Sources and further reading</summary>

- Donne Martin, *System Design Primer*: the exercise "Design the Twitter timeline and search", for the classic fan-out reasoning that this case adapts.
- roadmap.sh, System Design roadmap: background jobs, idempotent operations and messaging topics.
- Microsoft Azure Architecture Center, cloud design patterns: "Publisher-Subscriber pattern", "Materialized View pattern", "Index Table pattern" and "Priority Queue pattern".
All text, examples and numbers on this page are original. Numbers are examples, not facts about any real pipeline.

</details>

<details>

<summary>Video script</summary>

Here's a request every knowledge team hears sooner or later. "I don't want to ask. I want to be told."

People want to follow a folder, a source, or a topic. And every morning they want a short digest. What changed, with a one-line summary of each change. Plus a feed in the app. And one rule that can't bend. You only ever see changes to documents you're allowed to read.

Before you go on, pause the video and try it yourself. Requirements. A rough estimate. A first drawing. Then come back.

[ pause ]

Let's start with numbers. All examples. Two thousand people, fifty thousand documents. Say each person follows fifteen things. Say four percent of documents change each day. That's two thousand changes.

Now, how many people hear about each change? Most changes have small audiences. Say twenty followers. But a few sources are popular. The company handbook is followed by nearly everyone. Say one hundred changes a day land in sources with about fifteen hundred followers each.

Multiply it out. The small ones make thirty-eight thousand feed entries. The popular ones make a hundred and fifty thousand. Together, about a hundred and eighty-eight thousand entries a day.

And how many feeds are actually read? About four thousand opens, and twelve hundred daily messages. So we write far more than we read. Remember that.

[ pause ]

Here's a first design, and it's not a silly one. The pipeline already publishes an event called "document indexed". That's the right moment, by the way. The new text is ready. A digest worker subscribes. For each change, it finds the followers, checks each one's access, asks the model for a summary, and writes a row into a feed table. One row per person per change. At eight in the morning, server time, a daily job sends everyone their message.

The feed is a prepared answer, a materialized view per person. Opening it is one quick read. This is called fan-out on write. The work happens once, when the change happens.

Now let's break it.

First, the bill. One summary per follower. About eight tenths of a cent each, times a hundred and eighty-eight thousand. Around forty-six thousand dollars a month. The budget is five hundred. And every follower gets the exact same summary.

Second, the handbook. Someone reorganizes it. Five thousand pages move. Each move goes to two thousand people. That's ten million rows. Nearly three hours of writing, and every other change waits behind it.

Third, and this is the scary one. Access was checked when the row was written. Priya loses access to a folder at ten. The rows written at nine are still in her feed. Tomorrow morning, they land in her inbox.

Fourth, eight o'clock server time is the middle of the night somewhere else. And if the job crashes at person seven hundred and restarts, seven hundred people get it twice.

[ pause ]

So, a better design. Four changes.

One. Summarize once. The summary depends on the document, not the reader. So a summarizer makes one summary per document version. It skips tiny edits. It merges edits made within an hour. And it batches ten small changes into one model call, so they share the instructions. Now it's about twelve hundred summaries a day, around seven dollars. Roughly two hundred dollars a month.

Two. Fan out pointers, and only for small audiences. A fan-out worker finds followers using an index table. Under five hundred followers, it writes a tiny pointer per person. No summary text, just which document and which version. Over five hundred, it writes the change once, to a shared popular list. That's the hybrid. Write for the many small audiences. Read for the few huge ones. The handbook reorganization is now five thousand rows, not ten million.

Three. Check access when reading. A feed service merges your pointers with the popular list, then keeps only what you can read right now, and still follow. It asks the place of truth, the metadata store. Priya's old rows are still stored. They just never get shown. The prepared copy is never the permission check.

Four. Send each digest once, at your time. A scheduler runs every fifteen minutes and picks the people whose local time just arrived. It skips anyone in quiet hours, unsubscribed, or already sent today. One job per person. The sender uses a key of person plus date, skips empty digests, and writes "sent" last. A crash now means some jobs are still waiting. Not duplicates.

[ pause ]

Then we watch it. How long from indexed to visible in the feed. Whether each time zone's digests went out. Any duplicate sends. A permission canary, a test account that must never see a folder it lost. And the cost per digest, about six tenths of a cent.

The big lesson? Don't copy a famous answer. Count first. Here, writes beat reads, and a few popular sources did most of the work. That count chose the design.

Next, in module eleven, we look at design and implementation patterns. How to replace old parts safely, how to put helpers beside services, and how a gateway gives many services one front door.

</details>
