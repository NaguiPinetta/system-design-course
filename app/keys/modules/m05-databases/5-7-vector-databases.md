# Key points · 5.7 Vector databases

## What this lesson covers
at: a recap of embeddings, what similarity search is
Embeddings and **similarity search**, why exact search gets slow and how **ANN indexes** speed it up, recall versus speed, filtering by metadata and permissions, and why a new model means **re-embedding** everything.

## Embeddings as points on a map
at: introduced **embeddings**: an embedding model reads a piece of text
An **embedding** is a list of numbers, say 1,024, that captures meaning. "Reset my password" and "forgot my login details" share few words but sit close. **Nearby points mean similar meaning**; each list is a **vector**.

## Similarity search
at: On the document path, every chunk is embedded once
Chunks and the question are embedded **with the same model**. Search finds the stored points **nearest** to the question's point, often measured by the angle between vectors (**cosine similarity**).

![The question and the chunks are embedded by the same model; the vector index finds the nearest chunks, a permission filter keeps only allowed ones](../../.gitbook/assets/diagrams/m05-vector-search.png)

## Exact search gets slow
at: That is called **exact** or **brute-force** search.
**Brute-force** search compares every vector: always right, quick for a few thousand. At 400,000 chunks it's about **400 million multiplications** per question, too slow at scale.

## Approximate indexes
at: So vector databases build an **approximate nearest neighbour index**
An **ANN index** is prepared ahead of time so a search looks at only a small part of the vectors and still **usually** finds the nearest ones.

## Neighbourhoods and shortcuts
at: Group the points into, say, 1,000 neighbourhoods
- **Clustering:** pick the closest neighbourhoods, then search inside them.
- **Graph-based (HNSW):** motorways above local roads.

Many indexes also **compress** vectors to fit more in memory, at some accuracy cost.

## Approximate has a price
at: has a price. Sometimes the true nearest chunk lives
Sometimes the true nearest chunk is in a neighbourhood the search didn't open, or off the shortcut path. You get a **near** chunk, not the nearest.

## Recall versus speed
at: of the true top 10 (what exact search would return)
**Recall**: how many of the true top 10 the search found; 0.95 means 9 or 10. Searching more raises recall but slows each search. **No free setting**: test on your own data, don't trust a default.

## Metadata filters
at: Stored next to each vector is **metadata**
Each vector carries **metadata**: document, date, source and **who may see it**. Searches can be filtered, above all to "only documents this person may see".

## Where the filter runs
at: find the nearest 50, then drop the ones the person may not see
**Post-filtering** is simple, but all 50 results may be dropped. **Pre-filtering** gives complete results if the index supports it well. The permission filter must run **before** chunks reach the model; missing it is a **leak**.

## Each model draws its own map
at: Vectors from different embedding models are not comparable
Vectors from different models **aren't comparable**, even at the same length. Searching a new-model question against old-model chunks returns nonsense with full confidence.

## Re-embedding safely
at: changing the embedding model means re-embedding every chunk
A new model means **re-embedding every chunk**: hours for 400,000, and money if paid. Build the new index alongside, test, switch in one step, keep the old one. Store the **model name and version** with every vector.

## Why it matters
at: The vector index is the heart of retrieval.
The vector index is the **heart of retrieval**. Recall sets quality, speed sets machines. The **permission filter** is a security control. The model choice is a **long commitment**.

## What goes in, and size
at: one vector per chunk, plus metadata
One vector per chunk with metadata, including permission groups and **model version**. 400,000 × 1,024 × 4 bytes is about **1.6 GB**, often fitting one machine's memory. Tens of millions would need compression or splitting.

## Freshness, recall, re-embedding
at: when a document changes, its old vectors are deleted
A changed document's old vectors are deleted and new ones added. Measure **recall** once on 50 sample questions against exact search. Plan **re-embedding** from the start.

## Questions for the team
at: Which embedding model do we use, how many numbers per vector
Which model, how many numbers, and is its version stored? Is the permission filter during or after search? Has anyone measured **recall** on our own questions?
