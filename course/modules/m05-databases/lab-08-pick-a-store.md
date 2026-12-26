# Lab 8 · Pick a store

**Kind:** matching exercise with a worked answer. **Time:** about 30 minutes. **No code, no installation.**

## Goal
Place each kind of data in a generic knowledge pipeline in a store, write down why, and compare your placement
with a worked answer that gives reasons and accepts more than one good choice. The result goes straight into the
[data placement list](../../kit/data-placement.md) in your design document.

## Open the lab
Open the interactive lab page: **Lab 8 · Pick a store** (single offline page,
`labs/lab-08-pick-a-store/index.html` in the course repository; a hosted link will be added here).

The page shows nine cards, one for each kind of data (source files, cleaned text, chunks, embeddings, document
metadata and permissions, processing records, the job queue, question and answer logs, cached answers), and
eight bins, one for each kind of store (object storage, relational database, document store, key-value store,
vector index, search index, queue, wide-column or log store). Each card shows a hint about size and use, with
example numbers from the estimation sheet. Nothing is saved or sent anywhere.

## Steps
1. **Read the cards.** For each one, ask the four questions from [Lesson 5.9](5-9-choosing-a-store.md): how is
   it written and read, how fresh must it be, how big is it, and what kind of question is asked of it?
2. **Place every card.** Tap a card, then tap a bin. (On a computer you can also drag a card onto a bin.) To move
   a card, tap it in its bin and tap another bin; **Back to the tray** returns it.
3. **Justify.** Each placed card has a **Why?** box. Write one line for at least four cards, naming the access
   pattern or consistency need that decided it.
4. **Check.** Press **Show worked answer**. Each card is marked **best fit**, **also fine** or **rethink**, with
   the reason and the acceptable alternatives.
5. **Rethink.** For every card marked rethink, read the reason, move it, and note which of the four questions you
   had skipped.
6. **Copy.** Press **Copy as text** and paste the result into section 6 of your design document, next to the data
   placement list.

## What you should see
Most cards land on a best fit or an acceptable alternative: several stores can hold the same data reasonably,
and the worked answer says when each is fine (for example, jobs as a table in the relational database at low
volume, or logs as daily files in object storage). The common rethinks are permissions in a store that may
return old data or cannot join to groups, embeddings anywhere other than a vector index (or a relational database
with a vector extension at small scale), and cached answers in a durable database instead of a fast store with
expiry. Bins such as the document store may end up empty, which is fine: a design does not need every kind of
store, and fewer stores is a good thing.

## Check yourself
1. Why are metadata and permissions best in a relational database? **They need strong consistency and
   transactions, because an old permission is a leak, and checking them means joining documents to groups.**
2. Why is object storage right for source files but wrong for embeddings? **Files are written once and read
   whole by name, which object storage does cheaply; embeddings must be searched by meaning, which only a vector
   index does at speed.**
3. Why is a relational table an acceptable home for the job queue in a small pipeline? **At low volume, a table
   with a status column works and avoids running another system; a dedicated queue earns its place when volume,
   retries and bursts grow (Module 7).**
4. Which of your placements are sources of truth, and which can be rebuilt? **Source files, metadata and
   permissions, and processing records are sources of truth; the indexes, cache and cleaned text can be rebuilt
   from them.**
5. Did any bin stay empty, and is that a problem? **Usually the document store or wide-column bin; no, because
   every extra store has a running cost, and a good design uses the fewest stores that fit.**
