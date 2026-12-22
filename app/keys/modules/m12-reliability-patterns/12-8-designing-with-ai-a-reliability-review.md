# Key points · 12.8 Designing with AI: a reliability review

## What this lesson covers
at: how to use an AI assistant to review a design for reliability
Using an AI assistant to review a design for reliability, **part by part and call by call**, and catching answers that add protection **in the wrong places**.

## Stacked patterns can hurt
at: Reliability patterns are easy to recommend and easy to stack.
Ask vaguely and you get **every pattern, everywhere**. Together they can make the system **less reliable**: retries in three layers multiply load, and a breaker with no fallback just turns slow errors into fast ones.

## Be specific
at: A reliability review is useful when it is specific
A useful review names **this call, this failure, this person, this recovery**. Give the assistant what it needs to be that specific.

## What to give the assistant
at: every call with its caller, path (question or document), timeout
- The **design document** and requirements.
- The **call map**: where retry layers and missing timeouts show.
- The monitoring plan and **real incidents**.
- The **reliability checklist** as the format.
- What it **must not do**: no pattern without a failure.

## A worked prompt
at: Review this design for reliability using the checklist
The prompt asks for one row per call and a walk-through for three parts. The chat app retries **twice**, the client retries **3 times**, and one team of four serves **900 people** in one region.

## The reply, with three flaws
at: Add retries with exponential backoff (3 retries)
The reply adds provider retries on top of the others, a breaker, sound rows for the **access check** and **vector index**, and **stamps in three regions**.

## The good parts are specific
at: The access check row separates errors
The access row fails **closed**: no answer rather than skipping permissions. The index row puts the deep check with the monitor and the shallow check with the load balancer, and names the **fallback**.

## Flaw 1: retries in three layers
at: The chat app tries 3 times, the client 4 times
3 × 4 × 4 = **48 calls** for one question while the provider struggles: a **retry storm**. "Extra resilience" is the warning phrase. Retry in **one layer**, with a budget.

## Flaw 2: no fallback
at: When the breaker opens, what does the person see?
The reply never says what the person sees, so it is "an error, faster". A breaker needs an **open-state plan**: relevant documents, a second model, or a queued answer. Or **drop the breaker**.

## Flaw 3: stamps for one team
at: Nine hundred people, one office region, one team of four.
Three stamps would roughly **triple the fixed cost** for users in one place. Better: name the current **blast radius** and a cheaper step, like a standby index and keyword-only fallback.

## Check the reply: retries and timeouts
at: Count the retry layers on every call.
1. **Count retry layers**; multiply attempts.
2. Every breaker has an **open-state plan**.
3. Retries only on work **safe to repeat**.
4. Timeouts fit **inside the person's wait**.
5. Every failure ends with **what the person sees**.

## Check the reply: access, sagas, size
at: If the access check cannot be reached, the safe answer is no answer.
6. **Fail closed** on access.
7. Multi-step changes need a **saga**.
8. Protection **sized to the risk**.

Trick: ask it to **play the failure** minute by minute for ten minutes.

## The reliability checklist
at: one row per call or part on the question and document paths
One row per call or part: timeout, retries, breaker, bulkhead, health depth, compensation, blast radius, plus a **failure-mode walk-through**. Part 3 of the catalog adds **eleven reliability patterns**. It feeds the capstone.
