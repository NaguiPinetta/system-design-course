# Lab 7 · Load balancer playground

**Kind:** simulator. **Time:** about 40 minutes. **No code, no installation.**

## Goal
Watch a load balancer spread example questions over a few copies of the question service. Compare round robin,
least connections and sticky sessions on the same stream of questions, then stop a copy and see what health
checks do, with and without them.

## Open the lab
Open the interactive lab page: **Lab 7 · Load balancer playground** (single offline page,
`labs/lab-07-load-balancer-playground/index.html` in the course repository; a hosted link will be added here).

The page simulates questions arriving at a set rate, some of them heavy (much slower to answer). Each copy
works on 2 questions at once and queues the rest. The page shows each copy's queue, its share of the traffic
and its p95 time, plus the answered and failed counts for the last 10 seconds and a log of what happened. All
numbers are examples. The random draws come from a fixed seed, so every algorithm sees the same questions.

## Steps
1. **Run the defaults** (4 copies, 8 questions a second, 10% heavy, round robin, health checks on). Press **Run**
   and wait about 20 seconds. Note the p50, the p95 and each copy's share.
2. **Stop a copy.** Press **Stop this copy** on Copy 2. Watch the **Failed** count and the log. How many seconds
   pass before the log says Copy 2 was removed from the list? What happens to the other copies' queues?
3. **Turn health checks off.** Press **Start again**, choose **Off** under health checks, run 20 seconds and stop
   Copy 2 again. Wait 20 seconds. Then try the same with **Least connections**.
4. **Compare algorithms.** Turn health checks back on and set heavy questions to 20%. Run each of **Round robin**,
   **Least connections** and **Sticky by user** for 30 seconds (each starts again with the same questions). Note
   the p50, the p95 and the shares.
5. **Break a sticky copy.** With **Sticky by user** still running, stop the copy with the largest share. Watch
   **Sessions lost** and the queue on the copy that takes over.
6. **Find the edge.** Back on least connections with health checks on, raise the arrival rate until the p95
   climbs steeply. Then stop one copy at that rate. Write down the highest rate at which losing one copy still
   looks acceptable to you.

## What you should see
With health checks on, a stopped copy keeps receiving questions for 2 to 4 seconds (two failed checks, every 2
seconds), so a handful fail; then failures stop and the remaining copies take its share, with slightly longer
queues. With health checks off, about a quarter of the questions keep failing under round robin. Under least
connections it is far worse: the stopped copy has no open work, looks like the least busy copy and receives most
of the traffic. With 20% heavy questions, round robin gives every copy the same number of questions but builds
queues behind heavy ones; least connections, with the same questions, has a much lower p50 and p95. Sticky by
user splits the work unevenly, with one copy getting around 40% instead of 25%, because a few example users ask
most of the questions; that copy's queue fills and some questions are refused. Stopping it loses every session in
its memory at once, and its users all move to one neighbour, whose queue jumps.

## Check yourself
1. Why do a few questions fail even with health checks on? **The balancer only removes a copy after it fails two
   checks in a row, so questions sent in those few seconds go to a copy that is gone.**
2. Why does least connections without health checks send most traffic to the stopped copy? **A stopped copy
   fails questions instantly, so it never has open work and always looks like the least busy one.**
3. Round robin and least connections both gave every copy roughly the same number of questions. Why was least
   connections faster? **It sends each question to the copy with the least open work, so heavy questions do not
   pile up behind each other on one copy.**
4. What two problems did sticky sessions show? **Uneven load, because heavy users are stuck to one copy, and lost
   sessions when that copy stopped.**
5. What would remove the need for sticky sessions in our pipeline? **Keeping conversation history and sign-in
   state out of the copies' memory, in a shared store or in the request, so any copy can answer any question
   (Lesson 4.5).**
