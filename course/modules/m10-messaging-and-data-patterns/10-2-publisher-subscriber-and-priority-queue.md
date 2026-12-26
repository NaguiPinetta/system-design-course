# Lesson 10.2 · Publisher/subscriber and priority queue

**Covers:** publisher/subscriber (one event, a copy for every interested part) and the priority queue (urgent work goes before routine work), each with its problem, solution, uses, costs and diagram signs; events versus commands; starvation and how to prevent it. **Does not cover:** plain queues and competing workers (Lesson [10.1](10-1-queue-based-load-leveling-and-competing-consumers.md)), fast and bulk lanes as a task queue feature (Lesson [7.2](../m07-asynchronism/7-2-task-queues.md)), keeping events in order (Lesson [10.3](10-3-pipes-and-filters-and-sequential-convoy.md)), or storing every event as the record of truth (Lesson [10.8](10-8-event-sourcing-and-cqrs.md)).

## 1 · The idea

A local radio station reads the weather warning once. Farmers, ferry captains and school heads all hear it and each does something different. The station does not phone them one by one or know who is listening, and someone new can tune in tomorrow without the station changing anything.

**Publisher/subscriber** (often shortened to pub/sub)

- *The problem.* One thing happens and several parts need to react. If the sender calls each directly, it must know them all, wait for them all, and change whenever a new one is added. One slow receiver holds up everyone.
- *The solution.* The sender, called the **publisher**, sends one message to a named channel called a **topic**. Each part that cares, a **subscriber**, has a **subscription** to the topic: in effect, its own queue. The messaging system, often called a **message broker**, puts a copy of every message into every subscription. The publisher knows only the topic, not who listens.
- *What is new here.* Lesson 7.1 ended with this shape and set it aside. The key differences from a plain queue:
  - **A queue gives each message to one consumer; a topic gives a copy to each subscription.** Inside one subscription, several workers can still compete (Lesson 10.1).
  - **The message is usually an event, not a command.** An event says what happened, in the past tense: "document 42 changed, now version 7". A command says what to do: "re-index document 42". Events let each subscriber decide its own reaction; commands tie the sender to one receiver.
  - **The event format becomes a contract** with readers you may not know. Renaming a field can break a subscriber nobody told you about.
- *When to use it.* Several independent reactions to the same event; reactions likely to grow over time; a sender that should not wait for, or know about, its receivers.
- *When not to.* With only one receiver, a plain queue is simpler. When the sender needs to know that every reaction succeeded, pub/sub gives no such answer. When reactions must happen in a fixed order, remember that subscribers do not wait for each other. The costs: it is harder to see who reacts to what, each subscriber must cope with duplicates, and a subscriber that stops reading piles up messages until someone notices.
- *How to recognise it on a diagram.* One box sending to a box labelled "topic", "event bus" or "events", with arrows fanning out to several *different* boxes, each labelled with what it does. Event names in the past tense ("document.changed") are a strong sign.

![The change detector publishes a document changed event once to a topic; separate subscription queues deliver copies to the indexer, the audit log and a freshness tracker, and an owner notifier is added later without changing the publisher](../../.gitbook/assets/diagrams/m10-pub-sub.png)

*Publish once, a copy for each subscriber. The dashed row was added later; the publisher did not change.*

**Priority queue**

- *The problem.* Some messages matter more than others, but a first-in, first-out queue serves them in arrival order. An urgent message waits behind thousands of routine ones.
- *The solution.* Let more important messages be handled first. There are two forms. **One queue with priorities:** each message carries a priority, and the queue hands out higher ones first. **Separate queues per priority:** a high queue and a low queue, with either more workers on the high queue or workers that always check it first. Lesson 7.2 called the second form fast and bulk lanes. Separate queues are easier to see and to watch; a single queue with priorities is simpler to send to.
- *What is new here.* Three traps the pattern warns about:
  - **Starvation.** If high-priority work never stops, low-priority work never runs. The defences: keep some workers for the low queue only, guarantee a share (for example, one in five jobs taken from the low queue), or raise the priority of anything that has waited too long, called **aging**.
  - **Priority inflation.** If anyone can mark work urgent, soon everything is. Priority must come from rules ("a person's request beats a schedule"), not from the sender's mood.
  - **No overtaking a job already started.** A worker halfway through a long bulk job finishes it before taking the urgent one. Short jobs, or splitting big ones into small pieces (Lesson 7.2), keep the urgent wait short.
- *When to use it.* Work with clearly different urgency, each with its own target.
- *When not to.* When everything is equally urgent, priority adds rules and no benefit. When the system is simply too slow overall, priority only decides who waits; fix the capacity (Lesson 10.1). When two priorities carry messages about the same thing, an older low-priority message can be processed after a newer urgent one and undo it; version checks guard against that (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)). The costs: more queues or rules to run, and a starvation guard to tune.
- *How to recognise it on a diagram.* Two or more queues labelled by urgency ("urgent", "bulk", "high", "low") feeding the same kind of worker, or one queue marked "by priority". Look for a note on how workers split between them; if there is none, ask.

## 2 · Why it matters

- **Pub/sub lets the pipeline grow without surgery.** A new reaction is a new subscriber, not a change to the part that detects changes. A broken subscriber does not stop the others.
- **Priorities protect the promises people notice.** Someone who fixes a page and searches for it five minutes later judges the whole system by what they see.
- **Both hide costs that only show later.** Unknown subscribers and starved low-priority work are invisible on a quiet day.

## 3 · In our pipeline

**"Document changed" as an event.** When the change detector finds an edited, new or deleted document, it publishes one event: document id, source, version and kind of change. Subscribers, each with its own subscription:

- **The indexer** fetches, chunks, embeds and writes the new version (Lesson 10.3 splits this further).
- **The audit log** records what changed and when.
- **A freshness tracker** counts changes per source, showing which sources have gone quiet.
- Later, perhaps, **an owner notifier**. No change to the detector is needed.

**A trap: cache invalidation on the wrong event.** It is tempting to subscribe the answer cache (Module [6](../m06-caching/README.md)) to "document changed". But subscribers do not wait for each other. The cache may be cleared *before* the indexer has written the new chunks; the next question refills it from the old index, and the stale answer stays cached. The fix: the indexer publishes "document indexed" when it finishes, and the cache subscribes to that. Ask of every subscriber: does it react to the right moment?

**Priorities on the document path.** Three kinds of work compete for the embedding workers:

- **Access changes and deletions** are the most urgent. Someone removed from a group, or a document withdrawn, must disappear from answers quickly. This is a security matter, not a convenience.
- **A person's request**, such as "re-index this page now" after a fix, comes next, with a target of a few minutes.
- **The nightly bulk scan and full rebuilds** come last, with a target of hours.

A sensible start: two queues, urgent and bulk; one or two workers kept for urgent work only; all other workers check urgent first; and an alert if the oldest bulk message is older than a day, the sign of starvation.

Questions to bring to the team:

- Which parts would want to hear about every document change, today and next year?
- How quickly must a removed permission disappear from answers, and does anything guarantee it?
- Can a bulk rebuild delay a person's urgent fix today?

## 4 · Try it

For each situation, decide: **queue** (one receiver) or **topic** (several), and if it is work for the embedding workers, **urgent** or **bulk**. Ten minutes.

1. A document was deleted at the source.
2. A nightly scan finds 4,000 changed pages.
3. A person presses "refresh this page in search".
4. Saving each question and answer for a quality review next week.
5. A source's permissions change: a team loses access to a folder.
6. A full rebuild after changing the chunk size.

**What you should see:** (1) Topic: the indexer removes its chunks, the audit log records it, the cache forgets answers built on it (after the indexer finishes). Urgent: deleted content must not keep being served. (2) Topic for the 4,000 events; the indexing is bulk. (3) Urgent: a person is waiting. It can still be an ordinary "document changed" event, with the urgency set by a rule. (4) Queue: one receiver, nobody waits. (5) Topic, and the most urgent of all: it is about who may see what. (6) Bulk, split into one small job per document so urgent work can slip in between.

## 5 · Check yourself

1. What is the main difference between a queue and a topic? **A queue gives each message to one consumer; a topic gives a copy of each message to every subscription.**
2. Why are pub/sub messages usually events rather than commands? **An event says what happened and lets each subscriber decide how to react; a command ties the sender to one receiver and one action.**
3. Name one cost of pub/sub. **It is harder to see who reacts to an event; subscribers do not wait for each other; the event format becomes a contract with unknown readers.**
4. What is starvation, and one way to prevent it? **Low-priority work never running because high-priority work keeps arriving; prevent it with reserved workers, a guaranteed share, or aging.**
5. When does a priority queue not help? **When everything is equally urgent, or when the system is too slow overall: priority then only decides who waits.**

## 6 · Design note

In section 5 of your design document, list the events the pipeline publishes (past-tense names) and, for each, its subscribers and what each does. Then write the priority levels on the document path, what puts work in each, the target time for each, and the rule that stops the lowest level from starving.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Publisher-Subscriber pattern" and "Priority Queue pattern".
- Gregor Hohpe and Bobby Woolf, *Enterprise Integration Patterns* (Addison-Wesley, 2003): "Publish-Subscribe Channel", "Event Message" and "Command Message".
- Lesson 7.2 of this course, for fast and bulk lanes in a task queue.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A local radio station reads the weather warning once. Farmers hear it. Ferry captains hear it. School heads hear it. Each tuned in for their own reasons, and each does something different.

The station doesn't phone them one by one. It doesn't know who's listening. And someone new can tune in tomorrow without the station changing a thing.

[ pause ]

That's the first pattern today. Publisher, subscriber. People often say pub-sub.

The problem: one thing happens, and several parts need to react. If the part where it happens calls each of them directly, it has to know them all. It has to wait for them all. And it has to change every time someone new wants to know. One slow receiver holds up everyone.

The solution: the sender, called the publisher, sends one message to a named channel, called a topic. Each part that cares, called a subscriber, has a subscription. Think of it as its own private queue. The messaging system puts a copy of every message into every subscription. The publisher only knows the topic.

Notice the difference from last lesson. A queue gives each message to one worker. A topic gives a copy to every subscriber. And inside one subscription, several workers can still compete.

[ pause ]

Two things make pub-sub work well.

First, the message is usually an event, not a command. An event says what happened, in the past tense. Document forty-two changed. A command says what to do. Re-index document forty-two. Events let each subscriber decide its own reaction.

Second, each subscriber goes at its own pace. If the audit writer is slow, it builds up its own backlog. The indexer doesn't notice. And if the audit writer breaks for an hour, its messages wait in its own subscription until it comes back. Nothing is lost, and nobody else is held up.

The costs? It gets harder to see who reacts to what. If I change this event, what breaks? The event's format becomes a promise to readers you may not know. And subscribers don't wait for each other.

That last one bites. Say we subscribe the answer cache to "document changed", so it clears old answers. But the cache might clear before the indexer has written the new version. The next question refills the cache from the old index. And now the stale answer is cached again. The fix is to let the indexer publish its own event, "document indexed", and have the cache listen to that.

On a diagram, look for one box sending to a topic, with arrows fanning out to several different boxes. Past-tense event names are a strong clue.

[ pause ]

The second pattern is the priority queue.

The problem: some work matters more, but a normal queue serves things in arrival order. An urgent message waits behind thousands of routine ones.

The solution comes in two forms. One queue where each message carries a priority, and higher ones go first. Or separate queues, an urgent one and a bulk one, with workers that check urgent first, or some workers kept for urgent only. In module seven we called those fast and bulk lanes.

The pattern warns about three traps. Starvation: if urgent work never stops, bulk work never runs. So keep a few workers for bulk, or guarantee it a share, or raise the priority of anything that's waited too long. Priority inflation: if anyone can mark things urgent, soon everything is. Priority should come from rules. And no overtaking: a worker halfway through a long job finishes it first. Small jobs keep the urgent wait short.

And when doesn't it help? When everything is equally urgent, it just adds rules. And when the system is simply too slow, priority only decides who waits. Fix the capacity first. One more catch: if an old bulk message and a new urgent one are about the same document, the old one might be handled last and undo the new one. Version checks, from module seven, guard against that.

[ pause ]

In our pipeline, the change detector publishes "document changed". The indexer subscribes. So does an audit log, and a freshness tracker. Next year, maybe an owner notifier. The detector never changes.

And on the document path, three levels. Most urgent: access changes and deletions. If someone loses access to a folder, its content must leave the answers fast. That's security. Next: a person who just fixed a page and pressed refresh. Last: the nightly scan and full rebuilds.

For your design document, list your events and their subscribers, then your priority levels, their targets, and the rule that stops bulk work from starving.

Next: building ingestion as a line of separate steps, and keeping edits to the same document in order.

</details>
