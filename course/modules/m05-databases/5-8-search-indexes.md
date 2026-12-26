# Lesson 5.8 · Search indexes (keyword and hybrid)

**Covers:** what an inverted index is, how keyword search ranks results in plain words, why exact terms such as error codes and product names need keyword search, and hybrid search that combines keyword and vector results. **Does not cover:** how vector search works (Lesson 5.7), re-ranking with a language model in detail, or caching search results (Module 6).

## 1 · The idea

Open a thick cookbook at the back. The index lists words in alphabetical order, and next to each word the pages where it appears: *saffron: 41, 112, 230*. To find every recipe with saffron, you do not read the book. You look up one word and get the pages.

A **search index** does exactly that for a whole collection of text. It is called an **inverted index** because it turns the documents inside out: instead of "document → the words in it", it stores "word → the documents (and positions) where it appears". The list for one word is called its **posting list**.

Building it takes a few steps, done when a chunk is added:

1. **Split the text into words** (called tokens): "Error E-4012 when signing in" becomes *error*, *e-4012*, *when*, *signing*, *in*.
2. **Normalise them**: lower case, and often reduce words to a common root, so *signing*, *signed* and *sign* all match. Very common words like *the* may be ignored.
3. **Add the chunk to each word's posting list**, with how often the word appears.

A search for "E-4012 sign in" looks up three posting lists and combines them. That takes milliseconds even across millions of chunks, because the work was done ahead of time.

### How keyword ranking works, in plain words

Many chunks will contain at least one of the words. Which come first? Most keyword search engines score each chunk with a formula from the same family (a widely used one is called BM25). You do not need the formula, only its three ideas:

- **Rare words count more.** *Sign* appears in thousands of chunks; *E-4012* appears in three. A chunk that matches the rare word is much more likely to be what you want. (This is the "inverse document frequency" idea.)
- **More mentions count more, up to a point.** A chunk that mentions *E-4012* four times is probably about it; a chunk that mentions it forty times is not ten times better. The score grows, then flattens.
- **Short chunks are not punished for being short.** A match in a short chunk weighs a little more than the same match buried in a very long one, because it is more likely to be the main topic.

### Why exact terms need keyword search

Vector search (Lesson 5.7) finds meaning, and it is very good with paraphrases. But embeddings blur exact strings. To an embedding model, *E-4012* and *E-4021* look almost identical: both are "some error code". The same goes for product names, version numbers, ticket ids, people's names, part numbers and acronyms the model never saw in training.

Someone who types *E-4012* wants the runbook for E-4012, not the one for a similar code. Keyword search treats *E-4012* as a rare, exact word and puts the right chunk at the top. And the reverse is just as true: someone who types "I can't get into my account" will not find a page titled "Resetting your sign-in credentials" by keyword, but vector search will.

### Hybrid search: both at once

So many retrieval systems run **both** searches for every question and merge the results. That is **hybrid search**.

![A question runs as a keyword search and a vector search; a merge step combines the two ranked lists](../../.gitbook/assets/diagrams/m05-hybrid-search.png)

*Each search returns its own ranked list. The merge step rewards chunks that rank well on either list, and most of all on both.*

The two searches produce scores on different scales, so you cannot simply add them. Two common ways to merge:

- **Merge by position (rank fusion).** Ignore the raw scores and look only at positions: first place on a list is worth the most, second a little less, and so on. Add up each chunk's points from both lists. A chunk that is 2nd on one list and 3rd on the other beats one that is 1st on one list and missing from the other. The best-known version is called reciprocal rank fusion. It is simple and needs no tuning to start.
- **Merge by weighted scores.** Rescale both scores to the same range, then combine them with a weight, say 60% meaning and 40% keywords. More control, but the weight must be tested on real questions.

Some systems add a third step, a **re-ranker**: a model that reads the question and each of the top 20 or so merged chunks together and re-orders them. It is slower and costs more per question, but often improves the final top 5.

The costs of hybrid search are real but modest: two indexes to build, keep fresh and secure; two searches per question (they run at the same time, so the wait is the slower of the two, plus the merge); and one more setting to tune.

## 2 · Why it matters

- **Each search misses what the other finds.** Vector search alone fails on codes and names; keyword search alone fails on paraphrases. Company knowledge has plenty of both.
- **The failures are silent.** When retrieval misses the right chunk, the language model still writes a fluent answer from the wrong ones. Nobody sees an error message.
- **Both indexes need the same rules.** Freshness, deletion and permission filters must apply to the keyword index as strictly as to the vector index. A permission filter on one and not the other is still a leak.

## 3 · In our pipeline

- **What goes in:** each chunk's text, its id, and the same metadata as the vector index (document, source, date, permission groups), so both can be filtered the same way.
- **Size (example):** the text of 400,000 chunks of about 400 tokens is around 0.64 GB; the inverted index adds a similar amount or less. Small next to the vectors.
- **One system or two:** some vector databases also offer keyword search, and some search engines also offer vector search. Running one system that does both is simpler; running two specialised ones may give better results in each. Either is reasonable; what matters is that both searches happen and that they share permission rules.
- **Questions that need keywords:** look at real questions for error codes, product names, ticket ids and version numbers. If they are common, hybrid search is not optional.

Questions to bring to the team:

- Do we run keyword search today, vector search, or both? How are the results merged?
- Is the permission filter applied identically in both searches?
- When a document is deleted, how long until it disappears from each index?

## 4 · Try it

About 10 minutes, on paper.

1. Take these five example chunks:
   (A) "Error E-4012 means the sign-in token expired. Sign in again."
   (B) "Error E-4021 means the upload was too large."
   (C) "If you cannot get into your account, reset your credentials from the profile page."
   (D) "Sign-in problems are often caused by an expired token."
   (E) "The holiday calendar is on the team page."
2. Build an inverted index by hand for the words *error*, *e-4012*, *sign*, *token*, *account*: for each word, list the chunks that contain it.
3. Rank the chunks for the question "E-4012 sign in" by keyword: rare words count more.
4. Now guess a vector ranking for the same question, by meaning only, remembering that the model barely tells E-4012 from E-4021.
5. Merge the two lists by position: 3 points for 1st, 2 for 2nd, 1 for 3rd.

**What you should see:** keyword search puts A first because *e-4012* appears only there; vector search likely ranks A, D and B close together (B because the codes look alike) and may put B above D. After merging, A is clearly first and D second, while B drops because it is weak on keywords. Chunk C, the best match for "I can't get into my account", would only be found by vector search.

## 5 · Check yourself

1. What does an inverted index store? **For each word, the list of chunks (and positions) where it appears.**
2. Why do rare words count more in keyword ranking? **A match on a word that appears in few chunks is much more likely to point to what the person wants than a match on a common word.**
3. Why can vector search miss "E-4012"? **Embeddings capture meaning and blur exact strings, so similar-looking codes get almost the same vector.**
4. What is hybrid search? **Running keyword search and vector search for the same question and merging the two ranked lists.**
5. Why merge by position rather than adding the raw scores? **The two searches score on different scales; positions are comparable without tuning.**

## 6 · Design note

In section 6 of your design document, write a "keyword and hybrid search" entry: whether we run keyword search, which kinds of exact terms our users type (with three real examples if you can find them), how the two result lists are merged, and how we make sure permission filters and deletions apply equally to both indexes.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: Databases section; search is not a separate node, and this lesson extends it.
- Donne Martin, *The System Design Primer*: "Database" and "NoSQL" sections, for the general trade-offs of adding a specialised store.
- Microsoft Azure Architecture Center: guidance on designing retrieval-augmented generation solutions, including the information retrieval phase and hybrid search.
- Robertson and Zaragoza, "The Probabilistic Relevance Framework: BM25 and Beyond" (2009), for the ranking ideas.
- Cormack, Clarke and Büttcher, "Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods" (2009).

All text and examples in this lesson are original and vendor-neutral. Sizes are examples from the estimation sheet.

</details>

<details>

<summary>Video script</summary>

Open a thick cookbook at the back. There's an index. Words in alphabetical order, and next to each word, the pages where it appears. Saffron: pages forty-one, one hundred and twelve, two hundred and thirty.

If you want every recipe with saffron, you don't read the whole book. You look up one word, and you get the pages.

A search index does exactly that, for a whole collection of text.

[ pause ]

It's called an inverted index, because it turns the documents inside out. Instead of "this document contains these words", it stores "this word appears in these documents". Building it happens when a chunk is added. Split the text into words. Tidy them up, so capital letters don't matter, and "sign", "signed" and "signing" all match. Then add the chunk to each word's list.

At question time, the search looks up a few lists and combines them. That takes milliseconds, even over millions of chunks, because the hard work was done in advance.

[ pause ]

But lots of chunks will match at least one word. Which come first? You don't need the formula. You need three ideas.

One. Rare words count more. "Sign" appears in thousands of chunks. "E four oh one two" appears in three. A match on the rare word is far more likely to be what you want.

Two. More mentions count more, but only up to a point. Four mentions probably means the chunk is about it. Forty mentions isn't ten times better.

Three. A match in a short chunk weighs a bit more than the same match buried in a very long one.

[ pause ]

Now, why do we need this at all, if we have vector search?

Because embeddings blur exact strings. To an embedding model, error E four oh one two and error E four oh two one look almost the same. Both are just "some error code". The same goes for product names, version numbers, ticket numbers, people's names. Someone who types the code wants the runbook for that exact code. Keyword search gets it right, because the code is a rare, exact word.

And the reverse is true too. Someone who types "I can't get into my account" won't find a page called "Resetting your sign-in credentials" by keywords. Vector search will.

Each one misses what the other finds. And here's the nasty part. When retrieval misses the right chunk, the model still writes a fluent answer, from the wrong chunks. Nobody sees an error.

[ pause ]

So many systems run both searches for every question, and merge the results. That's hybrid search.

The two searches score on different scales, so you can't just add the scores. The simple way is to merge by position. First place on a list earns the most points, second a bit less, and so on. Add up each chunk's points from both lists. A chunk that's near the top of both lists beats a chunk that's first on one list and missing from the other. This is called rank fusion, and it needs no tuning to get started.

Some systems add one more step, a re-ranker. A model reads the question next to each of the top twenty or so chunks, and puts them in a better order. It's slower and costs more, but it often helps.

[ pause ]

What does hybrid search cost? Two indexes to build, keep fresh and keep secure. Two searches per question, though they run at the same time. And one more setting to tune.

And one rule that's easy to forget. Every rule that applies to the vector index applies to the keyword index too. Freshness. Deletion. And above all, the permission filter. A filter on one index and not the other is still a leak.

Try it on paper with five tiny chunks. One about error E four oh one two, one about E four oh two one, one about getting into your account, one about expired sign-in tokens, and one about the holiday calendar. Rank them for the question "E four oh one two, sign in", first by keywords, then by meaning, then merge the two lists by position. You'll see the right chunk come out clearly on top, and the look-alike error code drop down the list. And you'll notice that the account chunk is only ever found by meaning.

[ pause ]

For your design document, write down whether we run keyword search, which exact terms our users type, with real examples if you can find them, how we merge the two lists, and how we make sure permissions and deletions apply equally to both.

Next, we put everything together. We've now met every kind of store. So how do you choose one for each kind of data?

</details>
