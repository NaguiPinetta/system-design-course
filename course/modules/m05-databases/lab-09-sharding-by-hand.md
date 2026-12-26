# Lab 9 · Sharding by hand

**Kind:** simulator. **Time:** about 40 minutes. **No code, no installation.**

## Goal
Split example records from a knowledge pipeline over a few shards and see what the shard key decides: how even
the data and the traffic are, where a hot key appears, and how many records must move when a shard is added or
removed, with simple hashing and with consistent hashing.

## Open the lab
Open the interactive lab page: **Lab 9 · Sharding by hand** (single offline page,
`labs/lab-09-sharding-by-hand/index.html` in the course repository; a hosted link will be added here).

The page holds 2,000 example records, one per processed document, each with a document id, a source and an
owning team. One source, the big wiki, holds a large share of the records, and one team, Support, asks a large
share of the questions; two sliders set how large. Each shard card shows its share of the records (data) and of
the questions (traffic), with a mark at the fair share; a shard is marked hot above 1.5 times its fair share.
The last panel counts the records that moved after each change. All numbers are examples. The records come from
a fixed seed, so the same settings always give the same result.

## Steps
1. **Hash the id.** Keep the defaults (hash of document id, simple hash mod, 4 shards, big wiki 35%, Support
   50%). Note the biggest shard's share of records and the busiest shard's share of questions, and compare them
   with the fair share.
2. **Range by source.** Choose **Range of source name**. Which shard is hot, and on what: data, traffic or
   both? Move the big wiki slider to 60% and back. Read the "Top source" line on the hot shard.
3. **Key by team.** Choose **Owning team**. Which shard is hot now? Move the Support slider to 70%. Then press
   **+ Add a shard** a few times and watch the busiest shard's share and the number of empty shards.
4. **Add a shard with hash mod.** Press **Start again** (hash of document id, simple hash mod, 4 shards). Press
   **+ Add a shard** once. Note how many records had to move, and the least possible. Look at "Where a few
   records live".
5. **Add a shard with consistent hashing.** Press **Start again**, choose **Consistent hashing ring**, and press
   **+ Add a shard** once. Compare the count with step 4. Then press **− Remove a shard**.
6. **Range rebalancing.** Choose **Range of source name** and press **+ Add a shard**. How many records moved,
   and did the hot shard cool down?

## What you should see
With the id hashed, every shard holds close to its fair share of records and of questions (about a quarter each
with 4 shards), whatever the size of the big wiki or the busiest team: both are scattered over all shards. With a
range of source names, the shard whose letters include the big wiki is hot on data, holding more than half of
the records at the default settings, and the gap grows as the wiki grows. With the owning team as the key, the
Support team's shard is hot on traffic, and adding shards does not cool it: one key always lands on one shard,
and with only six teams some shards stay empty. Adding a fifth shard with simple hash mod moves around four
records in five, far above the least possible of one in five; most sample records change shard. With the
consistent hashing ring, about one record in five moves, close to the least possible, and removing the shard
again moves about the same small share back. With ranges, redrawing equal letter ranges moves roughly a third of
the records and leaves the big wiki's shard just as hot, because equal letter ranges are not equal amounts of
data.

## Check yourself
1. Why does hashing the document id spread the big wiki's records evenly? **Each record's shard comes from the
   hash of its own id, which looks random, so the wiki's records land on every shard in roughly equal numbers.**
2. Why did adding shards not cool the busy team's shard? **With the team as the key, all of that team's records
   share one key, and one key always maps to one shard.**
3. What is the cost of hashing the id instead of keeping a source together? **A question about one source, such
   as re-processing all of its documents, must ask every shard and merge the answers.**
4. Why does hash mod N move most records when N changes? **The remainder after dividing by the number of shards
   changes for most keys when that number changes, so most keys get a new shard.**
5. What would you choose for our processed-document records, and why? **A hash of the document id placed with
   consistent hashing (or a directory): even data and traffic despite one huge source and one busy team, and
   only a small share of records moves when a shard is added.**
