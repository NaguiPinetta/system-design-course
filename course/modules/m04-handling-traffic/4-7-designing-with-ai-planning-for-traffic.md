# 4.7 · Designing with AI: planning for traffic

**Capsule.** Short and practical: how to get a traffic plan from an AI assistant that rests on your numbers, names the real bottlenecks, and says what happens when something fails. The examples use Claude; the advice applies to any assistant.

## What you give the assistant

Ask an assistant "how do we make our knowledge pipeline handle more traffic?" and you will get a familiar list: add a load balancer, use a CDN, autoscale, split into microservices, add a cache. Every item is a real technique. Put together without your numbers, the list is a guess dressed as a plan: it may add machinery you do not need and miss the one limit that actually stops you.

To get a plan you can use, give it what this module's questions need:

- **The peak, from your estimation sheet**: busy-hour questions per second, answer time, answers in progress, and the worst burst you can name.
- **The parts and what they share**: the question service, the document workers, the index, the metadata store, the model and embedding providers. Your call map is a good source.
- **The known limits**: the provider's limits per minute and in progress, and anything you know about the index's size.
- **What is stateless and what is not**, as far as you know, and where people are located.
- **The format you want back**: the traffic checklist's sections, every number traced to an input or labelled as an assumption, and for each part a line on what happens when one copy dies.
- **What it must not do**: recommend a technique without saying which problem in your numbers it solves.

## A worked conversation

A shortened example. The prompt:

> Plan how our knowledge pipeline handles its busy hour. Use the traffic checklist sections (attached).
> Inputs (examples): busy hour 6 questions a second; answers take about 5 seconds; the model provider
> allows 20 answers in progress; one copy of the question service handles 10 in progress; the index is
> about 5 GB; everyone is in one region. Unknown: whether the question service keeps conversation state.
> For each recommendation, name the problem in these numbers it solves. Label every assumption.

An excerpt of the kind of reply to expect, with notes:

> **Peak:** 6 × 5 s = 30 answers in progress at the busy hour.
> **Copies:** 30 ÷ 10 = 3 copies of the question service. *(Flaw 1)*
> **Front door:** a layer 7 load balancer with least connections, because answer times vary and answers
> may be streamed. Health checks every few seconds.
> **Edge:** add a CDN to cache answers and reduce load on the model. *(Flaw 2)*
> **Statelessness:** assumption: conversation history is kept in a shared store, so no sticky sessions.
> **Model limit:** the plan needs 30 answers in progress; the provider allows 20. Request a higher limit
> or reduce answer time. **Index:** 5 GB fits on one machine; add a read replica if searches queue.

What to notice:

- **Flaw 1: no headroom and no failure.** Three copies at exactly 10 each means every copy runs at 100% at the busy hour, and losing one leaves 20 slots for 30 answers. Lesson 2.2 says busy systems get slow long before they are full, and Lesson 4.2 says plan for one copy dying. At 70% or less, even with one copy gone, the answer is 6 copies.
- **Flaw 2: a CDN does not cache answers.** Answers are generated per question and filtered by who is asking (Lesson 4.1). Caching them at a shared edge is useless at best and a leak at worst. With everyone in one region, a CDN may not be worth it at all. This is the classic pattern-from-a-list mistake.
- **The best line is the model limit.** It found the real ceiling: 30 needed, 20 allowed. No number of copies fixes that (Lesson 4.5). A good plan leads with it.
- **The assumption is labelled.** "Conversation history is in a shared store" is marked as an assumption, which tells you exactly what to confirm with the team.

## How to check what comes back

A checklist built from this module. Run it on every AI-made traffic plan:

1. **Numbers:** does the peak come from your estimation sheet, at the busy hour, not the daily average? Recompute answers in progress yourself (rate × time).
2. **Headroom:** is any part planned at more than about 70% busy at the busy hour?
3. **One copy dies:** for each part, does the plan say what happens, and do the survivors stay under the line?
4. **Health checks:** does it say what they test and how long a dead copy keeps getting traffic?
5. **Spreading:** does the balancing rule match the traffic (least connections for uneven questions)? Does it rely on sticky sessions, and if so, what is lost when a copy dies?
6. **Edge:** does it cache anything personal at a CDN? That is a hard no.
7. **Shared limits:** does it name the model provider's limits and the index as the parts that do not scale by adding copies, with a plan for each?
8. **Every technique earns its place:** for each recommendation, can you point to the number that needs it? Remove any that you cannot.

**A useful trick:** ask the assistant to play the busiest hour forward, minute by minute, with one copy of the question service failing at the peak. Plans that look fine on paper often show their gaps when someone has to say what each part is doing at that minute.

## Toolkit card

Module 4 adds one piece to the design kit:

- **[Traffic checklist](../../kit/traffic-checklist.md):** questions per layer, from the busy-hour numbers on the estimation sheet to the edge, the front door, the balancing rule, what is stateless, health checks and what happens when one copy dies, and the limits of outside and shared services. Paste it into an assistant's instructions and ask it to answer each question with your numbers, instead of producing a list of techniques; then check the result with the list above.

<details>

<summary>Sources and further reading</summary>

- Anthropic, Claude documentation: prompting best practices (give context and data, ask for structured output, ask the model to state its assumptions).
- roadmap.sh, System Design roadmap, and Donne Martin, *The System Design Primer*, for the techniques the checklist refers to (credited on each lesson).

All text in this capsule is original. The example conversation is illustrative, written for this course; its numbers are examples.

</details>

<details>

<summary>Video script</summary>

Ask an AI assistant how to make your knowledge pipeline handle more traffic, and you'll get a familiar list. Add a load balancer. Use a CDN. Autoscale. Split into microservices. Add a cache.

Every item on that list is a real technique. But put together without your numbers, the list is a guess dressed up as a plan. It might add machinery you don't need. And it might miss the one limit that actually stops you.

So in this capsule, we get a traffic plan that rests on our numbers.

[ pause ]

Start with what you give it. The busy-hour numbers from your estimation sheet. Questions per second, answer time, answers in progress, and the worst burst you can think of. The parts of the pipeline, and what they share. The limits you know, especially the model provider's. What is stateless, as far as you know. And where people are.

Then ask for the traffic checklist's sections back, with every number traced to an input or labelled as an assumption. And one rule: no technique without saying which problem in our numbers it solves.

[ pause ]

Here's a reply to that kind of prompt. Six questions a second at the busy hour, five seconds per answer. So thirty answers in progress. Good, that's Little's law.

Then: one copy handles ten, so three copies. Stop there. That's every copy at a hundred percent at the busiest moment. And if one dies, twenty slots are left for thirty answers. Remember: busy systems get slow long before they're full, and you plan for one copy dying. At seventy percent, with one copy gone, you need six.

Next: add a CDN to cache answers. That's the classic mistake. Answers are written for one question and filtered by who is asking. Caching them at a shared edge is useless at best, and a leak at worst. And with everyone in one region, a CDN may not be worth it at all.

But then the best line in the reply. The plan needs thirty answers in progress, and the provider allows twenty. That's the real ceiling. No number of copies fixes it. A good plan should lead with that.

And notice one more thing. It says it assumes conversation history lives in a shared store. That's labelled as an assumption. Which tells you exactly what to go and check with the team.

[ pause ]

When a plan comes back, run a quick checklist.

Does the peak come from the estimation sheet, at the busy hour? Recompute the answers in progress yourself.

Is anything planned above about seventy percent busy?

For each part, what happens when one copy dies? Do the survivors stay under the line?

What do the health checks test, and how long does a dead copy keep getting traffic?

Does the balancing rule fit uneven questions? Does it lean on sticky sessions?

Is anything personal cached at the edge? That's a hard no.

Does it name the model limits and the index as the parts that don't scale by adding copies?

And finally, can you point to a number that needs each technique? If not, cross it out.

Here's a trick. Ask the assistant to play the busiest hour forward, minute by minute, with one copy failing at the peak. Plans that look fine on paper often show their gaps when someone has to say what each part is doing at that minute.

This module adds one piece to the design kit: the traffic checklist. Questions for every layer, from the busy-hour numbers to the edge, the front door, the balancing rule, health checks, and the limits of the services we share. Paste it into an assistant's instructions, and ask it to answer each question with your numbers.

Now go and see it move. In lab seven, you'll run a load balancer yourself, stop a copy, and watch what health checks and sticky sessions really do.

</details>
