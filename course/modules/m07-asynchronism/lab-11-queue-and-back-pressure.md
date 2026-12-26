# Lab 11 · Queue and back pressure

**Kind:** simulator. **Time:** about 40 minutes. **No code, no installation.**

## Goal
Watch a job queue between changed documents (the producers) and embedding workers (the consumers). See how long
work waits when producers are faster than consumers, what a burst of 10,000 changes does, and compare four
answers: doing nothing, a bounded queue that refuses, slowing the producers, and adding workers up to a shared
limit.

## Open the lab
Open the interactive lab page: **Lab 11 · Queue and back pressure** (single offline page,
`labs/lab-11-queue-and-back-pressure/index.html` in the course repository; a hosted link will be added here).

The page simulates changed documents arriving at a set rate, a queue, and a group of workers that each embed one
document at a time. All workers together can never go faster than the embedding service limit. The page shows
the queue length over time, the oldest waiting change (how stale search is), the average wait, documents done
per second, documents held at the source or refused, and a log. All numbers are examples. The random draws come
from a fixed seed, so every strategy sees the same documents; changing the strategy or the number of workers
starts again from zero.

## Steps
1. **Run the defaults** (5 changes a second, 4 workers at 2 documents a second each, limit 24 a second, max queue
   1,000, **Do nothing**). Press **Skip 1 min**. Note the queue length and the average wait.
2. **Burst.** Press **10,000 documents change at once**, then **Skip 10 min** a few times until the queue is
   near zero. Note the highest "oldest waiting" you saw and the total time to clear.
3. **Refuse.** Choose **Bounded queue: refuse**, press **Skip 1 min**, the burst button, then **Skip 10 min**.
   Note the refused count and the oldest waiting time.
4. **Slow the producers.** Choose **Slow the producers** and repeat step 3. Note "held at the source" and the
   oldest waiting time. Compare with step 2.
5. **Add workers.** Choose **Add workers** and repeat step 3, then press **Skip 1 min** a few times. Read the
   line under the chart and the log. How many workers were started, and what stopped them from going faster?
6. **Producers faster than consumers.** Choose **Do nothing**, set the arrival rate to 10 a second and press
   **Skip 10 min** twice. Then choose **Add workers** (the rate stays at 10) and do the same.
7. **Find the ceiling.** Still on **Add workers** at 10 a second, lower the embedding service limit until the
   queue no longer drains. Write down the limit at which it tips over, and why.

## What you should see
Before the burst the queue stays near zero and documents wait well under a second. With **Do nothing**, the
burst is kept in full: the four workers finish about 8 documents a second, the queue drains at about 3 a second
(8 done minus 5 arriving), the oldest change gets about 20 minutes old and clearing takes close to an hour. The
**bounded queue** caps the queue at 1,000 and the wait at a couple of minutes, but refuses about 9,000
documents, which someone must send again. **Slowing the producers** also caps the queue at 1,000 and refuses
nothing, but about 9,000 changes wait at the source instead, and the oldest waits just as long as with doing
nothing: the wait has moved, not shrunk. **Adding workers** starts a new worker every 10 seconds while the queue
is long, up to 16, and clears the burst in about 10 minutes; the log reports that the embedding service limit of
24 a second was reached, so workers beyond the twelfth add cost, not speed. At 10 changes a second, doing nothing
grows the queue without end (about 2 more every second); adding workers catches up and holds it. In step 7 the
queue stops draining once the limit falls to about 10 a second, the arrival rate.

## Check yourself
1. With **Do nothing**, why did the queue drain at about 3 a second, not 8? **Changes kept arriving at 5 a
   second while workers finished 8, so the queue only shrank by the difference.**
2. The bounded queue kept the wait short. What did it cost? **About 9,000 refused documents that must be resent
   by the producer, or those changes never reach search.**
3. Slowing the producers lost nothing. Why did the oldest change still wait about as long? **The changes waited
   at the source instead of in the queue; the work still went through the same workers at the same speed.**
4. Why did adding workers stop helping after about 12? **12 workers at 2 a second reach the embedding service
   limit of 24 a second; more workers only get "too many requests".**
5. Which number on the page tells you best how stale search is? **The oldest waiting time, not the queue
   length: it is how long ago the oldest unfinished change happened.**
