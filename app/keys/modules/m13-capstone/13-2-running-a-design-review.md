# Key points · 13.2 Running a design review

## What this lesson covers
at: how a team reviews a design document together
How a team reviews a design together: **four roles**, preparation, a one-hour agenda, asking instead of prescribing, **three severity levels**, turning findings into work, an AI first pass, and a safe room.

## Paper is cheaper than concrete
at: Before a house is built, the architect's drawings go to people
Drawings go to an engineer, an inspector and the owner. They ask questions; nobody redraws in the meeting. **Problems on paper cost an eraser**; problems in concrete cost a wall.

## What a design review is
at: is the same for a system: a planned reading of a design document
A **design review** is a planned reading by people other than the author, to find problems while cheap. Not an exam or a vote. Output: **findings**, each with severity, owner and next step.

![The steps of a design review, from preparation to a revised design](../../.gitbook/assets/diagrams/m13-review-flow.png)

## Four roles
at: wrote the design, answers questions and owns the revision
- **Author**: explains and listens, does not defend.
- **Reviewers**: two to four, each with a focus.
- **Note-taker**: not the author.
- **Decider**: settles disagreements. Never the same person as the author.

## Prepare ahead
at: The author sends the document, the diagrams and the open questions
Send the document **at least two working days ahead**, saying what feedback is wanted. Reviewers read alone with the checklist. **Reading during the meeting** wastes the meeting.

## The one-hour agenda
at: Everyone agrees the severity of each finding and who owns it.
Goal (5 min), author walk-through (10), **questions in checklist order** (30), agree severity and owners (10), outcome (5): go ahead, go ahead after blockers, or **review again**.

## Ask, do not prescribe
at: opens a conversation; the author may have an answer
A question opens a conversation and may reveal an unwritten answer. "You need a circuit breaker" **closes one**. Comment on the **design, not the person**.

## Three severity levels
at: the design cannot go ahead until this is fixed
- **Blocker**: breaks a requirement, leaks or loses data, or blows the budget.
- **Should fix**: start, but with an owner and date.
- **Note**: the author decides.

Severity is about **consequence**, not feeling.

## Every finding gets an ending
at: every finding gets one of three endings
A **decision-log record** when it changes a choice, a **task** with owner and date, or an **open question** in section 10. The findings table goes at the end of the document.

## An AI first pass
at: Before people spend their time, ask an assistant
Weigh it like a **well-read newcomer's notes**: good at spotting what's missing, weak on judgement. Drop findings with no quoted line, read "fine" rows hardest, and **never copy its severities**.

## Reviewing someone else's design
at: Read it twice: first as its future user
Read twice: as a **future user**, then with the checklist. Wherever you must guess, that's a finding. **Start with what is good.**

## A room safe to speak in
at: People must be able to say "I don't understand this part"
People must say "I don't understand" without paying for it. The decider **thanks** uncomfortable findings; the author names **known weaknesses first**. A silent review finds nothing.

## Why it matters
at: Cheap now, expensive later.
- **Cheap now**, an incident later.
- **Authors can't see their own gaps.**
- **Severity keeps it honest.**
- **Findings that become records survive.**

## Reviewing a new ticket source
at: Example review of a design for adding a ticketing system
The AI said "permissions: fine"; the security reviewer disagreed. **Blocker**: permissions copied nightly; D-14 makes changes reach the indexes within 15 minutes. Two should-fixes, one note. Outcome: **go ahead after the blocker** is fixed.
