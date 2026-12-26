# Key points · 3.1 Availability vs consistency

## What this lesson covers
at: what availability and consistency mean, why keeping more than one copy
What **availability** and **consistency** mean, why more than one copy of data forces a choice between them, and why "how fresh must search results be?" is a consistency question.

## Two whiteboards that disagree
at: keeps its opening hours on two whiteboards
The manager updates the back-office board but not the front one. A customer reads the old hours. Nobody did anything wrong: there are **two copies**, and for a while they disagree.

## Answer now or wait
at: Now the customer has two options
Trust the front board and go home with an answer that may be out of date. Or check with the manager and wait, maybe for nothing. That choice is this module.

## The two words
at: means the system answers. Every request that reaches
**Availability:** the system answers, without errors and without waiting forever.

**Consistency:** every answer reflects the latest change, whichever copy you ask.

## Why copies exist
at: One copy of the data on one machine is simple
One copy is always consistent, but it is a **single point of failure** with limited capacity. **Replicas** are extra copies: if one fails, another answers, and reads can be spread over them.

## Copies disagree for a while
at: Copies have to be kept in step
Keeping copies in step takes time and a working connection. While a change travels, they disagree. Then the system must **prefer consistency** (refuse or wait) or **prefer availability** (answer, maybe with old data).

## The choice matters in bad moments
at: Most of the time, with a healthy connection
With a healthy connection the difference is tiny. It matters when a copy is slow, overloaded or cut off. Design means deciding in advance, on purpose, what happens then.

## Staleness is consistency
at: Freshness is the everyday face of consistency.
After a document changes, how long until search shows it? That delay is **staleness**. "Edits are searchable within 15 minutes" is a consistency requirement in plain words.

## No perfect both, and per-data choices
at: You cannot have both perfectly at every moment.
With data in more than one place, a system must sometimes choose. Not choosing means the code decides by accident. The **right choice differs per piece of data**: an old wiki paragraph is harmless, a removed permission is not.

## Expectations and cost
at: It sets user expectations.
People forgive "results may lag" but not **silent wrong answers**. Strong guarantees need coordination between copies, which costs time on every write and sometimes availability. Loose guarantees are cheaper and faster.

## Many copies of the same knowledge
at: Our pipeline keeps several copies of what is essentially
The source, the chunks and embeddings, the vector and keyword indexes, the metadata store and maybe replicas. Every step of the document path is a delay, so the pipeline is **never perfectly consistent** with its sources.

## Content versus permissions
at: Two kinds of data deserve different answers
**Content:** a version a few minutes old is usually fine; staying available matters more.

**Permissions:** if access is removed, quoting the document is a real problem. Being current can matter more than answering.

## Questions for the team
at: After someone edits a document, how soon do they expect
How soon should an edit show in search? How soon must a deleted or locked document leave answers? If the index is down, say "search is unavailable" or answer from an older copy?
