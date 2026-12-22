# Key points · 8.5 Retry storm and no caching

## What this lesson covers
at: callers retrying a struggling service so eagerly
The **retry storm** (retrying a struggling service so eagerly it stays down) and **no caching** (redoing the same expensive work): symptoms, causes, how to spot and fix them.

## Redialling keeps the line down
at: A popular shop's phone line goes down for a minute.
The line goes down for a minute. Everyone redials at once, the switchboard fails again, and again. The fault lasted a minute; **redialling** kept it down for half an hour.

## The binder by the phone
at: a clerk is asked the same question fifty times a day
Asked "what time do you close on Saturday?" fifty times a day, the clerk walks to the binder every time. She never writes it on a card by the phone.

## When retries turn harmful
at: is what happens when many callers retry too fast
Retries are good: many failures are brief. A **retry storm** is many callers retrying too fast, too often or in too many layers, so a briefly struggling service can't recover. It falls over in waves.

## Retries multiply
at: each layer adds its own retries
Each layer adds its own retries, all returning together. Three tries in the chat app times three in the question service is **up to nine calls** per question, just when the provider is weakest.

## Fixing retries
at: retry in **one layer**, usually the one closest
Retry in **one layer**; cap at two or three tries. Use **exponential backoff** (1, 2, 4 seconds) with **jitter**. Retry only errors that can succeed later. Past a budget, stop; persistent failures need a circuit breaker.

![How a retry storm grows, and the fix](../../.gitbook/assets/diagrams/m08-retry-storm.png)

## No caching
at: is the antipattern of recomputing or re-fetching
A **cache** keeps an expensive result for reuse. **No caching** redoes work that changes rarely and is asked often. Signs: the same requests fill logs; a step is slow every time, not only the first.

## Why it's skipped, why it hurts
at: caching adds a decision (how long to keep things
Caching adds a decision and a risk, so it's skipped. But you pay **full price** for every repeat, and repeats use up the allowance new work needs on a rate-limited path.

## What to cache
at: find work that is both **expensive** and **repeated**
Cache work that is **expensive**, **repeated** and **changes slowly**. Decide what makes it stale, and put everything that changes the result in the key, including **who is asking** where permissions matter.

## Why it matters
at: A retry storm turns a blip into an outage.
- A retry storm turns **a blip into an outage**.
- Retry settings multiply only on the bad day.
- No caching is **paying twice**.
- Ask of each arrow who retries; of each step, is it done twice?

## Storm on the model provider
at: Retry storm on the model provider.
Chat app and question service each retry three times at once: during a slowdown, **nine calls** per question. Fix: only the question service retries, with growing random waits; the chat app says "answers are slow right now".

## Embed only what changed
at: The nightly run fetches every document, chunks it
The nightly run re-embeds every chunk, though most haven't changed. Store a **hash** with each chunk and embed only new or changed ones. Repeated questions and group lookups can be cached too, with care.
