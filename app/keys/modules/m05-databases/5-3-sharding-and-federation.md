# Key points · 5.3 Sharding and federation

## What this lesson covers
at: splitting a database by function (federation)
Splitting by function (**federation**) and by rows (**sharding**): choosing a shard key, hot keys, questions across shards, and rebalancing, including why **consistent hashing** moves less data.

## A library outgrows its room
at: A school library outgrows its one room.
Splitting by subject is **federation**. Splitting one collection by a rule, like authors A to M, is **sharding**. Replicas help with reads; too many **writes** or too much **data** need the data divided.

## Federation
at: Put each kind of data in its own database
Each kind of data gets **its own database**, so job-history writes no longer slow the permission check. Costs: questions across databases, no shared transaction, more to run. It stops helping when one kind is too big.

## Sharding and the router
at: Take one kind of data, say the processed-document records
Divide one kind of data's rows over several **shards** with the same tables. A **router** picks each row's shard from one field, the **shard key**.

![With example numbers: hashing the document id spreads records evenly; splitting by source name puts one huge source on a single hot shard](../../.gitbook/assets/diagrams/m05-sharding.png)

## The key decides everything
at: The shard key decides everything.
With example numbers: hashing the id spreads records **evenly** over three shards. A range of source names puts the big wiki, and **70%** of the records, on one shard.

## Range, hash, directory
at: each shard takes a range of key values
- **Range:** nearby keys stay together, but one big source fills its shard.
- **Hash:** very even, but a source's documents scatter.
- **Directory:** a lookup table; most flexible, but it must be fast and never fail.

## What a good key does
at: A good shard key spreads the data evenly
A good shard key spreads **data** evenly, spreads **traffic** evenly, and keeps together records asked for together. These goals pull against each other.

## Hot keys
at: is a key value with far more data or traffic
A **hot key** has far more data or traffic than the rest. More shards don't help: one key lands on one shard. Fix it with more distinct values, a second key part, or its own shard.

## Scatter-gather
at: A question without the shard key must go to every shard
A question without the shard key goes to **every shard**, and the router merges answers. This **scatter-gather** is as slow as the slowest shard. Joins and transactions across shards are harder still.

## Rebalancing with hash mod N
at: Data grows, and one day you add a shard.
With **hash mod N**, changing N changes most remainders: going from 4 to 5 shards moves about **four records in five**. Moving most data while running is slow and risky.

## Consistent hashing
at: Picture a ring of numbers.
Shards sit at many points on a **ring**; each key goes to the next point. A new shard takes only nearby stretches, so 4 to 5 shards moves about **one record in five**. With ranges, splitting one range moves only its data.

## Shard last
at: Sharding makes queries, transactions, backups
Sharding complicates queries, transactions, backups and schema changes. First try **tuning**, a bigger machine, replicas, caching and federation. Choose the key carefully: changing it means **moving everything**.

## Past one machine
at: It is how data grows past one machine.
Sharding is how data grows **past one machine**. The shard key is one of the **hardest decisions to undo**: it decides which questions are fast and where hot spots appear.

## Uneven data, moving data
at: Uneven data is normal.
A few huge sources and busy teams, many quiet ones: expect a **hot shard**. How much data moves when you add a shard decides if it's routine or a weekend project.

## Federation first
at: Job history grows fastest and is written constantly
**Job history** grows fastest, so it gets its own database. Users and access rules could live apart, in a smaller, better-guarded place.

## Shard by document id
at: If processed-document records outgrow one machine,
Hash the **document id**, since one big wiki can be a third of everything. Re-processing a source becomes scatter-gather, fine as a background job. Avoid **team or source** alone as a key: few values, uneven.

## Chunks follow, plan for growth
at: Chunk text follows its document.
Shard chunks by their **document's id**, so replacing them stays a one-shard change. Use **consistent hashing** or a directory so a new shard moves only a small share.

## Questions for the team
at: Which of our stores is closest to outgrowing one machine
Which store is closest to outgrowing one machine, in data, writes or reads? Which field do our common questions share? Is any source or team much bigger than the rest?
