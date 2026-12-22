# Key points · 4.7 Designing with AI: planning for traffic

## What this lesson covers
at: how to get a traffic plan from an AI assistant
Getting a **traffic plan** from an AI assistant that rests on your numbers, names the real bottlenecks, and says what happens when something fails.

## A list is not a plan
at: you will get a familiar list
Load balancer, CDN, autoscaling, microservices, cache: all real, but without your numbers it is **a guess dressed as a plan**. It may add machinery you don't need and miss the limit that stops you.

## What to give it
at: The parts and what they share
- The **busy-hour peak** from your estimation sheet.
- The parts and what they share.
- Known provider and index limits.
- What is stateless.
- The checklist format, with what happens when a copy dies.
- No technique without the problem it solves.

## The prompt
at: Plan how our knowledge pipeline handles its busy hour.
Busy hour 6 questions a second, 5-second answers, provider allows 20 in progress, a copy handles 10, a 5 GB index, one region. **"Name the problem in these numbers"** each recommendation solves.

## The reply
at: 6 × 5 s = 30 answers in progress
30 answers in progress, so 3 copies; layer 7 with least connections; a CDN to cache answers; history assumed in a shared store; the **model limit** of 20 versus 30 needed.

## Two flaws
at: Three copies at exactly 10 each means every copy
**No headroom:** 3 copies run at 100%, and losing one leaves 20 slots for 30. At 70% with one gone, it's **6 copies**. **CDN for answers:** useless at best, a leak at worst.

## Two good lines
at: The best line is the model limit.
The **model limit** is the real ceiling: 30 needed, 20 allowed, and no number of copies fixes it. A good plan leads with it. The **labelled assumption** tells you what to confirm.

## The checklist
at: Run it on every AI-made traffic plan
Check: the peak from your sheet, **headroom under 70%**, survivors when one copy dies, health checks, a matching balancing rule, nothing personal at a CDN, shared limits named, and every technique tied to a number.

## Play the busy hour forward
at: ask the assistant to play the busiest hour forward
Ask it to play the busiest hour **minute by minute**, with one question-service copy failing at the peak. Plans fine on paper show their gaps when each part's minute must be described.

## The traffic checklist
at: questions per layer, from the busy-hour numbers
The **traffic checklist**: questions per layer, from busy-hour numbers to edge, front door, balancing rule, statelessness, health checks, one copy dying and shared limits. Ask for answers with your numbers.
