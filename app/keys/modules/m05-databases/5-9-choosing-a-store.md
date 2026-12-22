# Key points · 5.9 Choosing a store

## What this lesson covers
at: a four-question method for choosing where a piece of data lives
A **four-question method** for placing data, the extra costs every new store brings, and a worked placement for each kind of data in our pipeline.

## The kitchen
at: A kitchen has a fridge, a freezer, a spice rack
Milk goes in the fridge door because you grab it daily; flour goes in the cupboard. The answer comes **from the food, not the furniture**. Choosing a store starts from the **data**, never the product.

## Access, consistency, size
at: Access pattern: how is it written and how is it read?
1. **Access pattern:** how written, how read? Usually decisive.
2. **Consistency need:** old data on permissions can mean a leak.
3. **Size and growth:** from the estimation sheet.

## Query shape and matching
at: Query shape: what kind of question will you ask of it?
4. **Query shape:** joins, counts, nearest neighbours, full text, fetch by key? Then match: large files to **object storage**, relationships to **relational**, meaning to a **vector index**, work to a **queue**.

## One more store costs
at: Every store you add is something the team must run
Each store must be run, secured, backed up and paid for. Several kinds is **polyglot persistence**: normal, but **fewer is better** when the fit is close. Log why in the decision log.

## Truth or copy, owner and retention
at: Some stores hold the original (the only place it lives)
Lose the search index, rebuild it; lose permission records, you can't. Back up **sources of truth**; plan to rebuild copies. Name an **owner** and retention; question logs need a deletion rule.

## Placement problems
at: Most performance problems are placement problems.
Most performance problems and painful migrations are **placement** mistakes. A written table lets the team argue **one row at a time**, not about which database they like.

## Files, text, chunks, embeddings
at: Cheap, durable, holds any file type
![Each kind of pipeline data, its main access pattern, and a reasonable store](../../.gitbook/assets/diagrams/m05-store-map.png)

Source files and cleaned text in **object storage**. Chunk text (0.64 GB) in the **search index**, with a copy next to the vectors. Embeddings (1.6 GB) in a **vector index**.

## Metadata, records, jobs, logs
at: Transactions, joins between documents and groups, strict consistency
Metadata, permissions and processing records in one **relational database**: an old permission is a leak. Jobs in a **queue**. Q&A logs in a relational table now, wide-column if it grows.

## Cached answers and backups
at: Fast lookups with expiry
Cached answers go in a **key-value store**, respecting permissions. Only **three rows** can't be rebuilt: source files, metadata and permissions, processing records. That decides where backups matter.

## Questions for the team
at: Which stores do we already run and know well?
Which stores do we already run, and could one cover a row? Which data is our source of truth, and when was restoring it last tested? Who owns each kind of data?
