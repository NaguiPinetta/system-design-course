# Lesson 8.5 · Retry storm and no caching

**Covers:** the retry storm (callers retrying a struggling service so eagerly that they keep it down) and no caching (doing the same expensive work again and again when its result could be kept), for each the symptoms, why it happens, how to spot it in a design and how to fix it. **Does not cover:** how caches are filled and kept fresh ([Module 6](../m06-caching/README.md)), circuit breakers and other reliability patterns in depth (Module 12), or idempotent operations that make retries safe ([Module 7](../m07-asynchronism/README.md)).

## 1 · The idea

A popular shop's phone line goes down for a minute. Everyone who gets a busy tone presses redial at once, and keeps pressing. When the line comes back, a thousand calls arrive in the same second, the switchboard fails again, and the redialling starts over. The fault lasted a minute. The redialling kept the line down for half an hour.

In the back of the same shop, a clerk is asked the same question fifty times a day: "What time do you close on Saturday?" Each time, she walks to the office, opens the binder and reads the answer. She never writes it on a card by the phone.

**Retry storm.** A **retry** is trying a failed call again. Retries are good: many failures are brief (a moment of overload, a dropped connection), and a second try often works. [Lesson 1.3](../m01-how-computers-talk/1-3-http.md) drew the line: a 5xx error or a 429 ("too many requests") often means "try again later"; a 4xx means "fix the request". A **retry storm** is what happens when many callers retry too fast, too often, or in too many layers at once, so the extra calls overwhelm a service that was only briefly struggling and stop it from recovering.

- *Symptoms:* the number of calls to a service jumps far above the number of real requests during an incident; a short fault turns into a long outage; the service recovers, then falls over again in waves; logs show the same request attempted many times within a second.
- *Why it happens:* each layer adds its own retries, which seems prudent locally. The chat app retries, the question service retries, the client library inside it retries. Retries happen at once, or after the same fixed wait for everyone, so callers return together. Some retry errors that will never succeed, such as "not allowed".
- *Why it hurts:* retries multiply. Three tries in the chat app times three in the question service is up to nine calls for one question, all arriving exactly when the provider is least able to handle them. Each call also holds a worker while it waits (Lesson 8.3).
- *How to fix it:* retry in **one layer**, usually the one closest to the struggling service, and make the others pass errors up. Cap the number of tries (two or three). Wait between tries, and make the wait grow each time (**exponential backoff**: 1 second, then 2, then 4) with a small random extra (**jitter**) so callers do not return in step. Retry only errors that can succeed later, and respect a "retry after" time if the service gives one. Past a time budget, stop and tell the person. When failures are persistent, stop calling for a while altogether; that is a **circuit breaker** (Module 12). And make sure an operation is safe to repeat before retrying it (Module 7).

![How a retry storm grows, and the fix](../../.gitbook/assets/diagrams/m08-retry-storm.png)

*Top: two layers each try three times, with no wait, so one question can become nine calls to a struggling provider. Bottom: one layer retries, with growing, random waits.*

**No caching.** A **cache** keeps the result of expensive work so the next request for the same thing can reuse it (Module 6). No caching is the antipattern of recomputing or re-fetching the same result over and over, when it changes rarely and is asked for often.

- *Symptoms:* the same requests, with the same answers, fill the logs; bills grow with traffic for work that does not change; a step is slow every time, never only the first time.
- *Why it happens:* caching adds a decision (how long to keep things, how to remove stale ones) and a risk (serving something outdated or something a person may not see). Skipping it is simpler. Early on, traffic is low and the cost is unnoticed.
- *Why it hurts:* you pay full price, in time and money, for every repeat. On a path with a slow or rate-limited step, every repeat also uses up the allowance that new work needs.
- *How to fix it:* find work that is both **expensive** and **repeated**, with a result that **changes slowly**, and keep the result. Decide, for each item, what makes the copy stale and how it is removed, and include in the key everything that changes the result, including who is asking where permissions matter. Module 6 covers the how. Not everything should be cached: results that change constantly, or that depend on details that differ every time, gain little.

The two meet in an incident: without a cache, every request reaches the struggling service, and retries multiply that load.

## 2 · Why it matters

- **A retry storm turns a blip into an outage.** Most outside services have brief bad minutes. Whether your users notice depends mostly on how your retries behave.
- **Retries are invisible until they matter.** A few settings in several places multiply only on the day the provider struggles.
- **No caching is paying twice for the same thing.** In a pipeline where model and embedding calls cost money and allowance, repeats are a direct cost.
- **Both are easy to check in a design.** Ask for every arrow: who retries, how many times, how long between? And for every expensive step: is the same work ever done twice?

## 3 · In our pipeline

- **Retry storm on the model provider.** The model provider is the slowest, most limited and most outside part of the question path, so it is where retries matter most. Suppose the chat app retries three times on any error and the question service also retries three times, immediately. The provider has a two-minute slowdown and starts answering "too many requests". Each question becomes up to nine calls; the provider's limit fills faster; more calls fail; more retries follow. The fix: only the question service retries, at most three times, with growing random waits, only on errors that can succeed later; the chat app shows "answers are slow right now" rather than retrying silently; and if most calls are failing, the question service stops calling for a short while and says so.
- **No caching of embeddings.** The nightly run fetches every document, chunks it, and sends every chunk to the embedding service, though most chunks have not changed. If each chunk's text is stored with a short fingerprint (a **hash**, a short code computed from the text that changes whenever the text does), the run can embed only new or changed chunks and reuse the rest.
- **No caching of repeated questions and lookups.** Many people ask the same few questions. A person's group memberships are looked up on every question. Both can be cached with care, as Module 6 shows.

Questions to bring to the team:

- Which layers retry calls to the model provider and the embedding service, how many times, and with what waits?
- What share of chunks change on a typical day? Does ingestion skip unchanged chunks?
- What are the ten most-asked questions this month, and how often were they asked?

## 4 · Try it

Use these example numbers. Ten minutes.

> At the busy hour, 6 questions a second. The model provider has a slowdown and fails half of all calls for two minutes. Chat app: up to 3 tries, no wait. Question service: up to 3 tries per attempt it receives, no wait. Ingestion: 50,000 chunks; on a typical day, 2% change (example).

1. In the worst case, how many model calls can one question cause?
2. During the slowdown, roughly how many calls a second could reach the provider, compared with the normal 6?
3. Redesign the retries. What is the worst case now?
4. With hashes, how many chunks does a typical nightly run embed, instead of 50,000?

**What you should see:** (1) 3 × 3 = 9 calls. (2) With half of all calls failing, each question averages about 2 calls, so about 12 a second: double the load on a provider that was already struggling. If it gets worse and nearly every call fails, up to 9 × 6 = 54 a second. (3) One layer retries, at most 3 tries in total with growing random waits: at most 3 calls per question, spread over seconds, and fewer once a circuit breaker stops calls during a long fault. (4) 2% of 50,000 = 1,000 chunks, plus new ones: about fifty times less work, money and allowance each night.

## 5 · Check yourself

1. What is a retry storm? **Many callers retrying a struggling service too fast, too often or in too many layers, so the extra calls keep it from recovering.**
2. Why do retries in several layers multiply? **Each layer retries every failure it sees, including failures of retries below it; three tries in two layers is up to nine calls.**
3. What are backoff and jitter? **Waiting longer before each new try (for example 1, 2, 4 seconds), plus a small random extra so callers do not all return at the same moment.**
4. Which errors should not be retried? **Errors that will not succeed later, such as "not allowed" or "bad request" (most 4xx); retry 5xx and 429, respecting any "retry after" time.**
5. When is a result worth caching? **When the work is expensive, the same request repeats often, and the result changes slowly; with a key that includes everything that changes it, such as permissions.**

## 6 · Design note

In section 8 of your design document (risks and bottlenecks), write a retry rule for every outside call (model, embedding service, sources, index): which layer retries, how many tries, the waits, which errors, and the time budget. Then list the repeated expensive work in the pipeline and, for each, whether it should be cached and what would make the cached copy stale.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Performance antipatterns for cloud applications" (overview), "Retry Storm antipattern" and "No Caching antipattern".
- roadmap.sh, System Design roadmap: "Performance Antipatterns" section, "Retry Storm" and "No Caching" nodes.
- Microsoft Azure Architecture Center: "Retry pattern" and "Circuit Breaker pattern" (Module 12 covers both).

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

A popular shop's phone line goes down for a minute. Everyone who gets a busy tone presses redial. And keeps pressing. When the line comes back, a thousand calls arrive in the same second. The switchboard fails again. And the redialling starts over.

The fault lasted a minute. The redialling kept the line down for half an hour.

And in the back of the same shop, a clerk is asked the same question fifty times a day. What time do you close on Saturday? Each time, she walks to the office, opens the binder, and reads the answer. She never writes it on a card by the phone.

Those are the last two antipatterns.

[ pause ]

First, the retry storm. A retry is trying a failed call again. And retries are good. Many failures are brief, and a second try often works. In lesson one point three we drew the line. A five hundred error, or "too many requests", often means try again later. A four hundred error means fix the request.

A retry storm is when many callers retry too fast, too often, or in too many layers at once. The extra calls overwhelm a service that was only briefly struggling, and stop it from recovering.

You'll see the number of calls to a service jump far above the number of real requests. A short fault turns into a long outage. The service recovers, then falls over again, in waves.

Why does it happen? Each layer adds its own retries, which seems sensible locally. The chat app retries. The question service retries. The library inside it retries. They retry immediately, with no wait. Or they all wait exactly the same time, so they all come back together.

And retries multiply. Three tries in the chat app, times three in the question service, is up to nine calls for one question. All arriving exactly when the provider can least handle them.

[ pause ]

The fix has a few parts. Retry in one layer only, usually the one closest to the struggling service. Cap the tries at two or three. Wait between them, and make the wait grow each time. One second, then two, then four. That's called exponential backoff. Add a small random extra, called jitter, so callers don't come back in step.

Retry only errors that can succeed later. Respect a "retry after" time if the service gives one. Set a time budget, and past it, stop and tell the person. And when failures keep coming, stop calling for a while. That's a circuit breaker, which we'll meet in module twelve.

[ pause ]

The second antipattern is no caching. A cache keeps the result of expensive work, so the next request for the same thing can reuse it. No caching means recomputing the same result over and over, when it rarely changes and is often asked for.

You'll see the same requests, with the same answers, again and again in the logs. Bills that grow with traffic, for work that doesn't change. A step that's slow every single time, not just the first time.

It happens because caching adds decisions. How long to keep things. How to remove stale ones. And a risk, of showing something outdated, or something a person may not see. Skipping it is simpler.

The fix: find work that's expensive, repeated, and slow to change. Keep the result. Decide what makes the copy stale. And put everything that changes the result into the key, including who is asking. Module six covers how.

[ pause ]

In our pipeline, the model provider is where retries matter most. It's the slowest, most limited part of the question path. Say both the chat app and the question service retry three times, at once. The provider has a two-minute slowdown. Each question becomes up to nine calls. The limit fills faster. More calls fail. More retries.

The fix: only the question service retries, at most three times, with growing random waits. The chat app shows "answers are slow right now", instead of retrying silently. And if most calls are failing, the question service stops calling for a short while, and says so.

And no caching? Picture the nightly run sending every chunk to the embedding service, though most haven't changed. Store a short fingerprint of each chunk's text, called a hash. Then embed only the chunks whose hash changed. If two percent change on a typical day, that's about fifty times less work, money, and allowance.

For your design document, write a retry rule for every outside call. Which layer, how many tries, what waits, which errors. And list the repeated expensive work, with what would make a cached copy stale.

Next, in the capsule, we'll ask an AI assistant to review a design for all ten antipatterns, and check what comes back.

</details>
