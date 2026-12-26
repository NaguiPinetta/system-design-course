# Lesson 5.3 · Sharding and federation

**Covers:** splitting a database by function (federation), splitting one kind of data by rows (sharding), choosing a shard key, hot keys, questions that span several shards, and rebalancing when a shard is added, including why consistent hashing moves less data. **Does not cover:** copies of the same data (Lessons 3.5 and 5.2), making a single database faster (Lesson 5.4), or how vector and search indexes split their data (Lessons 5.7 and 5.8).

## 1 · The idea

A school library outgrows its one room. The librarian has two options.

- **Split by subject.** Science books move to a second room, fiction stays. Each room is smaller, each has its own librarian, and a reader looking for a novel never queues behind someone looking for chemistry.
- **Split the alphabet.** When even the fiction room is too full, authors A to M stay, N to Z go to a third room. Each room holds the same kind of book; a sign at the door says which room has which authors.

Splitting by subject is **federation**. Splitting one collection by a rule is **sharding**. Both answer the same problem: one machine is no longer enough. Read replicas (Lesson 5.2) help with too many reads, not with too many writes or too much data. For those, the data itself has to be divided.

**Federation (splitting by function).** Put each kind of data in its own database: one for sources and documents, one for job history, one for users and permissions. A burst of job-history writes then no longer slows the permission check. The costs: a question that needs two databases must ask both and combine the answers, one transaction can no longer cover both, and there are more databases to run. Federation also stops helping once one kind of data is too big for one machine.

**Sharding (splitting by rows).** Take one kind of data, say the processed-document records, and divide the rows over several databases, called **shards**. Every shard has the same tables; each holds a different part of the rows. A small piece of logic, the **router**, decides which shard each row belongs to, using one field of the row called the **shard key**.

![With example numbers: hashing the document id spreads records evenly; splitting by source name puts one huge source on a single hot shard](../../.gitbook/assets/diagrams/m05-sharding.png)

*The shard key decides everything. With example numbers: hashing the id spreads records evenly over three shards; a range of source names puts the big wiki, and 70% of the records, on one shard.*

**Choosing a shard key.** Three common ways to turn a key into a shard:

- **Range:** each shard takes a range of key values, such as source names A to H. Easy to understand, and records with nearby keys stay together, so "every record of this source" is a one-shard question. But ranges rarely hold equal amounts of data: one big source fills its shard.
- **Hash:** run the key through a **hash function**, a calculation that turns any value into a number that looks random but is always the same for the same value, and use that number to pick a shard. Hashing the document id spreads records very evenly. The price: records that belong together (all documents of one source) are scattered, so a question about one source must ask every shard.
- **Directory:** a lookup table says which shard holds each key. The most flexible (one big source can move on its own), but the table must be fast and must not fail.

A good shard key spreads the data evenly, spreads the *traffic* evenly, and keeps together records that are asked for together. These goals pull against each other, so the most important questions decide.

**Hot keys.** A **hot key** is a key value with far more data or traffic than the rest. If the shard key is the owning team and one team asks half of all questions, that team's shard serves half the traffic while the others idle. More shards do not help: one key always lands on one shard. The fixes: a key with many more distinct values, a second part in the key (team plus document id), or a shard of its own through a directory.

**Questions across shards.** A question without the shard key must go to every shard, and the router merges the answers: "count the failed documents" becomes "ask every shard to count, then add up". This **scatter-gather** is as slow as the slowest shard and loads all of them. Joins and transactions across shards are harder still, and many systems do not offer them.

**Rebalancing.** Data grows, and one day you add a shard. Which records must move?

- With the simplest hash rule, "hash of the key, divided by the number of shards, keep the remainder" (written **hash mod N**), changing N changes the remainder for most keys. Going from 4 to 5 shards moves about four records in five. Moving most of the data while the system is running is slow and risky.
- **Consistent hashing** avoids that. Picture a ring of numbers. Each shard is placed at many points around it, and each key goes to the next shard point after its own hash. A new shard takes over only the stretches of ring just before its points. Going from 4 to 5 shards then moves about one record in five: only the new shard's fair share. Many distributed databases and caches work this way.
- With ranges, it depends on how the boundaries are redrawn: splitting one overfull range in two moves only that range's data.

**When not to shard.** Sharding makes queries, transactions, backups, schema changes and operations more complex. Most teams first try tuning (Lesson 5.4), a bigger machine, read replicas, caching (Module 6) and federation. Shard when the data or writes truly cannot fit one machine, and choose the key carefully: changing it later means moving everything.

## 2 · Why it matters

- **It is how data grows past one machine.** When writes or volume outgrow the biggest affordable machine, splitting is the only way on.
- **The shard key is one of the hardest decisions to undo.** It decides which questions are fast, which are slow, and where hot spots appear.
- **Uneven data is normal.** A few huge sources and busy teams, many small and quiet ones. A design that assumes evenness will meet a hot shard.
- **Growth means moving data.** How much moves decides whether adding a shard is routine or a weekend project.

## 3 · In our pipeline

Most teams will not need to shard our example stores for a long time; the point is to know where the split would go.

- **Federation first.** Job history grows fastest and is written constantly; in its own database, it no longer loads the documents and permissions data. Users and access rules could also live apart, in a smaller, better-guarded place.
- **If processed-document records outgrow one machine,** shard them. Hashing the document id spreads records evenly, which matters because one source (a big wiki, say) can be a third of everything. The cost is that "re-process every document of this source" becomes a scatter-gather; that is acceptable because it runs as a background job, not while someone waits.
- **Avoid team or source as the only shard key.** Both have few distinct values, and both are uneven: one team asks most questions, one source holds most documents.
- **Chunk text follows its document.** Shard chunks by their document's id, so a document and its chunks share a shard and replacing them stays a one-shard change.
- **Plan for adding shards.** Use consistent hashing, or a directory, so that adding a shard moves only a small share of the records.

Questions to bring to the team:

- Which of our stores is closest to outgrowing one machine: in data, in writes, or in reads?
- Which questions do we ask most often, and which field do they all include?
- Is any source or team much bigger or busier than the rest?

## 4 · Try it

Open Lab 9 ([Sharding by hand](lab-09-sharding-by-hand.md)). About 15 minutes.

1. Keep the defaults (hash of document id, simple hash mod, 4 shards). Note the biggest shard's share of records and of questions.
2. Switch the shard key to **Range of source name**, then to **Owning team**. Note which shard is marked hot each time, and why.
3. Back on **Hash of document id**, press **+ Add a shard**. Read how many records had to move.
4. Press **Start again**, choose **Consistent hashing ring**, and press **+ Add a shard** again.

**What you should see:** hashing the id gives every shard close to its fair share of records and questions (about a quarter each with 4 shards). Range of source name makes the shard holding the big wiki hot on data; owning team makes the busy team's shard hot on traffic, and some shards may be nearly or completely empty. Adding a fifth shard with hash mod moves around four records in five; with the consistent hashing ring it moves about one in five, close to the least possible.

## 5 · Check yourself

1. What is the difference between federation and sharding? **Federation puts different kinds of data in different databases; sharding splits the rows of one kind of data across several databases.**
2. What does a shard key do? **It is the field the router uses to decide which shard each record belongs to.**
3. What is a hot key, and why do more shards not fix it? **A key value with far more data or traffic than others; one key always lands on one shard, so adding shards leaves that shard just as busy.**
4. Why is a question without the shard key slow? **It has to be sent to every shard and the answers merged, so it is as slow as the slowest shard and loads all of them.**
5. Why does consistent hashing move less data when a shard is added? **Each key goes to the next shard point on a ring, so a new shard takes over only the keys just before its points, about its fair share, instead of reshuffling most keys as hash mod N does.**

## 6 · Design note

In section 5 of your design document, write which store would be split first if the pipeline grew ten times, whether by federation or sharding, and why. If sharding, name the shard key, the most common question that would become a scatter-gather, and the biggest source or busiest team that could become a hot key.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Sharding" and "Federation" nodes in the "Databases" section.
- Donne Martin, *The System Design Primer*: "Federation" and "Sharding" under "Relational database management system".
- Microsoft Azure Architecture Center: "Sharding pattern" and "Data partitioning guidance".
- Martin Kleppmann, *Designing Data-Intensive Applications* (O'Reilly, 2017), chapter 6, "Partitioning".
- David Karger and others, "Consistent Hashing and Random Trees" (1997), the paper that introduced consistent hashing.

All text and examples in this lesson are original. Shares and counts are examples.

</details>

<details>

<summary>Video script</summary>

A school library outgrows its one room. The librarian has two choices.

Choice one. Split by subject. The science books move to a second room. Fiction stays. Each room is smaller, each gets its own librarian, and someone looking for a novel never queues behind someone looking for chemistry.

Choice two comes later, when even fiction overflows. Split the alphabet. Authors A to M stay. N to Z go to a third room. Same kind of books in each room, and a sign at the door says which room has which authors.

[ pause ]

Splitting by subject is called federation. Splitting one collection by a rule is called sharding. Both answer the same problem: one machine isn't enough anymore.

Read replicas, from the last lesson, help when there are too many reads. They don't help when there are too many writes, or simply too much data. For that, you have to divide the data itself.

Federation is the gentler step. Each kind of data gets its own database. Documents in one, job history in another, users and permissions in a third. A burst of job-history writes no longer slows down the permission check. The cost: a question that needs two databases must ask both and combine the answers, and one transaction can't cover both anymore.

[ pause ]

Sharding goes further. You take one kind of data, say the processed-document records, and divide the rows across several databases, called shards. Same tables on every shard, different rows. A small router decides where each row goes, using one field called the shard key.

There are three common ways to use that key.

By range. Each shard takes a range of values, like source names A to H. Easy to understand, and records that belong together stay together. But ranges rarely hold equal amounts. One big source fills its shard.

By hash. You run the key through a calculation that turns any value into a number that looks random, but is always the same for the same value. That number picks the shard. Hashing the document id spreads records beautifully evenly. The price: all the documents of one source are scattered everywhere.

Or by directory. A lookup table that says which key lives on which shard. Most flexible, but it's one more thing that must be fast and must never fail.

[ pause ]

Now, the classic trap. A hot key. Say the shard key is the owning team, and one team asks half of all questions. That team's shard gets half the traffic while the others sit idle. And adding more shards doesn't help, because one key always lands on one shard.

The fixes: choose a key with many more different values, or add a second part to the key so one team's records spread out, or give the hot key a shard of its own.

There's another cost. Any question that doesn't include the shard key has to go to every shard, and the answers get merged. That's called scatter-gather. It works, but it's as slow as the slowest shard.

[ pause ]

And then the data grows, and you add a shard. Which records have to move?

With the simplest rule, take the hash, divide by the number of shards, and keep the remainder, changing the number of shards changes the remainder for most keys. Go from four shards to five, and about four records in five move. That's most of your data, moving while the system runs.

Consistent hashing fixes that. Picture a ring. Each shard sits at many points around it, and each key goes to the next shard point after it. A new shard only takes over the stretches just before its own points. Four shards to five now moves about one record in five. Just the new shard's fair share.

[ pause ]

One honest warning. Sharding makes everything more complex. Queries, backups, changes, operations. Most teams first tune their queries, buy a bigger machine, add replicas, add a cache, and try federation. Shard when you truly must.

In our pipeline, federation comes first. Job history grows fastest, so it moves to its own database. If the document records outgrow one machine, hash the document id, and keep each document's chunks on the same shard as the document. Avoid team or source as the only key. Both are uneven.

In lab nine, you'll see this by hand. Watch a hot shard appear, then add a shard and count the records that move.

Next, before splitting anything, we make one database much faster. Indexes, query plans, and when to copy data on purpose.

</details>
