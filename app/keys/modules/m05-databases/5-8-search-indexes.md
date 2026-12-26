# Key points · 5.8 Search indexes

## What this lesson covers
at: what an inverted index is, how keyword search ranks results
What an **inverted index** is, how keyword search ranks results, why exact terms like error codes need it, and **hybrid search** that combines keyword and vector results.

## The cookbook index
at: Open a thick cookbook at the back.
An **inverted index** stores "word → the documents where it appears", not the other way round. Each word's list is its **posting list**. Look up one word, get the pages.

## Building the index
at: "Error E-4012 when signing in" becomes
Split text into **tokens**, **normalise** them (lower case, common root, so *signing* matches *sign*), then add the chunk to each word's posting list. Searches take **milliseconds**, because the work was done ahead.

## Rare words count more
at: appears in thousands of chunks
Scoring (such as **BM25**): **rare words** like *E-4012* count more. More mentions help **up to a point**. A match in a **short chunk** weighs a little more.

## Embeddings blur exact strings
at: But embeddings blur exact strings.
To an embedding model, *E-4012* and *E-4021* look almost identical. The same goes for product names, versions, ticket ids, people's names and unseen acronyms.

## Each finds what the other misses
at: Someone who types *E-4012* wants the runbook for E-4012
Keyword search puts the exact E-4012 runbook on top. But "I can't get into my account" only finds "Resetting your sign-in credentials" by **meaning**. So **hybrid search** runs both and merges.

![A question runs as a keyword search and a vector search; a merge step combines the two ranked lists](../../.gitbook/assets/diagrams/m05-hybrid-search.png)

## Merging by position
at: Ignore the raw scores and look only at positions
Scores use different scales. **Rank fusion** adds points by position: 2nd and 3rd beats 1st and missing. **Reciprocal rank fusion** needs no tuning to start.

## Merging by weighted scores
at: Rescale both scores to the same range
Rescale both scores, then weight them, say **60% meaning and 40% keywords**. More control, but the weight must be **tested on real questions**.

## Re-ranker and costs
at: a model that reads the question and each of the top 20
A **re-ranker** re-orders the top 20 or so merged chunks; slower and costlier, but often a better top 5. Hybrid costs: **two indexes**, two parallel searches, one more setting.

## Silent misses, same rules
at: Each search misses what the other finds.
Vector alone fails on codes; keyword alone on paraphrases. Misses are **silent**: the model writes a fluent wrong answer. Freshness, deletion and **permission filters** must apply to both indexes.

## What goes in and size
at: each chunk's text, its id, and the same metadata
Each chunk's text, id and the **same metadata** as the vector index, so both filter alike. 400,000 chunks of text is about **0.64 GB**, small next to the vectors.

## One system or two
at: some vector databases also offer keyword search
One system doing both is simpler; two specialised ones may be better. Either works if both searches run and **share permission rules**. If real questions hold codes and names, hybrid is **not optional**.

## Questions for the team
at: Is the permission filter applied identically in both searches?
Do we run keyword, vector or both, and how are results merged? Is the permission filter identical in both? How long until a deleted document leaves each index?
