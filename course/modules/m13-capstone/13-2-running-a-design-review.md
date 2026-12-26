# Lesson 13.2 · Running a design review

**Covers:** how a team reviews a design document together: the four roles (author, reviewers, note-taker, decider), preparation and reading time, a one-hour agenda, asking questions instead of prescribing answers, three severity levels for findings, turning findings into decision-log records and tasks, a first pass with an AI assistant and how much weight to give it, reviewing a design you did not write, and keeping the room safe to speak in. **Does not cover:** writing the document itself ([Lesson 13.1](13-1-putting-the-design-document-together.md)), the capstone brief and rubric ([Lesson 13.3](13-3-your-capstone-design-review.md)), or the content of each check (Modules 0 to 12, gathered in the [design review checklist](../../kit/design-review-checklist.md)).

## 1 · The idea

Before a house is built, the architect's drawings go to people who did not draw them: a structural engineer, a fire inspector, the future owner. The engineer asks where the load goes; the inspector asks how people get out. Nobody redraws the house in the meeting. They ask questions, mark what must change, and the architect revises. Problems found on paper cost an eraser. Problems found in concrete cost a wall.

A **design review** is the same for a system: a planned reading of a design document by people other than its author, to find problems while they are cheap to fix. It is not an exam or a vote. Its output is a short list of **findings**, each with a severity, an owner and a next step.

![The steps of a design review, from preparation to a revised design](../../.gitbook/assets/diagrams/m13-review-flow.png)

*Most of the work happens before and after the meeting. While blockers remain, the revised design goes round again.*

**Four roles.** In a small team one person can hold two, but never author and decider for the same design.

- **Author:** wrote the design, answers questions and owns the revision. Explains and listens; does not defend.
- **Reviewers:** two to four people who read in advance, each ideally with a focus (data, reliability, security and access, cost).
- **Note-taker:** writes every finding in the words agreed in the room, with its severity. Not the author, who should be thinking, not typing.
- **Decider:** settles disagreements and says at the end whether the design can go ahead; often the team lead or system owner.

**Preparation.** The author sends the document, the diagrams and the open questions (section 10) **at least two working days ahead**, and says what feedback is wanted ("Is the question path's time budget realistic?"). Reviewers read alone, with the [design review checklist](../../kit/design-review-checklist.md) open, and write their questions down. Reading during the meeting wastes the meeting.

**A one-hour agenda** (example timings):

| Time | Step |
|---|---|
| 5 min | The decider states the goal and what is out of scope today. |
| 10 min | The author walks the requirements and one diagram per path. No slides beyond the document. |
| 30 min | Reviewers raise questions, section by section, in checklist order. The note-taker writes each finding. |
| 10 min | Everyone agrees the severity of each finding and who owns it. |
| 5 min | The decider gives the outcome: go ahead, go ahead after the blockers are fixed, or review again. |

**Ask, do not prescribe.** "What happens to a question when the model provider is slow for two minutes?" opens a conversation; the author may have an answer that is simply not written down, which makes a smaller finding. "You need a circuit breaker" closes one, and may be wrong. Comment on the design, not the person: "the cache key has no permission scope", not "you forgot permissions".

**Three severity levels.**

- **Blocker:** the design cannot go ahead until this is fixed, because it would break a requirement, leak data, lose data, or cost far more than the budget. Example: answers are cached by question text alone, so one person could see an answer built from documents they may not open.
- **Should fix:** a real problem, but the design can start while it is fixed, with an owner and a date. Example: no one is named to look at the dead-letter queue.
- **Note:** a suggestion or clarity issue; the author decides. Example: the container diagram has fourteen boxes.

Severity is about consequence, not about how strongly someone feels.

**From findings to work.** After the meeting, every finding gets one of three endings: a **record in the [decision log](../../kit/decision-log.md)** (when it changes a choice, including "we considered this and kept the design"), a **task** with an owner and a date (when it is work to do), or a line in **section 10, open questions** (when nobody knows yet). The findings table goes at the end of the document.

**A first pass with an AI assistant.** Before people spend their time, ask an assistant to walk the document through the design review checklist, as in capsules [8.6](../m08-performance-antipatterns/8-6-designing-with-ai-reviewing-a-design-for-antipatterns.md) and [10.9](../m10-messaging-and-data-patterns/10-9-designing-with-ai-naming-the-patterns.md): one row per line, each marked fine, at risk or not enough information, with the quoted line that shows it. Weigh it like a well-read newcomer's notes: good at spotting what is missing (a call with no timeout, a requirement with no number), weak on judgement and on facts it was never given. Remove findings that cannot point to a line, read its "fine" rows hardest, and never copy its severities: people set severity. The meeting can then go on the hard questions.

**Reviewing a design you did not write.** Read it twice: first as its future user (can you say in two sentences what it does and for whom?), then with the checklist, following one document and one question through the diagrams using only what is written. Wherever you have to guess, that is a finding. Start your notes with what is good, so the author knows what not to change.

**Psychological safety, in plain terms.** People must be able to say "I don't understand this part" without paying for it later. The decider thanks people for uncomfortable findings; findings are about the document, never the author; and the author goes first in naming known weaknesses. A review where nobody speaks up finds nothing.

## 2 · Why it matters

- **Cheap now, expensive later.** A missing permission filter found on paper is a sentence; found after launch, it is an incident.
- **Authors cannot see their own gaps.** What the author assumed is invisible to the author. Fresh readers trip over it.
- **Severity keeps the review honest.** Without it, a font choice and a data leak sit side by side and get the same attention.
- **Findings that become records survive.** A finding written nowhere is forgotten within a month.

## 3 · In our pipeline

Example review of a design for adding a ticketing system as a new source: two reviewers (data, security), a note-taker, the team lead as decider. The AI first pass marked "permissions: fine"; the security reviewer disagreed, because the design never says how ticket permissions reach the indexes.

| Finding | Severity | Owner | Decision or task |
|---|---|---|---|
| Ticket permissions are copied to the indexes nightly, so a restricted ticket stays searchable for up to a day | Blocker | Author | D-14 · Permission changes reach the indexes within 15 minutes (example target) |
| No timeout or retry rule on the ticketing API call | Should fix | Author | Task: add the row to the call map and the reliability checklist by Friday |
| No estimate of ticket volume and growth | Should fix | Data reviewer | Task: fill the estimation sheet with ticket numbers |
| Should old closed tickets be indexed at all? | Note | Product owner | Section 10, open question 7 |

Outcome: go ahead after the blocker is fixed; the author sends the revised section to the security reviewer only.

## 4 · Try it

Ten minutes. Sort these five findings into **blocker**, **should fix** or **note**, and say what each becomes.

1. Deleted documents stay in the vector index until the weekly rebuild.
2. The monitoring plan has no alert for the permission canary.
3. The word "chunk" is used before it is defined in section 1.
4. The estimate uses 2,000 people, but the requirements say 5,000 may use it next year.
5. An AI review says "consider event sourcing for auditability". No requirement mentions audit history.

**What you should see:** (1) Blocker, if deletions must take effect quickly, as they usually must: a decision-log record and a task. (2) Should fix, or a blocker for sensitive sources: a task on the monitoring plan. (3) Note: the author fixes it. (4) Should fix: a task to redo the estimate and check the busy hour still fits. (5) Not a finding until it points to a problem; drop it, or record it as rejected.

## 5 · Check yourself

1. Why should the note-taker not be the author? **The author needs to listen and think during the meeting, and should not filter how findings are worded.**
2. What makes a finding a blocker? **Its consequence: it would break a requirement, leak or lose data, or blow the budget, so the design cannot go ahead until it is fixed.**
3. Why ask questions rather than prescribe fixes? **Questions find the gap and let the author explain or fix it; prescriptions may be wrong and start arguments.**
4. How much weight should an AI first pass carry? **It is a draft: keep only findings that point to a line in the document, check its "fine" rows hardest, and let people set severity.**
5. What are the three possible endings for a finding? **A decision-log record, a task with an owner and a date, or an open question in section 10.**

## 6 · Design note

At the end of your design document, add a "Review" section: who took each role, the date, the findings table (finding, severity, owner, decision or task), and the outcome. If your design has not been reviewed yet, write the names you would invite, each reviewer's focus, and the three questions you most want them to answer.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: the overall approach to a design and the topics a review walks through.
- Microsoft Azure Well-Architected Framework: the Well-Architected Review, an assessment of a workload against its pillars (reliability, security, cost, operations, performance), which inspires the idea of walking a fixed list of questions.
- Google, engineering practices documentation, "How to do a code review" and "The CL author's guide": on courtesy, commenting on the work rather than the person, explaining reasons, and marking comments by how much they matter.

All text and examples in this lesson are original. Numbers and the example review are illustrative.

</details>

<details>

<summary>Video script</summary>

Before a house is built, the drawings go to people who didn't draw them. A structural engineer. A fire inspector. The future owner.

Each one looks for something different. The engineer asks where the weight goes. The inspector asks how people get out. The owner asks where the morning sun falls. Nobody redraws the house in that meeting. They ask questions. They mark what has to change before building starts. And the architect goes away and revises.

A problem found on paper costs an eraser. A problem found in concrete costs a wall.

[ pause ]

A design review is the same thing for a system. People who didn't write the design read it, on purpose, to find problems while they're still cheap. It's not an exam. It's not a vote. What comes out is a short list of findings. Each with a severity, an owner and a next step.

There are four roles. The author wrote the design. They share it, answer questions, and own the revision. They explain. They don't defend.

The reviewers, two to four people, read it in advance. Ideally each has a focus. Data. Reliability. Security and access. Cost.

The note-taker writes down every finding, in the words agreed in the room. Not the author. The author should be thinking, not typing.

And the decider settles disagreements, and says at the end whether the design can go ahead.

[ pause ]

Most of the work happens outside the meeting. The author sends the document at least two working days ahead, and says what kind of feedback they want. Reviewers read alone, with the design review checklist open, and write their questions down. Reading during the meeting wastes the meeting.

The meeting itself is about an hour. Five minutes for the goal. Ten for the author to walk the requirements and one diagram per path. Thirty for questions, section by section. Ten to agree severities and owners. And five for the decider's outcome. Go ahead. Go ahead once the blockers are fixed. Or review again.

[ pause ]

Here's the habit that matters most. Ask, don't prescribe.

What happens to a question when the model provider is slow for two minutes? That opens a conversation. Maybe the author has an answer that just isn't written down. Then the finding is small. Write it in the document.

You need a circuit breaker. That closes the conversation. And it might be wrong.

And always talk about the design, never the person. The cache key has no permission scope. Not, you forgot permissions.

[ pause ]

Findings get one of three severities. A blocker means the design can't go ahead until it's fixed. It would break a requirement, leak data, lose data, or blow the budget. Should fix means a real problem, but work can start while it's fixed, with an owner and a date. And a note is a suggestion. The author decides.

Severity is about consequence. Not about how strongly someone feels.

After the meeting, every finding ends one of three ways. A record in the decision log, if it changes a choice. A task with an owner and a date, if it's work. Or an open question, if nobody knows yet.

[ pause ]

You can also ask an AI assistant for a first pass before anyone spends their time. Ask it to walk the checklist, one row per line, each marked fine, at risk, or not enough information. With the quoted line from the document.

Then treat it like notes from a well-read newcomer. Good at spotting what's missing. A call with no timeout. A requirement with no number. Weak on judgement, and on facts it was never given. Remove anything that can't point to a line. Read its fine rows hardest, because that's where misses hide. And never copy its severities. People set severity.

[ pause ]

If you're reviewing someone else's design, read it twice. Once as a future user. Can you say what it does, and for whom, in two sentences? Then again with the checklist, following one document and one question through the diagrams. Wherever you have to guess, that's a finding. And start your notes with what's good, so the author knows what not to change.

Last thing. People have to be able to say, I don't understand this part, without paying for it later. Thank people for the uncomfortable findings. Keep them about the document. And if you're the author, go first in naming the weaknesses you already know.

A review where nobody speaks up finds nothing.

Next, your own capstone review. Choosing a brief, what to hand in, and how it'll be judged.

</details>
