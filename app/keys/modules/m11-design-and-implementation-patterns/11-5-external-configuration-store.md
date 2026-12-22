# Key points · 11.5 External configuration store

## What this lesson covers
at: keeping settings such as chunk size, model name, retrieval top-k
Keeping settings like chunk size, model name and top-k in **one place outside the code**, and the habits that make it safe: versions, an audit trail, checks, and a separate secret store.

## Printed menus versus a chalkboard
at: Think of a restaurant where the day's prices are printed
Prices printed in every menu mean reprinting, and some tables get the old one. A **chalkboard** by the door: one person changes one line, and every waiter reads the same board.

## What a setting is
at: A **setting** (or configuration value) is a choice the software reads
A **setting** is a choice the software reads, not a rule it contains: chunk length, embedding model, results to fetch, source schedules. Settings change more often than code and differ per environment.

## Scattered settings disagree
at: settings are scattered
Settings sit in code, files and spreadsheets. A change means **redeploying**. Copies disagree: the chunker says 500 tokens, retrieval assumes 400. Nobody knows what was live last Tuesday.

## One versioned store
at: keep settings in one **external configuration store**
Services read one **external configuration store** at start, then recheck or get told of changes. Every change is a **version** with author, time and reason, restorable in one step. Bad values are refused.

## When it fits, and its costs
at: several services share settings
Use it for shared settings, many environments, or knowing who changed what. Costs: one more part, so keep a **last-known-good copy**; changes land at slightly different moments; and live changes **skip release testing**.

## Spot a config store
at: one box labelled "config store" or "settings"
On a diagram: one box labelled "config store" with thin, often dashed arrows **out** to many services and one arrow **in** from an admin tool. Settings inside each service's box mean the pattern is absent.

## Secrets go in a secret store
at: Secrets belong somewhere else.
Passwords and keys go in a **secret store**: encrypted, tighter permissions, every read logged, rotatable. The config store holds only a **reference**, never the key itself.

![An external configuration store: one versioned source of settings read by every pipeline service, with secrets kept apart](../../.gitbook/assets/diagrams/m11-config-store.png)

## Reading the diagram
at: One place for settings, with a version and an author on every change.
One place for settings, with a **version and an author** on every change. Services keep a last-known-good copy; the store holds only a **pointer** to each secret.

## Drift, speed and "what changed?"
at: Settings are where pipelines quietly drift.
- Disagreeing settings give **wrong answers with no error**.
- Raising top-k from 8 to 12 takes a minute and is **reversible**.
- An audit trail answers **"what changed?"**

## Guard rails for speed
at: Speed cuts both ways.
A change that skips the release also skips its tests. The store needs **guard rails**: checks on values, a **second person** for risky keys, and a one-click rollback.

## Not all settings are equal
at: Needs a full re-index; never change alone
Example keys: chunk size 500, overlap 50, `embed-v2`, top-k 8, schedules and an enabled flag. The model **needs a full re-index**. The API key row is **only a reference**.

## Model, top-k and chunk size
at: The table shows the pattern's real lesson
**Top-k** is safe to change live. The **model name** is not: vectors from two models match badly, so it changes only with a planned re-index. **Chunk size** is in between.

## Versions, tests and outages
at: Every service logs the configuration version it is running with
Each service **logs its config version** ("retrieval on 41, chunker on 40"). Risky changes go to test or one source first. If the store is unreachable, services carry on with the last version and **raise an alert**.

## Questions for the team
at: Where do the chunk size, model name and top-k live today
Where do chunk size, model name and top-k live today, and how many copies exist? Who changed one last? Is any **password or key** in a settings file or in code?
