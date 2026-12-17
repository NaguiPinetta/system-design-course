# Lesson 3.1 · Availability vs consistency

**Covers:** what availability and consistency mean, why keeping more than one copy of data creates a choice between them, how the choice shows up as "an answer now" versus "the right answer", and why the module question (how fresh must search results be?) is a consistency question. **Does not cover:** the formal CAP theorem (Lesson 3.2), the different strengths of consistency (Lesson 3.3), how copies are kept and switched (Lessons 3.4 and 3.5), or how to measure availability in numbers (Lesson 3.6).

## 1 · The idea

Picture a team that keeps its opening hours on two whiteboards: one at the front door, one in the back office. On Monday the manager changes the Saturday hours on the back-office board and heads out before updating the front one. A customer at the door reads the old hours. Nobody did anything wrong. There are two copies, and for a while they disagree.

Now the customer has two options when the boards might disagree. They can trust the front board and go home with an answer that may be out of date. Or they can insist on checking with the manager first and wait, maybe for a long time, maybe for nothing if the manager cannot be reached.

That small story holds the two words this module is about.

- **Availability** means the system answers. Every request that reaches a working part gets a reply, without errors and without waiting forever. A system that is "up" is available.
- **Consistency** means every answer reflects the latest change. Whichever copy you ask, you get the same, current data. If a document was edited a minute ago, a consistent system never shows you the old version.

**Why copies exist at all.** One copy of the data on one machine is simple and always consistent: there is nothing to disagree with. But that one machine is also a single point of failure: if it stops, everything stops. It also has limited capacity. So real systems keep **replicas**, extra copies of the same data, often on different machines or in different places. Replicas make a system more available (if one copy fails, another answers) and let it serve more reads (requests can be spread over the copies).

**The catch.** Copies have to be kept in step, and keeping them in step takes time and a working connection between them. While a change travels from one copy to another, the copies disagree. If the connection breaks, they may disagree for much longer. In that window, a system has to pick its behaviour:

- **Prefer consistency:** refuse to answer, or wait, until it can be sure the answer is current. Correct, but less available.
- **Prefer availability:** answer from whatever copy it can reach, even if that copy might be behind. Always replies, but sometimes with old data.

Most of the time, with a healthy connection and changes arriving in well under a second, the difference is tiny. The choice matters during the bad moments: when a copy is slow, overloaded or cut off. Designing a system means deciding, in advance and on purpose, what it does in those moments.

**Freshness is the everyday face of consistency.** For a knowledge pipeline, "consistency" usually shows up as a simpler question: after a document changes, how long until search and answers reflect the change? That delay is called **staleness** (how far behind the copy you read is). A requirement such as "edits are searchable within 15 minutes" is a consistency requirement written in plain words.

## 2 · Why it matters

- **You cannot have both perfectly at every moment.** Once data lives in more than one place, there will be moments when a system must choose between answering and being certain. Pretending otherwise just means the choice gets made by accident, by whoever writes the code.
- **The right choice differs per piece of data.** Showing a slightly old paragraph of a wiki page is usually harmless. Showing a document to someone whose access was removed an hour ago is not. One system can make different choices for different data.
- **It sets user expectations.** People forgive "this page was updated in the last few minutes, results may lag". They do not forgive silent wrong answers. Naming the trade-off lets you explain it.
- **It drives cost.** Strong guarantees need coordination between copies, which costs time on every write and sometimes availability. Loose guarantees are cheaper and faster. Lesson 3.3 shows the range.

## 3 · In our pipeline

Our pipeline keeps several copies of what is essentially the same knowledge:

- the **source** (the wiki page, the ticket, the file);
- the **chunks and embeddings** made from it;
- the **vector index** and the **keyword index** that search those chunks;
- the **metadata store** (titles, owners, dates, who may read what);
- possibly **replicas** of the index or metadata store for capacity or safety.

Every step of the document path (Lesson 0.4) is a delay between the source changing and the indexes catching up. So the pipeline is never perfectly consistent with its sources. The design question is how far behind is acceptable, and for which data.

Two kinds of data deserve different answers:

- **Content** (the text of documents). Answering from a version a few minutes old is usually fine, and keeping the question path available matters more.
- **Permissions** (who may read a document). If access is removed, an answer that still quotes the document is a real problem. Here, being current can matter more than answering at all.

Questions to bring to the team:

- After someone edits a document, how soon do they expect search to show the change? Minutes, hours, the next day?
- When a document is deleted or its access is removed, how soon must it disappear from answers?
- If the index cannot be reached, should the chat say "search is unavailable", or answer from an older copy?

## 4 · Try it

For each situation, decide whether you would prefer the system to **answer now, possibly with old data** (availability) or **wait or refuse until it is sure** (consistency). Write one sentence of reasoning for each. About ten minutes.

1. A colleague fixed a typo in a how-to page. Someone searches for that page two minutes later.
2. A document containing salary data was shared with the whole company by mistake. Access was removed five minutes ago. Someone asks a question that would match it.
3. The keyword index is temporarily unreachable, but the vector index works.
4. A new policy replaces an old one today. People ask "what is the travel policy?"

**What you should see:** (1) Availability: an old typo is harmless, an error is not. (2) Consistency: an answer that quotes a document the person can no longer read is worse than no answer, so the permission check must use current data even if that means refusing. (3) Availability, with a note: answering from the vector index alone is better than failing, as long as the answer can say results may be incomplete. (4) It depends, which is the honest answer: content lag is normally fine, but for a policy that changes on a given day, a short lag can mislead. You might keep availability and show the document's last-updated date so people can judge.

## 5 · Check yourself

1. What does availability mean? **The system answers every request it receives, without errors and without waiting forever.**
2. What does consistency mean? **Every answer reflects the latest change, whichever copy of the data you ask.**
3. Why do systems keep replicas at all? **So that losing one copy does not stop the system, and so reads can be spread over several copies.**
4. When does the choice between availability and consistency actually bite? **When copies disagree and cannot quickly catch up: a change is still travelling, a copy is slow, or the connection between copies is broken.**
5. Give one piece of pipeline data where consistency matters more than availability. **Permissions: an answer must not use a document the person is no longer allowed to read.**

## 6 · Design note

In section 2 of your design document (requirements), write a freshness requirement for content ("a changed document is searchable within ... for 95 out of 100 changes") and a separate one for permissions ("removed access takes effect within ..."). In section 7 (decisions and trade-offs), add a first line: "When copies disagree, content prefers ... and permissions prefer ...". You will record it properly as a decision in the capsule at the end of this module.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Availability vs Consistency" node.
- Donne Martin, *The System Design Primer*: "Availability vs consistency".
- Microsoft Azure Architecture Center: "Data partitioning" and "Data considerations for microservices" guidance, on keeping copies of data in step.

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Imagine a team that keeps its opening hours on two whiteboards. One by the front door. One in the back office.

On Monday, the manager changes the Saturday hours on the back-office board. Then she gets a phone call, and walks out before updating the front one. A customer comes to the door and reads the old hours.

Nobody did anything wrong. There are simply two copies, and for a while they disagree.

[ pause ]

Now think about that customer. When the boards might disagree, they have two choices. They can trust the front board and go home with an answer. It might be out of date. Or they can insist on checking with the manager first. That means waiting. Maybe a long time. Maybe for nothing, if the manager can't be reached.

That little story holds the two words this whole module is about.

Availability means the system answers. Every request gets a reply. No error, no waiting forever. A system that is up is available.

Consistency means every answer reflects the latest change. Whichever copy you ask, you get the same, current data. If a document was edited a minute ago, a consistent system never shows you the old version.

[ pause ]

So why have copies at all? One copy, on one machine, is simple. It is always consistent, because there is nothing to disagree with. But that one machine is also a single point of failure. If it stops, everything stops. And it can only handle so much work.

So real systems keep replicas. Extra copies of the same data, often on different machines, sometimes in different buildings. Replicas make a system more available, because if one copy fails, another can answer. And they let it handle more reads, because requests can be spread across the copies.

Here is the catch. Copies have to be kept in step. That takes time, and it takes a working connection between them. While a change travels from one copy to another, the copies disagree. If the connection breaks, they might disagree for much longer.

In that window, the system has to pick a behaviour.

It can prefer consistency. Refuse to answer, or wait, until it is sure the answer is current. That is correct, but less available.

Or it can prefer availability. Answer from whatever copy it can reach, even if that copy might be behind. It always replies, but sometimes with old data.

Most of the time, the difference is tiny. Changes arrive in well under a second, and nobody notices. The choice matters in the bad moments. When a copy is slow, or overloaded, or cut off. Good design means deciding in advance, and on purpose, what happens in those moments. Otherwise the choice gets made by accident, by whoever writes the code.

[ pause ]

For a knowledge pipeline, consistency usually shows up as a simpler question. After a document changes, how long until search and answers reflect it? That delay has a name: staleness. How far behind is the copy you are reading?

And here is the module question. How fresh must search results be after a document changes?

Look at our pipeline. It keeps several copies of the same knowledge. The source itself, the wiki page or the ticket. The chunks and embeddings made from it. The vector index and the keyword index. The metadata store, with titles, owners and who may read what. And maybe replicas of the index, for capacity or safety.

Every step of the document path is a delay between the source changing and the indexes catching up. So our pipeline is never perfectly consistent with its sources. The real question is how far behind is acceptable. And for which data.

Two kinds of data deserve different answers.

Content, the text of documents. Answering from a version a few minutes old is usually fine. Keeping the chat working matters more.

Permissions, who may read a document. Suppose a file with salary data was shared with everyone by mistake, and access was removed five minutes ago. An answer that still quotes that file is a real problem. Here, being current matters more than answering at all.

So one system can make different choices for different data. That is not a contradiction. It is design.

[ pause ]

Here is something to take to your team. After someone edits a document, how soon do they expect search to show the change? Minutes? Hours? The next day? And when access is removed, how soon must the document disappear from answers? Write both down. They are your first consistency requirements.

Next, we look at the famous rule behind this choice: the CAP theorem. And we will see exactly when it bites, and when it doesn't.

</details>
