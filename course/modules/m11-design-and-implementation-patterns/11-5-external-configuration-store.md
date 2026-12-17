# Lesson 11.5 · External configuration store

**Covers:** the external configuration store (keeping settings such as chunk size, model name, retrieval top-k and source schedules in one place outside the code): the problem, the solution, when to use it, when not to, how to spot it on a diagram, and the habits that make it safe (versions, an audit trail, checks before a change goes live, and secrets kept in a separate secret store). **Does not cover:** how a service is checked and restarted after a bad change (Lesson [9.1](../m09-monitoring/9-1-health-and-availability-monitoring.md)), who may read or change what in general (Lesson [9.3](../m09-monitoring/9-3-security-monitoring.md)), or how copies of the same data drift apart and catch up (Lesson [3.3](../m03-availability-and-consistency/3-3-weak-eventual-and-strong-consistency.md)).

## 1 · The idea

Think of a restaurant where the day's prices are printed inside every menu. A change in the price of fish means reprinting every menu, and on a busy night some tables get the old one. Now think of a restaurant with a chalkboard by the door. One person changes one line, and every waiter reads the same board. The chalkboard is the external configuration store.

A **setting** (or configuration value) is a choice the software reads rather than a rule it contains: how long a chunk is, which embedding model to call, how many results to fetch, when to visit each source. Settings change far more often than code, and different environments (a test copy, the live system) need different values.

- *The problem:* settings are scattered. Some are written into the code, some in a file shipped with each service, some in a spreadsheet someone keeps. Changing one means building and **redeploying** (installing a new version of) the service, often several services at once. Copies disagree: the chunker thinks chunks are 500 tokens long while the retrieval service assumes 400. Nobody can say what value was live last Tuesday, or who changed it.
- *The solution:* keep settings in one **external configuration store**, a small service or database whose only job is to hold settings, outside every application. Each service reads what it needs when it starts, and either checks again from time to time or is told when a value changes. Every change creates a new **version** with an author, a time and a reason (an **audit trail**), so the previous value can be restored in one step. Values are checked before they are accepted: a chunk size of minus one, or a model name nobody recognises, is refused.
- *When to use it:* several services share settings; settings change between releases; you run more than one environment; you need to know who changed what, and when; you want to switch something on for one source before all of them.
- *When not to:* one small service whose settings change once a year, where a file shipped with the code is simpler and easier to read. Even where it fits, the store costs something. It is one more part to run, and if it is down when a service starts, that service may not start at all, so services keep a last-known-good copy. Values cached in each service mean a change takes effect at slightly different moments in different places. And changing live behaviour without a release skips the testing that releases get, so a bad value can do as much damage as bad code.
- *How to recognise it on a diagram:* one box labelled "config store" or "settings" with thin, often dashed, arrows going *out* to many services, labelled "read at start" or "watch for changes", and a single arrow *in* from an admin tool or a person. If settings live in each service's own box, the pattern is absent.

**Secrets belong somewhere else.** Passwords, API keys and access tokens are also values a service reads, but they must not sit in plain configuration where anyone who can read settings can read them. They go in a **secret store** (sometimes called a vault): encrypted, with tighter permissions, every read logged, and values that can be replaced (rotated) without touching code. The config store holds only a *reference*, such as "the embedding provider key is the secret named `embed-key`", never the key itself.

![An external configuration store: one versioned source of settings read by every pipeline service, with secrets kept apart](../../.gitbook/assets/diagrams/m11-config-store.png)

*One place for settings, with a version and an author on every change. Services read the store and keep a last-known-good copy; the store holds only a pointer to each secret. Values are examples.*

## 2 · Why it matters

- **Settings are where pipelines quietly drift.** Two services that disagree about chunk size or model name produce wrong answers with no error at all. One source of truth removes a whole class of silent bugs.
- **Change becomes fast and reversible.** Raising top-k from 8 to 12, or pausing a noisy source, takes a minute and can be undone in a minute, without waiting for a release.
- **"What changed?" gets an answer.** When answer quality drops on Thursday, the first question in any investigation is what changed. A versioned store with an audit trail answers it; a dozen scattered files do not.
- **Speed cuts both ways.** A change that skips the release process also skips its tests. The store needs its own guard rails: checks on values, a second person for risky keys, and a rollback that is one click.

## 3 · In our pipeline

Here is an example of what the pipeline's settings could look like in one store, grouped by the part that reads them:

| Key | Example value | Read by | What a change does |
|---|---|---|---|
| `chunking.size_tokens` | 500 | Chunker, retrieval | New chunks only; old chunks stay until re-indexed |
| `chunking.overlap_tokens` | 50 | Chunker | New chunks only |
| `embedding.model` | `embed-v2` | Embedding workers, retrieval | Needs a full re-index; never change alone |
| `retrieval.top_k` | 8 | Retrieval | Takes effect on the next question |
| `sources.wiki.schedule` | every night at 02:00 | Scheduler | Next run uses the new time |
| `sources.tickets.enabled` | true | Scheduler | Pauses or resumes that source |
| `embedding.api_key` | secret `embed-key` | Embedding workers | A reference only; the key lives in the secret store |

The table shows the pattern's real lesson: not all settings are equal. Top-k is safe to change live. The model name is not: the vector index holds vectors made by one model, and questions embedded with another model will match badly. So the store marks `embedding.model` as a key that changes only together with a planned re-index, and refuses a casual edit. Chunk size sits in between: it is safe to change, but documents chunked before and after the change differ until the next full re-index, so write down when that will happen.

Three more details. Every service logs the configuration version it is running with, so a dashboard can show "retrieval on version 41, chunker still on 40" (Lesson [9.5](../m09-monitoring/9-5-instrumentation-visualization-and-alerts.md)). A risky change can go to the test environment first, or to one source first. And if the store is unreachable, each service carries on with the last version it read and raises an alert, rather than stopping.

Questions to bring to the team:

- Where do the chunk size, model name and top-k live today, and how many copies of each exist?
- How long does it take to change one of them, and can we see who changed it last?
- Is any password or key written in a settings file or in code?

## 4 · Try it

Here are six values. For each, decide: **config store, safe to change live**, **config store, change only with a plan**, **secret store** or **keep in code**. Ten minutes.

1. The number of chunks retrieval fetches per question.
2. The password the ingestion service uses for the metadata store.
3. The name of the embedding model.
4. The order of steps inside the chunker (split, then clean, then measure).
5. The time the nightly wiki scan starts.
6. The key for the answer model's provider.

**What you should see:** (1) Config store, safe live: it affects only the next question and is easy to undo. (2) Secret store: a password must never be in plain settings. (3) Config store, with a plan: changing it without a full re-index breaks matching. (4) Keep in code: this is logic, not a setting, and it should change only with a tested release. (5) Config store, safe live. (6) Secret store, with the config store holding only its name. If you put (4) in the config store, notice the trap: settings that encode behaviour turn the store into a second, untested programming language.

## 5 · Check yourself

1. What problem does an external configuration store solve? **Settings scattered across code and files, which need a redeploy to change, disagree between services, and leave no record of who changed what.**
2. Name two costs of the pattern. **One more part to run (services need a last-known-good copy if it is down), changes reaching services at slightly different moments, and live changes that skip release testing.**
3. Why should the embedding model name not be changed like top-k? **The index holds vectors from one model; questions embedded with another model match badly, so the change must come with a full re-index.**
4. Where do API keys go, and what does the config store hold instead? **In a secret store with tighter permissions and logged reads; the config store holds only the secret's name.**
5. How do you recognise the pattern on a diagram? **One settings box with read arrows out to many services and a single change arrow in from an admin tool.**

## 6 · Design note

In section 6 of your design document (deep dives), list every setting the pipeline depends on, with its current value, where it lives today, which parts read it, and one of three labels: safe to change live, change only with a plan, or secret. Name who may change each group, and how a bad change is rolled back.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "External Configuration Store pattern".
- Adam Wiggins, "The Twelve-Factor App" (2011), section III "Config": keep configuration separate from code.
- Microsoft Azure Architecture Center: guidance on storing application secrets apart from configuration.

All text and examples in this lesson are original. Setting names and values are examples.

</details>

<details>

<summary>Video script</summary>

Picture a restaurant that prints the day's prices inside every menu. The price of fish goes up, and someone has to reprint every single menu. On a busy night, some tables still get the old one.

Now picture a restaurant with a chalkboard by the door. One person changes one line, and every waiter reads the same board.

That chalkboard is the pattern in this lesson. The external configuration store.

[ pause ]

First, a word. A setting is a choice the software reads, rather than a rule it contains. How long a chunk is. Which embedding model to call. How many results to fetch for each question. When to visit each source. Settings change far more often than code. And a test copy of the system needs different values from the live one.

Here's the problem. Settings end up scattered. Some are written into the code. Some sit in a file shipped with each service. Some live in a spreadsheet someone keeps. To change one, you build and redeploy the service. Sometimes several services at once. And copies disagree. The chunker thinks chunks are five hundred tokens long. Retrieval assumes four hundred. Nothing crashes. The answers just get quietly worse. And nobody can tell you what value was live last Tuesday, or who changed it.

[ pause ]

The solution is the chalkboard. One store, outside every application, whose only job is to hold settings. Each service reads what it needs when it starts. Then it either checks again now and then, or gets told when something changes.

Every change creates a new version. Who changed it, when, and why. That's the audit trail. So going back to the old value is one step. And values get checked before they're accepted. A chunk size of minus one, or a model name nobody recognises, is refused.

When should you use it? When several services share settings. When settings change between releases. When you run more than one environment. When you need to know who changed what. Or when you want to try something on one source before all the others.

When not? One small service whose settings change once a year. A file shipped with the code is simpler.

And even when it fits, there are costs. It's one more part to run. If it's down when a service starts, that service might not start, so every service keeps a last-known-good copy. Changes reach different services at slightly different moments. And here's the big one. A live change skips the testing a release gets. A bad value can do as much damage as bad code.

On a diagram, look for one settings box with thin arrows going out to many services, read at start, and one arrow coming in from an admin tool.

[ pause ]

One more rule. Secrets don't go in there. Passwords, API keys, access tokens. They belong in a secret store. Encrypted, tighter permissions, every read logged, and easy to replace. The config store holds only the secret's name. Never the secret itself.

[ pause ]

In our pipeline, the store might hold the chunk size, five hundred tokens. The overlap. The embedding model name. Retrieval's top-k, say eight. The schedule for each source, and whether each source is switched on.

And here's the real lesson. Not all settings are equal.

Top-k is safe to change live. It affects the next question, and you can undo it in a minute.

The model name is not. The vector index holds vectors made by one model. Embed the questions with a different model, and they match badly. So that key changes only together with a planned full re-index. The store should refuse a casual edit.

Chunk size sits in between. Safe to change, but old and new chunks differ until the next full re-index. So write down when that happens.

Two more habits. Every service logs which configuration version it's running. So a dashboard can show that retrieval is on version forty-one, but the chunker is still on forty. And if the store can't be reached, services carry on with the last version they read, and raise an alert.

And a risky change goes to the test copy first, or to one source first. Watch it for a day. Then roll it out everywhere. It's the same care a release gets, just faster, and with a one-step way back.

[ pause ]

For your design document, list every setting the pipeline depends on. Its value, where it lives today, who reads it. And give each one a label. Safe to change live. Change only with a plan. Or secret.

Next: a question about machines rather than settings. When should several small jobs share one computer, and when does each deserve its own?

</details>
