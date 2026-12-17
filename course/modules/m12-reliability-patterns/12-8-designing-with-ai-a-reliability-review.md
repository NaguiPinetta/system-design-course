# 12.8 · Designing with AI: a reliability review

**Capsule.** Short and practical: how to use an AI assistant to review a design for reliability, part by part and call by call, and how to catch the answers that add protection in the wrong places. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Reliability patterns are easy to recommend and easy to stack. Ask an assistant "how can we make our knowledge pipeline more reliable?" and you tend to get every pattern of this module, everywhere: retries on every call, a circuit breaker in front of every service, bulkheads, rate limits, stamps in three regions. Each sounds sensible on its own. Together they can make the system *less* reliable: retries in three layers multiply load during an outage (Lesson [12.1](12-1-retry.md)), and a breaker with nothing to fall back to just turns slow errors into fast ones (Lesson [12.2](12-2-circuit-breaker.md)).

A reliability review is useful when it is specific: this call, this failure, this person, this recovery. Give the assistant what it needs to be specific:

- **The design document**, above all the diagram as a list of parts and arrows, and the requirements (who must get an answer, how fast, how fresh).
- **The [call map](../../kit/call-map.md)**: every call with its caller, path (question or document), timeout, behaviour on errors and the callee's limits. This is where retry layers and missing timeouts show up.
- **The [monitoring plan](../../kit/monitoring-plan.md)**, so suggestions can name the signal that would show the problem, and so the assistant can see which health checks already exist.
- **What has actually gone wrong**, if anything: incidents, slow periods, complaints. Evidence beats imagination.
- **The [reliability checklist](../../kit/reliability-checklist.md)**, as the format for the answer: one row per call or part, and a failure-mode walk-through ("if X fails, the person sees Y, we recover by Z").
- **What it must not do**: suggest a pattern without the failure it handles; add retries in a layer that already has them or below one that does; propose a breaker without saying what the caller does while it is open; propose per-region or per-tenant copies without a stated reason.

## A worked conversation

A shortened example. The prompt:

> Review this design for reliability using the checklist (attached). For each call on the question path, fill
> one row. Then write the failure-mode walk-through for the model provider, the vector index and the access
> check. Only suggest a pattern for a failure you name, and say what the person sees.
> Design (excerpt, examples): chat app → question service → access check, vector index, keyword index,
> metadata store, model provider. The chat app retries failed requests twice. The HTTP client in the question
> service retries 3 times. One team of four runs it for 900 people in one office region.

An excerpt of the kind of reply to expect, with notes:

> **Model provider.** Add retries with exponential backoff (3 retries) in the question service's provider
> call, and keep the client's existing retries and the chat app's retries for extra resilience. *(Flaw 1)*
> Add a circuit breaker around the provider: after 5 failures in 30 seconds, open for 60 seconds. *(Flaw 2)*
> **Access check.** Timeout of 2 seconds, no retry on "denied", one retry on timeout. If it is down, refuse
> to answer and say so. **Vector index.** Deep health check every 60 seconds, reported to the monitor; the
> load balancer uses the shallow check. If the vector index fails, answer from keyword search only and show
> "results may be less complete".
> **Blast radius.** Deploy the pipeline as deployment stamps in three regions, so a regional outage affects
> only a third of users. *(Flaw 3)*

What to notice:

- **The good parts are specific.** The access check row separates errors that can succeed later from those that cannot, and fails *closed*: no answer rather than an answer that skips permissions. The vector index row puts the deep check with the monitor and the shallow check with the load balancer (Lesson [12.6](12-6-health-endpoint-monitoring-and-quarantine.md)), and its fallback tells the person what they get. Every row should look like that.
- **Flaw 1: retries in three layers.** The chat app tries 3 times, the client 4 times, and now the provider call 4 times: up to 3 × 4 × 4 = 48 calls for one question while the provider struggles. That is the retry storm of Lesson [8.5](../m08-performance-antipatterns/8-5-retry-storm-and-no-caching.md). "Extra resilience" is the warning phrase. The fix: retry in one layer only (usually the one closest to the provider), set a retry budget, and turn the others off.
- **Flaw 2: a breaker with no fallback.** When the breaker opens, what does the person see? The reply does not say, so the answer is "an error, faster". A breaker earns its place with a plan for the open state: "answers are delayed, here are the most relevant documents", a second model, or a queued answer sent later. Ask for it, or drop the breaker.
- **Flaw 3: stamps for a single-team tool.** Nine hundred people, one office region, one team of four. Three stamps would roughly triple the fixed cost and the operations work, for users who are all in one place (Lesson [12.7](12-7-deployment-stamps-and-geodes.md)). The useful remark would have been the current blast radius ("everyone, if the index fails") and a cheaper step: a standby index and the keyword-only fallback already proposed.

## How to check what comes back

A checklist built from this module. Run it on every AI reliability review:

1. **Count the retry layers on every call.** Multiply the attempts along the chain. More than one layer retrying the same failure is a finding, not a feature.
2. **Every breaker has an open-state plan.** What does the person see, and what does the system do, while it is open? No plan, no breaker.
3. **Every retry is on something safe to repeat**, or the reply says how it is made safe (Lesson [7.5](../m07-asynchronism/7-5-idempotent-operations.md)). Retried writes without that are duplicates waiting to happen.
4. **Every timeout fits inside the person's wait.** Add up the timeouts and retries on the question path; if the total is longer than people will wait, something must give.
5. **Every failure ends with what the person sees.** "Handled gracefully" is not an answer. "Keyword results only, with a note" is.
6. **Fail closed on access.** If the access check cannot be reached, the safe answer is no answer. A fallback that skips permissions is a leak.
7. **Multi-step changes have a saga** with a pivot and compensations, above all removing a source (Lesson [12.5](12-5-compensating-transaction-and-saga.md)).
8. **The size of the protection matches the size of the risk.** Bulkheads and limits where paths really compete; stamps and geodes only with a written reason (tenants, regions, limits, data location).

**A useful trick:** ask the assistant to play the failure, not the fix: "Walk through the next ten minutes after the model provider starts timing out: every call, every retry, what each person sees, minute by minute." A design with stacked retries or an empty breaker falls apart in that story, where it looked fine as a list.

## Toolkit card

Module 12 adds one piece to the design kit:

- **[Reliability checklist](../../kit/reliability-checklist.md):** one row per call or part on the question and document paths (timeout, retry policy and budget, safe to repeat, breaker and fallback, bulkhead, throttling and quotas, health check depth, compensation, blast radius), plus a failure-mode walk-through table. Fill it with the call map and monitoring plan beside it; paste it into an assistant's instructions as the format for its answer; then check the result with the list above.

The module also adds [part 3 of the pattern catalog](../../kit/pattern-catalog.md): the eleven reliability patterns, each with its problem, when to use it and when not to. Keep the filled checklist with the design document; in the capstone (Module 13) it becomes the evidence for the design's reliability section.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Cloud design patterns" catalog, the source of the patterns in this module, and the Well-Architected Framework's reliability guidance on failure-mode analysis.
- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to state its assumptions).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Reliability patterns are easy to recommend, and easy to stack. Ask an assistant how to make your pipeline more reliable, and you'll often get the whole module, everywhere. Retries on every call. A breaker in front of every service. Copies in three regions. Each one sounds sensible. Together, they can make things worse.

[ pause ]

So be specific about what you give it. The design document and its requirements. The call map, because that's where retry layers and missing timeouts hide. The monitoring plan. Anything that has actually gone wrong. And the reliability checklist as the format. One row per call, and a walk-through. If this fails, the person sees that, and we recover like this.

And one rule. No pattern without the failure it handles.

[ pause ]

Here's a reply to that kind of prompt.

The access check row is good. A short timeout. No retry when the answer is denied. And if the check is down, refuse to answer and say so. That's failing closed. The vector index row is good too. If it fails, answer from keyword search only, and tell the person results may be less complete.

Now the flaws.

First. Add retries to the model provider call, and keep the client's retries and the chat app's retries, for extra resilience. Do the sum. Three tries, times four, times four. Up to forty-eight calls for one question, while the provider is already struggling. That's a retry storm. Extra resilience is the warning phrase. Retry in one layer only.

Second. Add a circuit breaker around the provider. Fine. But when it opens, what does the person see? The reply doesn't say. So the answer is an error, just faster. A breaker needs a plan for the open state. Relevant documents with a note. A second model. Or the answer sent later.

Third. Deploy as stamps in three regions. For nine hundred people, in one office region, run by a team of four. That roughly triples the cost, for users who are all in one place. A standby index and the keyword fallback would do far more, for far less.

[ pause ]

So when a review comes back, check it. Count the retry layers on every call. Does every breaker have a plan for when it's open? Is every retry safe to repeat? Do the timeouts fit inside the time a person will wait? Does every failure end with what the person sees? Does access fail closed? Do multi-step changes, like removing a source, have a saga? And does the size of the protection match the size of the risk?

Here's a trick. Ask the assistant to play the failure, not the fix. Walk through the ten minutes after the model provider starts timing out. Every call, every retry, what each person sees. Stacked retries and empty breakers fall apart in that story.

This module adds the reliability checklist to your kit, and part three of the pattern catalog.

Next, Lab sixteen, pattern match. Short stories from a pipeline, and you pick the pattern that fits, including when the answer is none. After that, module thirteen, the capstone, where you put the whole design together.

</details>
