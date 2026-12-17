# Lesson 3.3 · Weak, eventual and strong consistency

**Covers:** the three common consistency patterns (weak, eventual, strong), what each promises and costs, the useful middle ground "read your own writes", and how to write a freshness requirement that names a pattern and a time. **Does not cover:** the CAP theorem itself (Lesson 3.2), how replicas copy data (Lesson 3.5), or database transactions (Module 5).

## 1 · The idea

Think of three ways news can reach the people in an office.

- **A rumour.** Someone mentions it at lunch. Some people hear it, some do not, and nobody checks. That is fine for "there is cake in the kitchen": if you miss it, nothing breaks.
- **A newsletter.** It goes out to everyone and arrives over the next hour. For a while, some people know and some do not. But everyone will know in the end.
- **A meeting.** Nobody leaves until everyone has heard and confirmed. Slow, and impossible if someone cannot attend. But when it ends, everyone knows the same thing.

These are the three main **consistency patterns**: promises a system makes about what you see after data changes.

**Weak consistency.** After a write, a read may or may not see it. The system makes no promise and does not try hard to catch up. This sounds useless, but it fits data where only "now" matters and old values are worthless anyway: a live view count, the position of a cursor in a shared document, a video call where a dropped moment is simply skipped.

**Eventual consistency.** After a write, reads may return old data for a while, but if no new writes arrive, all copies will **eventually** agree and return the latest value. The system copies changes in the background, usually quickly. This is the normal behaviour of AP systems (Lesson 3.2): they stay available during trouble and catch up afterwards. Most search indexes, caches and replicated stores used for reading are eventually consistent.

Two cautions about "eventually":

- It does not say *how long*. A milliseconds lag and an hours lag are both "eventual". A good requirement adds a number: "within 15 minutes for 95 out of 100 changes".
- During the lag, two people asking at the same moment can see different answers, and one person refreshing can see a change appear, disappear, and appear again if their requests hit different copies.

**Strong consistency.** After a write is confirmed, every read sees it. All copies behave as if there were one. To achieve this, a write is confirmed only after enough copies have it, or all reads go to the one copy that is guaranteed current. This is how CP systems behave. The cost: writes take longer (they wait for confirmations), and during a partition some requests must be refused.

**The useful middle: read your own writes.** Often what people actually need is narrower than strong consistency: *after I change something, I see my change*. Other people may see it a little later; that is fine. This guarantee, called **read-your-own-writes** (or read-after-write), avoids the most confusing experience of eventual consistency, "I just saved it and it's gone!", at a fraction of the cost of making everything strong. A system can provide it by, for example, sending a person's reads to the copy their write went to for a short time after they write.

| Pattern | Promise after a write | Cost | Fits |
|---|---|---|---|
| Weak | None | Lowest | Live, throwaway data |
| Eventual | Everyone sees it, after a delay | Low; stays available | Search indexes, caches, read copies |
| Read your own writes | The writer sees it at once; others after a delay | Moderate | Editing tools, settings pages |
| Strong | Everyone sees it at once | Highest; slower writes, refusals during a partition | Permissions, money, stock counts, locks |

## 2 · Why it matters

- **"Consistent" is not one thing.** When someone says a system is consistent, ask which pattern they mean and how long the lag is. The answers can differ by hours.
- **The pattern decides the user experience.** Eventual consistency without read-your-own-writes produces "where did my edit go?" complaints. Strong consistency where it is not needed produces slowness and errors.
- **Each pattern has a price.** Stronger promises cost latency, availability, or both. Paying for strong consistency on data that does not need it is waste; skimping on data that does need it is a risk.
- **Requirements become testable.** "Eventually consistent, 95% of changes visible within 15 minutes" can be measured. "Up to date" cannot.

## 3 · In our pipeline

Our pipeline is **eventually consistent by nature**: a change in a source is fetched, cleaned, chunked, embedded and indexed, and each step takes time. The useful questions are how long the lag is and where stronger promises are needed.

- **Content search: eventual, with a number.** For example: "a changed document is searchable within 30 minutes for 95 changes out of 100" (example values; agree yours with the team). Lesson 2.4 showed how to write this with a percentile.
- **The editor's own view: read your own writes.** If the pipeline has a page where someone uploads or edits a document and then searches for it, they will expect to see it. Options: show the new document as "processing" with an expected time, or search it directly until the index catches up.
- **Permissions: strong, or close to it.** The check "may this person read this document?" should use current data at the moment of answering, not a copy that is hours old. A common design is to keep content in an eventually consistent index but check permissions against an authoritative, current source before showing results.
- **Live signals: weak is fine.** A "questions answered today" counter on a dashboard does not need any promise.

Questions to bring to the team:

- What is our real lag today, from a change in a source to that change being searchable? Has anyone measured it?
- Do people ever search for something they just added? What do they see?
- Where does the permission check get its data, and how old can that data be?

## 4 · Try it

Match each piece of data to the weakest pattern that is still acceptable, and write one sentence of reasoning. About ten minutes.

1. The text of a wiki page, as searched by everyone.
2. The list of groups a person belongs to, used for access checks.
3. A document someone just uploaded, as seen by that same person.
4. The number of people using the chat right now, shown on a dashboard.
5. Whether an ingestion job has already been claimed by a worker, so two workers do not process the same document.

**What you should see:** (1) Eventual, with a stated lag: a slightly old version is acceptable. (2) Strong, or eventual with a very short, measured lag: stale group membership can show documents to the wrong person. (3) Read your own writes: the uploader expects to see it; others can wait. (4) Weak: an approximate live count is fine. (5) Strong: if two workers can both believe they claimed the same job, the document is processed twice. This is the "lock" case in the table, and Module 7 returns to it.

## 5 · Check yourself

1. What does eventual consistency promise? **If writes stop, all copies will eventually return the latest value; until then, reads may return old data.**
2. What is missing from "the index is eventually consistent" as a requirement? **How long "eventually" is: a time limit, ideally with a percentile.**
3. What does strong consistency cost? **Slower writes, because they wait for confirmation from copies, and refused requests during a network partition.**
4. What is read-your-own-writes, and why is it useful? **A guarantee that a person sees their own changes immediately while others may see them later; it prevents the "my edit disappeared" experience without making everything strong.**
5. Name one kind of data where weak consistency is fine. **Live, throwaway values such as a current-users counter or a view count.**

## 6 · Design note

In section 2 of your design document (requirements), name the consistency pattern for each kind of data: content, permissions, the uploader's own view, job claims and dashboards. For every "eventual", add a time and a percentile. In section 8 (risks), note any place where the pipeline currently gives a weaker pattern than you just wrote.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Consistency Patterns", "Weak Consistency", "Eventual Consistency" and "Strong Consistency" nodes.
- Donne Martin, *The System Design Primer*: "Consistency patterns".
- Werner Vogels, "Eventually Consistent" (Communications of the ACM, 2009), on the range of guarantees including read-your-writes.
- Microsoft Azure Architecture Center: "Data considerations for microservices" (eventual consistency between services).

All text and examples in this lesson are original. Lag times are examples.

</details>

<details>

<summary>Video script</summary>

Think about three ways news can travel around an office.

The first is a rumour. Someone mentions it at lunch. Some people hear it, some don't, and nobody checks. That's fine for "there's cake in the kitchen". If you miss it, nothing breaks.

The second is a newsletter. It goes out to everyone and arrives over the next hour. For a while, some people know and some don't. But in the end, everyone knows.

The third is a meeting. Nobody leaves until everyone has heard and confirmed. It's slow. It's impossible if someone can't attend. But when it ends, everyone knows exactly the same thing.

Those are the three main consistency patterns. Promises a system makes about what you see after data changes.

[ pause ]

The rumour is weak consistency. After a change, a read may or may not see it. The system makes no promise, and doesn't try very hard to catch up. That sounds useless, but it fits data where only right now matters. A live view counter. The position of someone's cursor in a shared document. A video call, where a dropped moment is simply skipped. Old values are worthless anyway.

The newsletter is eventual consistency. After a change, reads may return old data for a while. But if no new changes arrive, all the copies will eventually agree. The system copies changes in the background, usually quickly. This is how A P systems behave, the ones from the last lesson. They stay available during trouble, and catch up afterwards. Most search indexes and caches work this way.

Two cautions about the word "eventually".

First, it doesn't say how long. A few milliseconds and a few hours are both eventual. So a good requirement adds a number. Something like: within fifteen minutes, for ninety-five changes out of a hundred.

Second, during the lag, strange things can happen. Two people asking at the same moment can see different answers. And one person refreshing the page can see a change appear, disappear, and appear again, if their requests land on different copies.

[ pause ]

The meeting is strong consistency. Once a change is confirmed, every read sees it. All copies behave as if there were only one. To do that, the system only confirms a change after enough copies have it, or it sends every read to the one copy that is guaranteed to be current.

The cost is real. Changes take longer, because they wait for confirmations. And during a network partition, some requests have to be refused. That is the C P behaviour from the last lesson.

Now, there's a useful middle ground. Often, what people actually need is narrower than strong consistency. They need this: after I change something, I see my change. Other people can see it a bit later. That's fine.

This is called read your own writes. It avoids the most confusing moment of eventual consistency. "I just saved it, and it's gone!" And it costs much less than making everything strong. One way to do it is to send a person's reads to the same copy their change went to, for a short while after they make it.

[ pause ]

So which patterns fit our pipeline?

First, notice that our pipeline is eventually consistent by nature. A change in a source has to be fetched, cleaned, chunked, embedded and indexed. Every step takes time. So the question isn't whether there's a lag. It's how long the lag is, and where we need something stronger.

For content search, eventual is right, with a number attached. For example, a changed document is searchable within thirty minutes, for ninety-five changes out of a hundred. Those are example values. Agree yours with the team.

For someone who just uploaded a document, read your own writes. They'll search for it straight away, and expect to find it. At the very least, show it as "processing", with an expected time.

For permissions, strong, or very close to it. The check "may this person read this document?" should use current data at the moment of answering. A common design keeps content in an eventually consistent index, but checks permissions against an up-to-date source before showing any result.

And for a live counter on a dashboard, weak is perfectly fine.

One more case is worth noticing. When an ingestion job is claimed by a worker, two workers must never both believe they claimed it. Otherwise the same document gets processed twice. That needs strong consistency, and we'll come back to it when we study queues.

[ pause ]

Here's a question for your team. What is our real lag today, from a change in a source to that change being searchable? Has anyone measured it? If not, that's worth doing before anyone promises a number.

Next, we look at what happens when a server fails, and how a system switches to a copy: failover.

</details>
