# Key points · 3.2 The CAP theorem

## What this lesson covers
at: what the CAP theorem says, what its three letters mean precisely
What the **CAP theorem** says and what its letters mean, why the real choice is made during a network partition, what CP and AP systems do, common misreadings, and PACELC.

## The link between buildings breaks
at: Go back to the two replicas from Lesson 3.1
Two replicas sit in two buildings. A writer updates replica A, and then the link breaks. Both replicas run, but they cannot talk. A reader in building B needs that document.

## Refuse or answer stale
at: Replica B has exactly two options
Replica B can **refuse** (error or spinner) or **answer** with the old version. There is no third option: it cannot know about a change it never received. That is the whole theorem.

## Same broken link, two choices
at: The same broken link, two choices.
A **CP** system refuses on the cut-off side to protect correctness. An **AP** system keeps answering and repairs the difference after the link heals.

![Two panels: in CP, the cut-off replica refuses; in AP, it answers with possibly stale data](../../.gitbook/assets/diagrams/m03-cap-partition.png)

## Where the theorem comes from
at: stated by Eric Brewer in 2000
Eric Brewer stated it in 2000; Seth Gilbert and Nancy Lynch proved it in 2002. It covers three properties of a system that keeps data on several machines.

## The three letters
at: every read returns the most recent write (or an error)
- **C:** every read returns the most recent write, or an error. Not the C in ACID.
- **A:** every request to a working machine gets a non-error reply in reasonable time.
- **P:** it keeps working when the network loses or delays messages.

## Not pick two of three
at: It is often quoted as "pick two of three"
In a networked system, partitions will happen, so you cannot decline P. **When a partition happens, choose consistency or availability.** With no partition, a system can be both.

## CP and AP
at: Systems are labelled by what they keep during a partition
**CP:** the side that cannot confirm it is current refuses or waits. Never stale; some errors. Use when a wrong answer is worse than none.

**AP:** every machine keeps answering, maybe stale, and writes are **reconciled** later.

## Three misreadings
at: Only if your data lives on one machine
- **CA** only works on one machine or a network that never fails.
- Real systems choose **per operation** and often let you tune it.
- AP is not inconsistent forever: it catches up. That is **eventual consistency**.

## PACELC: the healthy case
at: A later extension by Daniel Abadi adds the everyday case
Daniel Abadi's **PACELC**: with a Partition, choose Availability or Consistency; Else, Latency or Consistency. Waiting for every copy to confirm a write is slower, so the trade-off becomes speed instead of errors.

## A better question
at: It tells you which question to ask.
"Is it consistent?" is too vague. Ask what it does **during a partition, for which operations**. A design that has chosen behaves the way you agreed when network problems come.

## Normal case freed, labels explained
at: It frees the normal case.
The choice only bites during a partition, so you don't accept stale data or errors all the time. Labels like CP, AP or "read from primary" versus **"read from any replica"** now have a meaning.

## A ten-minute split in our pipeline
at: Imagine the link between them fails for ten minutes.
- **Index:** AP. Answers may miss ten minutes of changes.
- **Permissions:** CP. Refuse rather than show a document someone lost access to.
- **Job queue:** AP if it can merge, or CP. The design note says which.

## Questions for the team
at: Do we run any store as more than one copy today?
Do we run any store as more than one copy, and where? What would the chat do if the link failed for ten minutes? Which data could tolerate ten minutes of staleness?
