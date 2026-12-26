# Lab 6 · Count the nines

**Kind:** calculator. **Time:** about 30 minutes. **No code, no installation.**

## Goal
Build a request path from parts in sequence and groups of copies in parallel, and see how the combined
availability and the allowed downtime per year, month and week change as you add parts, add copies or improve
the weakest link.

## Open the lab
Open the interactive lab page: **Lab 6 · Count the nines** (single offline page,
`labs/lab-06-count-the-nines/index.html` in the course repository; a hosted link will be added here).

The page lists the steps of a path, one row per step. Each step has an availability and a number of copies.
One copy means the step stands alone; two or more means independent copies in parallel, of which one is
enough. The page multiplies the steps (sequence) and combines copies with 1 − (1 − A)ⁿ (parallel). Presets
load example paths; all numbers are examples.

## Steps
1. **Load "Our question path (example)".** Note the combined availability and the downtime per year and per
   month. Find the step marked as the weakest link.
2. **Add a fallback.** Set the model service's copies to 2. Note the new combined availability and how much
   yearly downtime disappeared.
3. **Find the next weakest link.** Try a second search index copy, then instead raise the chat service to
   99.99%. Which helps more?
4. **Lengthen the chain.** Load "Ten parts at three nines" and note the result. Then remove parts one by one.
5. **Compare with a target.** Set the target to 99.9% and adjust the path until it meets it. Write down the
   cheapest change you found.

## What you should see
The example question path comes to about 99.25%, about 66 hours of downtime a year, with the model service as
the weakest link. Two model copies lift the path to about 99.75% (about 22 hours a year). A second index copy
gives about 99.85% and a better chat service about 99.84%: close, with the index copy slightly ahead. Ten parts
at 99.9% each give only about 99%, about 87 hours a year. Every step in sequence lowers the whole; copies in
parallel raise a step far above either copy alone.

## Check yourself
1. Why is the combined availability of a chain lower than any of its parts? **Every part must work, so the
   availabilities multiply, and multiplying numbers below 1 gives a smaller number.**
2. Two copies at 99.5% each: what does the step reach, and what must be true for that to hold? **About
   99.9975%; the copies must fail independently, and the switch between them must work.**
3. Your path meets 99.9% on paper. What would you check before promising it? **That the figures are promised
   or measured rather than guessed, that parallel copies do not share a failure, and whether planned
   maintenance counts.**
