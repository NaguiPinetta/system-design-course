# Lesson 5.7 · Vector databases

**Covers:** a recap of embeddings, what similarity search is, why exact search gets slow and how approximate nearest neighbour indexes speed it up, the trade-off between recall and speed, filtering by metadata (including permissions), and why changing the embedding model means re-embedding everything. **Does not cover:** keyword search and combining it with vector search (Lesson 5.8), how to split a large index over machines (Lesson 5.3), or caching search results (Module 6).

## 1 · The idea

Lesson 0.4 introduced **embeddings**: an embedding model reads a piece of text and returns a list of numbers, say 1,024 of them, that captures its meaning. Texts with similar meaning get similar lists. "How do I reset my password?" and "I forgot my login details" share almost no words, but their embeddings sit close together.

You can think of each embedding as a point on a map. A real map has two directions, north–south and east–west. An embedding map has 1,024 directions, which nobody can picture, but the idea is the same: **nearby points mean similar meaning**. Each list of numbers is called a **vector**, which is why the store is called a vector database or vector index.

### Similarity search

On the document path, every chunk is embedded once and its vector is stored. On the question path, the question is embedded **with the same model**, giving one more point. The search is then: **find the stored points nearest to the question's point.** This is **similarity search**, also called nearest neighbour search. "Nearest" is measured by a formula, often the angle between the two vectors (cosine similarity); the formula is chosen to match the embedding model, and you do not need to compute it by hand.

![The question and the chunks are embedded by the same model; the vector index finds the nearest chunks, a permission filter keeps only allowed ones](../../.gitbook/assets/diagrams/m05-vector-search.png)

*Same model on both paths. The index returns the nearest candidates approximately; the permission filter decides what may be used.*

### Why "approximate"

The simplest way to find the nearest points is to compare the question with every stored vector. That is called **exact** or **brute-force** search. It always finds the true nearest, and for a few thousand vectors it is quick. With the estimation sheet's example of 400,000 chunks, every question means 400,000 comparisons of 1,024 numbers each, about 400 million multiplications. Computers are fast, but at many questions a second, or with tens of millions of chunks, this becomes too slow and too costly.

So vector databases build an **approximate nearest neighbour index** (ANN index): a structure prepared ahead of time that lets a search look at only a small part of the vectors and still usually find the nearest ones. Two common ideas, in plain words:

- **Neighbourhoods (clustering).** Group the points into, say, 1,000 neighbourhoods, each with a centre. A search first finds the few neighbourhoods whose centres are closest to the question, then compares only the points inside them. Like looking for a café by first choosing the right district.
- **A network of shortcuts (graph-based).** Link each point to a handful of its near neighbours, with a few long-distance links on upper layers, like motorways above local roads. A search starts somewhere, jumps along the motorways towards the question, then walks local roads to the closest points. The best-known version is called HNSW (hierarchical navigable small world).

Many indexes also **compress** vectors, storing a shorter summary of each one, so more fit in memory, at some cost in accuracy.

### Recall versus speed

"Approximate" has a price. Sometimes the true nearest chunk lives in a neighbourhood the search did not open, or is off the path the shortcuts took. The search returns a near chunk, but not the nearest.

The measure for this is **recall**: of the true top 10 (what exact search would return), how many did the approximate search find? A recall of 0.95 means 9 or 10 out of 10 on average. Every ANN index has settings that trade recall for speed: open more neighbourhoods, or explore more of the network, and recall goes up while each search gets slower. There is no free setting. The team picks a point on the curve, by testing on its own data and questions, not by trusting a default.

### Filtering by metadata

Stored next to each vector is **metadata**: which document it came from, the date, the source, and **who may see it**. Searches can be filtered: "nearest chunks, but only from the wiki", "only from this year", and above all "**only from documents this person may see**".

Where the filter runs matters:

- **Filter after the search** (post-filtering): find the nearest 50, then drop the ones the person may not see. Simple, but if the person may see only a small part of the documents, all 50 may be dropped and the answer has no sources at all.
- **Filter during the search** (pre-filtering or filtered search): the index only considers allowed vectors as it searches. Results are complete, but the index must support it well, and very narrow filters can slow it down.

For permissions, the rule from Lesson 0.4 holds: the filter must run **before** chunks reach the model, every time, and a missing filter is a leak, not a quality problem.

### When the model changes: re-embedding

Vectors from different embedding models are not comparable, even if they have the same length. Each model draws its own map. A question embedded with a new model, searched against chunks embedded with the old one, returns nonsense with full confidence.

So **changing the embedding model means re-embedding every chunk** and building a new index. With 400,000 chunks this is a batch job of hours, and it costs money if the model is a paid service. The usual safe way: build the new index next to the old one, fill it in the background, test it with real questions, switch the question path over in one step, and keep the old index until you are sure. Store the **model name and version** with every vector so you always know which map a vector belongs to.

## 2 · Why it matters

- **The vector index is the heart of retrieval.** If it misses the right chunk, the best language model in the world answers from the wrong passages.
- **Its two knobs set quality and cost.** The recall setting decides how often good chunks are missed; the speed decides how many machines you need.
- **The permission filter is a security control.** It belongs in the design and in testing, not left to a default.
- **The model choice is a long commitment.** Every chunk is tied to the model that embedded it; changing it is a planned migration.

## 3 · In our pipeline

- **What goes in:** one vector per chunk, plus metadata: chunk id, document id, source, date, permission groups, embedding model and version. The chunk text may be stored alongside, or fetched by id from another store (Lesson 5.9).
- **Size (example):** 400,000 chunks × 1,024 numbers × 4 bytes is about 1.6 GB of vectors before the index's own overhead. That often fits in one machine's memory, which keeps search fast. Tens of millions of chunks would need compression or splitting (Lesson 5.3).
- **Freshness:** when a document changes, its old vectors are deleted and new ones added. How quickly the index shows the change is the freshness question from Module 3.
- **Recall:** worth measuring once with real questions: for 50 sample questions, compare exact search with the index's results.
- **Re-embedding:** plan for it from the start, with the model version stored on every vector.

Questions to bring to the team:

- Which embedding model do we use, how many numbers per vector, and is its version stored with each vector?
- Does our index filter by permission during the search or after it? What happens for a person who may see very little?
- Has anyone measured recall on our own questions, and with which settings?

## 4 · Try it

About 10 minutes, with paper and a pencil.

1. Draw a square map. Put 20 dots on it, roughly in four clumps. Label one clump "passwords", one "billing", one "holidays", one "deployments".
2. Draw four circles, one around each clump: those are the neighbourhoods. Mark a centre in each.
3. Put a question dot at the edge of the "passwords" clump, close to the border with "billing".
4. Approximate search, one neighbourhood: find the nearest centre, then the 3 nearest dots inside that circle only. Then exact search: the 3 nearest dots anywhere.
5. Shade half of the dots as "this person may not see". Repeat with a post-filter: take your 3 results and drop the shaded ones.

**What you should see:** searching one neighbourhood can miss a dot just across the border in "billing" that is actually nearer: that is lower recall. Opening two neighbourhoods finds it, at the cost of more comparisons. With the post-filter, you may end with one result or none; filtering during the search would have kept looking until it found 3 allowed dots.

## 5 · Check yourself

1. What does similarity search return? **The stored vectors closest to the question's vector, meaning the chunks with the most similar meaning.**
2. Why do vector databases use approximate indexes? **Comparing the question with every vector gets too slow and costly as the number of chunks and questions grows; an approximate index looks at only a small part.**
3. What does a recall of 0.9 mean? **On average the approximate search finds 9 of the true top 10 results that exact search would return.**
4. Why is filtering after the search risky for permissions? **If the person may see few documents, most or all of the nearest results may be dropped, leaving few or no sources.**
5. What must happen when the embedding model changes? **Every chunk must be re-embedded with the new model and a new index built, because vectors from different models are not comparable.**

## 6 · Design note

In section 6 of your design document, write a short "vector index" entry: the embedding model and its version, the number of vectors (from the estimation sheet), where the permission filter runs (during or after the search), the recall you aim for and how you will measure it, and the steps to re-embed when the model changes.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: Databases section (the roadmap does not have a vector node; this lesson extends it).
- Donne Martin, *The System Design Primer*: "Database" section, for the general store trade-offs this lesson applies to vectors.
- Microsoft Azure Architecture Center: guidance on designing retrieval-augmented generation solutions (chunking, embedding, and vector search phases).
- Malkov and Yashunin, "Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs" (2016), the HNSW paper.
- Jégou, Douze and Schmid, "Product Quantization for Nearest Neighbor Search" (2011), on compressing vectors.

All text and examples in this lesson are original and vendor-neutral. Counts and sizes are examples from the estimation sheet.

</details>

<details>

<summary>Video script</summary>

Let's start with a quick recap. An embedding model reads a piece of text and gives back a list of numbers. Say, a thousand and twenty-four of them. And that list captures what the text means.

"How do I reset my password?" and "I forgot my login details" share almost no words. But their lists of numbers come out very similar.

Think of each list as a point on a map. A normal map has two directions. This map has a thousand and twenty-four, which nobody can picture. But the rule is simple. Nearby points mean similar meaning. Each list is called a vector, and that's why we talk about vector databases.

[ pause ]

So how does search work? On the document path, every chunk gets embedded once, and its vector is stored. On the question path, the question gets embedded too, with the same model. Now it's one more point on the map. And the search is: find the stored points nearest to the question. That's similarity search.

The simplest way is to compare the question with every stored vector. That always finds the true nearest. But take our example from the estimation sheet. Four hundred thousand chunks. Every question means four hundred thousand comparisons, of a thousand numbers each. With many questions a second, or tens of millions of chunks, that gets too slow and too expensive.

[ pause ]

So vector databases build an approximate index, prepared ahead of time. It lets a search look at only a small part of the vectors, and still usually find the nearest ones.

Two common ideas. The first is neighbourhoods. Group the points into districts, each with a centre. To search, find the closest few districts, then look only inside them. Like finding a café by first picking the right part of town.

The second is a network of shortcuts. Link every point to a few of its near neighbours, and add some long links on top, like motorways above local roads. A search takes the motorways towards the question, then walks the local roads to the closest points. The best-known version of this is called H N S W.

[ pause ]

But approximate has a price. Sometimes the true nearest chunk sits in a district the search didn't open. You get a near chunk, but not the nearest.

The measure for this is called recall. Of the true top ten, how many did the search find? Every index has settings that trade recall for speed. Look in more districts, and recall goes up, but every search gets slower. There's no free setting. The team picks a point, by testing on its own questions, not by trusting a default.

[ pause ]

Next, filtering. Next to each vector, we store details. Which document it came from, the date, and, most important, who may see it.

And where the filter runs really matters. If you search first and filter afterwards, you might find the fifty nearest chunks, then drop every one the person can't see. For someone who can see very little, that can leave no sources at all. If the index filters during the search, it keeps looking until it has enough allowed chunks. Either way, the rule from module zero holds. The permission filter runs before anything reaches the model. Every time. A missing filter isn't a quality problem. It's a leak.

[ pause ]

Last idea, and a big one. Vectors from different embedding models can't be compared. Each model draws its own map. Search old chunks with a question from a new model, and you get nonsense, delivered with full confidence.

So changing the model means re-embedding every chunk, and building a new index. The safe way is to build the new index next to the old one, fill it in the background, test it with real questions, then switch over in one step. And store the model name and version on every vector, so you always know which map it belongs to.

You can feel all of this with a pencil. Draw twenty dots in four clumps, and circle each clump as a neighbourhood. Put a question right at the edge of one clump. Search only inside the nearest circle, and you may miss a dot just across the border that's actually closer. That's recall, on paper.

For your design document, write down the embedding model and version, how many vectors we'll hold, where the permission filter runs, the recall we're aiming for, and how we'll re-embed when the model changes.

Next lesson: the older cousin of vector search, the keyword search index, and why we usually want both.

</details>
