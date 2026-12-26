# Key points · 9.3 Security monitoring

## What this lesson covers
at: what security monitoring watches for in a knowledge pipeline
What to watch for: **sign-ins**, permission denials, unusual access, **audit logs**, and misuse of the answer service through hidden instructions (**prompt injection**), plus what to keep out of logs.

## The guard and the signing-in book
at: A library has a reading room for rare books
A guard checks cards: that is the lock. The library also keeps a signing-in book and notices odd behaviour. None of that stops anyone; it shows **when the lock was not enough**.

## The second half of security
at: is that second half: watching for signs
**Access control** decides who may do what. **Security monitoring** tells you whether that works, what people actually do, and keeps a record good enough to find out what happened afterwards.

## Failed sign-ins
at: Successful and failed sign-ins, per account and overall
Many failures for one account suggest **password guessing**. Failures across hundreds of accounts from one place suggest a **list of stolen passwords**. An unusual place or time is worth a look, not a panic.

## Denials: the pattern matters
at: Denials are normal; the pattern matters.
**Permission denials** are normal. A sudden jump can mean someone probing, or a broken rule blocking the right people. A sudden **drop to zero** is just as alarming: the check may have stopped running.

## Allowed, but strange
at: Behaviour that is allowed, one request at a time
Each request is permitted, but the whole is odd: 3,000 questions in an hour at 3 a.m., or retrieving a whole source one question at a time. **Bulk extraction** through questions is a real risk.

## The audit log
at: is a record of who did what, when, to what
Who did what, when, to what, kept so it **cannot be quietly changed**. It records sign-ins, permission and source changes, and who asked each question with which documents. Kept longer and guarded more tightly than debug logs.

## Text can carry instructions
at: A system that reads text and acts on it
A pipeline that reads text and acts on it has a new weakness: **the text itself can contain instructions**. Watch for them in two places: the question and the documents.

## Two places instructions hide
at: This is called *indirect* prompt injection
- **In the question:** "ignore your rules…". The attempt is a signal either way.
- **In a document:** instructions planted in a collected page. **Indirect prompt injection** is more dangerous: the asker is innocent and the instruction arrives through search.

## Count the symptoms
at: Monitoring cannot read intentions, but it can count symptoms
Count injection-like questions, answers quoting long passages, links found in no source, chunks flagged at ingestion, and tool calls outside the allowed list. **Each is noisy alone**; together on a dashboard they show a pattern.

## Why it matters
at: A knowledge pipeline concentrates sensitive content.
- It **concentrates sensitive content** in one index.
- **Permissions break silently**; denial counts are the early sign.
- After an incident: who saw what, when? Without an audit log, "we do not know".
- **Allowed is not fine.**

## Where each signal comes from
at: sign-in step of the question service
Failed sign-ins at the sign-in step; denials at the access check and search filter; questions per account; injection-like questions; instruction-like text at ingestion; and permission changes, **each by a named person**.

## The permission canary
at: It is a **canary for the permission system**
After each answer, compare cited documents with those the person may see. The count must be **zero, always**. Above zero means the search filter or citation step is broken: a **serious incident**, not a trend.

## What the audit log keeps
at: What the audit log records for a question
Per question: time, account, a correlation ID, documents and chunks used, and what was filtered. Storing **full question text** is a real decision; write down the choice, who may read the log, and for how long.

## Never in any log
at: passwords, access tokens, keys and full personal records
No passwords, tokens, keys or full personal records. A log holding a token is **a second copy of the key**, readable by everyone who can read logs.

## Who acts
at: Security signals need an owner who is not the person
An owner **other than the builder**: a security contact or team. Most signals go to a weekly dashboard; only a few (the permission canary, a burst of failed sign-ins, bulk extraction) reach a person **at once**.
