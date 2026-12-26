# Lab 15 · Retry storm and circuit breaker

**Kind:** simulator. **Time:** about 40 minutes. **No code, no installation.** Best done after Lessons 12.1 to 12.4.

## Goal
Watch questions flow to a shared model provider through a short blip and a long fault. See how naive retries
multiply the load and delay recovery, what backoff with jitter does and does not fix, how a retry budget, a
circuit breaker with a fallback, and a bulkhead each change the outcome, and what each one costs.

## Open the lab
Open the interactive lab page: **Lab 15 · Retry storm and circuit breaker** (single offline page,
`labs/lab-15-retry-storm-and-circuit-breaker/index.html` in the course repository; a hosted link will be added here).

The page simulates five minutes. About 12 questions a second each need one call to the model provider; a bulk
re-index job sends about 10 calls a second to the same provider. At 0:30 the provider refuses every call for 4
seconds (a blip). From 1:00 to 2:00 a fault cuts it from 40 to 8 calls a second; after that it heals, more
slowly while it is swamped. You choose the retries, the wait before a retry, the time-out, a retry budget, a
circuit breaker and a bulkhead. Four charts show the load on the provider (first tries, retries and re-index,
against its strength), the success rate, the people waiting and the breaker's state; point at a chart to read
one moment. The summary counts what happened to every question. All numbers are examples. The random draws come
from a fixed seed, so the same settings always give the same run, and changing a setting starts again from zero.
"How the model works" at the bottom lists every assumption.

## Steps
1. **Baseline.** Press **Start: no retries**. Write down answered, timed out, errors, "asked during the blip and
   still answered", peak load, recovery and "provider back to full strength". Use **Copy settings and results**
   to keep each run.
2. **Naive retries.** Press **1 · Naive retries** (3 retries, no wait). Compare every number with step 1. Look at
   the orange band on the load chart between 1:00 and 2:30.
3. **Backoff with jitter.** Press **2 · Backoff with jitter**. Which numbers improved, and which did not?
4. **Retry budget.** Still on scenario 2, tick **Retry budget**. Compare retries sent, peak load, recovery and the
   blip line.
5. **Breaker and fallback.** Press **3 · Breaker and fallback**. Watch the breaker strip and the fallback line on
   the success chart. Read the log.
6. **Bulkhead.** Press **Start: no retries**, then tick **Bulkhead**. Compare with step 1, including
   "re-index calls done".
7. **Two settings to break things.** From scenario 1, move retries to 5. Then press scenario 2 and move the
   time-out to 2 s. What happens to recovery and to wasted calls?

## What you should see
- **Baseline:** about 2,699 written answers, 394 timed out, 419 errors; none of the 42 questions asked during the
  blip are answered; peak load ×1.5 (the re-index catching up after the fault); recovery 29 s after the fault is
  fixed, provider back to full strength after 33 s.
- **Naive retries:** retries pile on top of the first tries during the fault: 3,023 retries, peak load ×3.3. The
  swamped provider heals more slowly: recovery 43 s, full strength after 57 s, 704 wasted calls. The blip is not
  ridden out (1 of 42 answered), because instant retries hit the same refusal. Fewer answers overall (2,584).
- **Backoff with jitter:** the blip is now ridden out (39 of 42 answered) and the sharpest spikes are lower. But
  each question still makes up to four calls during the long fault: 3,349 retries, peak ×3.1, recovery 46 s,
  full strength after 66 s. Backoff spreads retries out; it does not remove them, and here the spread-out
  retries keep arriving while the provider tries to heal.
- **Retry budget:** retries fall to 113, peak load to ×1.6, recovery to 29 s (full strength after 35 s), close to
  the baseline. The cost: the budget also blocks the retries that would have saved the blip (1 of 42).
- **Breaker and fallback:** the breaker opens at 1:15, tests the provider a few times (half-open, trial fails,
  open again) and closes at about 2:14. 778 people get search results without a written answer at once instead
  of waiting; only 2 time out and 5 see an error. Retries fall to 169 and peak load to ×1.7; the provider is back
  to full strength 18 s after the fix, recovery 26 s, and the blip is still ridden out (39 of 42). Written
  answers: 2,727, the most of the four scenarios.
- **Bulkhead:** with the re-index held to its own pool of 16 calls, written answers rise to 2,885, errors fall to
  221, peak load to ×1.1 and recovery to 17 s. The cost: the re-index does 2,335 calls instead of 2,984 in the
  five minutes, so it finishes later.
- **Breaking things:** 5 instant retries push peak load to ×4.2 and recovery to 54 s. A 2-second time-out is
  worse still: calls take 1.5 s even when healthy, so most time out while queued, 4,894 calls are wasted, only
  733 questions get a written answer and the run never recovers within five minutes.

## Check yourself
1. Why did naive retries delay recovery, not just add load? **The provider heals more slowly while it receives
   far more calls than it can handle, and the retries kept it swamped during and after the fault.**
2. Backoff with jitter saved the blip but not the long fault. Why? **A wait of a few seconds outlasts a 4-second
   blip, but in a minute-long fault every question still makes all its retries, only later.**
3. What did the retry budget fix, and what did it cost? **It capped retries at a small share of calls, so the load
   stayed near normal and recovery was fast; it also refused the retries that would have rescued the blip.**
4. What did people see while the breaker was open, and why is that better than a time-out? **Search results
   without a written answer, at once; a person gets something useful in a fraction of a second instead of
   waiting up to 30 seconds for an error.**
5. Why did the bulkhead help questions even with no retries at all? **It stopped the re-index from filling the
   provider's line during the fault and from flooding it while catching up, so questions kept their share.**
