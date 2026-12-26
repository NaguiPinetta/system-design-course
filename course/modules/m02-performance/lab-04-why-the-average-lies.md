# Lab 4 · Why the average lies

**Kind:** simulator. **Time:** about 30 minutes. **No code, no installation.**

## Goal
See with your own eyes how a few slow requests drag the average away from what most people experience, how
p50, p95 and p99 respond differently, and how slowness multiplies when one request touches many parts.

## Open the lab
Open the interactive lab page: **Lab 4 · Why the average lies** (single offline page,
`labs/lab-04-why-the-average-lies/index.html` in the course repository; a hosted link will be added here).

The page simulates 10,000 example requests: most are fast, a share of them are slow. It draws a histogram and
shows the average, p50, p95 and p99. A second panel shows what happens when one request touches several parts.

## Steps
1. **Start with no slow requests.** Set "share of slow requests" to 0%. Note the average, p50 and p95: they sit
   close together.
2. **Add a tail.** Raise the share of slow requests to 2%, then 4%, then 6%, then 10%. After each step, note which numbers
   move and which stay put.
3. **Make the tail longer.** Keep 5% slow and raise the slow time from 5 seconds to 20. Watch the average and the
   p50.
4. **Many parts.** In the second panel, set each part's slow share to 1% and raise the number of parts from 1
   to 5, 10 and 20. Note the share of requests that hit at least one slow part.
5. **Write a requirement.** Pick the settings that you think look like our pipeline and write a p50 and p95
   requirement that the simulated system would just meet.

## What you should see
With no slow requests the average and p50 nearly match. As the slow share grows, the average climbs steadily
while the p50 barely moves. p95 jumps between 4% and 6% slow, once more than 5% of requests are slow, because the 95th position
in the line is now a slow request; p99 jumps once more than 1% are slow. Making slow requests slower moves the
average and p99, but not the p50. In the second panel, 1% per part becomes about 5% at 5 parts, about 10% at 10
and about 18% at 20.

## Check yourself
1. At 5% slow requests with a 20-second slow time, which number best describes the typical experience? **The p50:
   the average is pulled up by the tail and matches nobody's experience.**
2. Why does p95 jump suddenly instead of rising smoothly? **Because once more than 5% of requests are slow, the
   request at the 95th position is a slow one.**
3. A team adds a sixth part to a five-part request path, each slow 1% of the time. What changes? **The share of
   requests hitting a slow part rises from about 4.9% to about 5.9%. Each extra part adds to the tail.**
