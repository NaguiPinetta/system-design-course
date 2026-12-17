# Caching policy

One row per cached item: what is kept, where, under which key, for how long, what removes it, and what goes
wrong if it is stale. It answers: **which answers and embeddings can be reused, and for how long?** Copy it into
section 6 of your design document and fill one block per cached item, marking each answer as **decided**,
**guess (?)** or **open**. Method and reasoning: [Module 6](../modules/m06-caching/README.md). A simulator for
hit rate, expiry, stale answers and permission leaks:
[Lab 10](../modules/m06-caching/lab-10-cache-hit-rate.md).

## 1 · Inputs (from earlier modules)

| Question | Answer | Decided, guess or open |
|---|---|---|
| Questions a day, and the share the top 20 questions make up (question log) | | |
| Documents changed per day, and whether the most-asked-about ones change most | | |
| Freshness requirement: how soon a changed document must show in answers ([decision log](decision-log.md), Lesson 3.3) | | |
| How soon a permission change or a deletion must take effect | | |
| Permission groups: how many, and how many different combinations people have | | |
| Example time and cost of one model call, one search, one embedding call ([estimation sheet](estimation-sheet.md)) | | |

## 2 · One block per cached item

| Column | What to write | Lesson |
|---|---|---|
| **What** | The result kept: embedding, search result, whole answer, document record, permission lookup... | 6.1 |
| **Where** | The layer: browser, CDN, reverse proxy, application cache, database. Anything that depends on who is asking: application only. | 6.1, 4.1 |
| **Key** | Every part that changes the result. For anything filtered by access, the **permission scope** (for example the sorted list of the asker's groups). For answers, also the model, the instructions and an index or document version. | 6.2 |
| **TTL** | How long an entry may live, and the freshness requirement it comes from. "None" only if the key changes with the content. | 6.1, 6.2 |
| **Invalidation trigger** | What deletes the entry before its TTL: a document changes, is deleted or is restricted; the index version goes up; the model changes. | 6.2 |
| **Pattern** | Cache-aside, write-through (plus cache-aside), write-behind, refresh-ahead, or a combination. | 6.2–6.5 |
| **Expected hit rate** | A number with its reasoning, allowing for the key being split by group and version. | 6.1, Lab 10 |
| **On a miss** | What runs and how long it takes; what happens if the cache is down; protection against a stampede. | 6.2 |
| **Risk if stale** | What a person sees if the entry is out of date or reaches the wrong person, and how bad that is. | 6.2, 6.4 |

## 3 · Example rows (all values are examples, not our pipeline's)

| What | Where | Key | TTL | Invalidation trigger | Pattern | Expected hit rate | On a miss | Risk if stale |
|---|---|---|---|---|---|---|---|---|
| Chunk embedding | Application cache (document path) | Fingerprint of chunk text + embedding model name | None | None needed: new text, new key; new model, new key | Cache-aside, filled write-through by the worker | High on re-collection (guess: most chunks unchanged) | Call the embedding service | None: cannot go stale |
| Retrieval result | Application cache | Tidied question + permission groups + index version | 30 min | Index version goes up after each indexing batch | Cache-aside | Moderate (guess, measure with the log) | Search the index, about half a second | Misses a document changed in the last batch, at most until the next batch |
| Whole answer | Application cache | Tidied question + permission groups + model + instructions version + index version | 30 min (freshness requirement) | Any cited document changes, is deleted or is restricted | Cache-aside; refresh-ahead for a measured top list | Lower than retrieval (key split by group) | Search and model call, about 4 s | Wrong or leaked answer: high. Never without permission scope. |
| Document record (version, title, link) | Application cache | Document ID | 1 hour backstop | Written through on every change | Write-through + cache-aside | High | Read the metadata store | Wrong version or link shown with a source |
| Permission groups of a person | Application cache, or not cached | Person ID | Short (minutes) | Written through on every change the pipeline makes; outside changes need a notification | Write-through + cache-aside, never write-behind | High | Read the authoritative source | Access kept after removal: high |
| "Cited" counters | Application cache | Document ID | None | None | Write-behind (loss of a few seconds accepted) | n/a (writes) | n/a | A dashboard off by a little |

## 4 · Never cached

List what is deliberately not cached and why (for example: anything personal at a CDN or reverse proxy;
answers for people whose permission scope is unknown; audit records).

| Item | Reason |
|---|---|
| | |

## Checks before a review

1. Every key for an access-filtered result includes the permission scope. No answer is keyed by question text alone.
2. Every TTL is at or below the freshness requirement, and every row says what removes an entry when its
   original changes.
3. Permission changes and deletions take effect at once: invalidation, write-through or no cache; never
   write-behind, never "wait for the TTL".
4. Every expected hit rate is argued from the question log or marked as a guess.
5. Every row says what happens on a miss and when the cache is down; popular items have stampede protection.
6. Anything refreshed ahead has its model calls a day worked out.
