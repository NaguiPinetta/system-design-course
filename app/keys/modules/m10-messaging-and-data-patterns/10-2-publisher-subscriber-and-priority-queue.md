# Key points · 10.2 Publisher/subscriber and priority queue

## What this lesson covers
at: publisher/subscriber (one event, a copy for every interested part)
**Publisher/subscriber** (a copy of each event for every interested part) and the **priority queue** (urgent work first), with problem, solution, uses, costs and diagram signs; events versus commands; **starvation**.

## The weather warning
at: A local radio station reads the weather warning once
The station reads it **once**. Farmers, captains and school heads each react differently. The station doesn't know who listens, and **someone new can tune in** tomorrow without any change.

## One event, many reactions
at: One thing happens and several parts need to react
If the sender calls each receiver, it must know them all and wait for them all. Instead the **publisher** sends to a **topic**; each **subscription** is its own queue, and the broker copies every message into each.

## Queue versus topic
at: A queue gives each message to one consumer
A queue gives each message to **one consumer**; a topic gives **a copy to each subscription**. Inside one subscription, workers can still compete.

## Events, not commands
at: The message is usually an event, not a command.
An **event** says what happened: "document 42 changed". A **command** says what to do. Events let each subscriber decide. The event format becomes **a contract** with readers you may not know.

## When pub/sub fits
at: Several independent reactions to the same event
Use it for **several independent reactions**, likely to grow, from a sender that shouldn't wait for or know its receivers.

## When it does not
at: With only one receiver, a plain queue is simpler.
Not with one receiver, when every reaction **must succeed**, or for a fixed order. Costs: who reacts to what is **harder to see**, duplicates, and a stalled subscriber piles up messages.

## Spot pub/sub
at: One box sending to a box labelled
A box sending to a "topic" or "event bus", with arrows fanning out to **different** boxes. **Past-tense event names** ("document.changed") are a strong sign.

![The change detector publishes a document changed event once to a topic; separate subscription queues deliver copies to the indexer, the audit log and a freshness tracker, and an owner notifier is added later without changing the publisher](../../.gitbook/assets/diagrams/m10-pub-sub.png)

## Urgent behind routine
at: Some messages matter more than others
A first-in, first-out queue makes urgent messages wait behind thousands of routine ones. **Priority queue**: one queue with priorities, or **separate queues** per priority. Separate queues are easier to see and watch.

## Three priority traps
at: If high-priority work never stops, low-priority work never runs.
- **Starvation:** reserve workers, guarantee a share, or use **aging**.
- **Priority inflation:** priority comes from **rules**, not mood.
- **No overtaking:** a started job finishes first; keep jobs short.

## When priorities fit
at: Work with clearly different urgency
Use them when work has **clearly different urgency**, each kind with its own target: for example, a person's request in minutes and a bulk scan in hours.

## When they do not
at: When everything is equally urgent
Not when all is equally urgent, or when the system is **too slow overall**: priority only decides who waits. An older low-priority message can undo a newer urgent one; **version checks** guard against that.

## Spot a priority queue
at: Two or more queues labelled by urgency
Queues labelled "urgent", "bulk", "high", "low" feeding the same worker, or one marked "by priority". Look for **how workers split** between them; if there is no note, ask.

## Why it matters
at: Pub/sub lets the pipeline grow without surgery.
- **Grow without surgery:** a new reaction is a new subscriber.
- **Priorities protect promises people notice.**
- **Hidden costs:** unknown subscribers and starved work are invisible on a quiet day.

## Document changed as an event
at: When the change detector finds an edited, new or deleted document
The detector publishes one event: id, source, version, kind of change. The **indexer**, **audit log** and a **freshness tracker** subscribe. An owner notifier can be added later without changing the detector.

## Clearing the cache too early
at: A trap: cache invalidation on the wrong event.
If the cache clears on "document changed", it may refill from **the old index** before the indexer finishes. Fix: subscribe to **"document indexed"**. Ask of every subscriber: does it react to the right moment?

## Three levels of urgency
at: Access changes and deletions** are the most urgent
1. **Access changes and deletions:** a security matter.
2. **A person's request:** a few minutes.
3. **Nightly bulk and rebuilds:** hours.

## A sensible start
at: A sensible start: two queues, urgent and bulk
Two queues, urgent and bulk. One or two workers **only for urgent**; the rest check urgent first. Alert if the oldest bulk message is **older than a day**: the sign of starvation.

## Questions for the team
at: Which parts would want to hear about every document change
Who wants every document change, now and next year? How fast must **a removed permission** disappear from answers? Can a bulk rebuild **delay an urgent fix**?
