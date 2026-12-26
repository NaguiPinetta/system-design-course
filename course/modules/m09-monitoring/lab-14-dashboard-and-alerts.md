# Lab 14 · Build a dashboard and alerts

**Kind:** diagram exercise. **Time:** about 30 minutes. **No code, no installation.**

## Goal
Build a monitoring dashboard for a knowledge pipeline from a palette of candidate signals, decide which signals
alert, at what threshold and whether they page a person, then play three incidents against your plan. See what
you caught, how quickly someone would be acting, what being late cost, and how much noise your alerts make in a
normal week. Then compare with a worked answer.

## Open the lab
Open the interactive lab page: **Lab 14 · Build a dashboard and alerts** (single offline page,
`labs/lab-14-dashboard-and-alerts/index.html` in the course repository; a hosted link will be added here).

The page has 19 candidate signals. Some are the signals of this module; some are vanity numbers that always look
good; some are causes rather than symptoms. The dashboard has six sections: health, performance, quality,
freshness, cost and security. All numbers, thresholds and incidents are examples, not facts about any real
pipeline.

## Steps
1. **Read the palette first.** For each signal, ask: would a person feel it if this went wrong? Is it a
   symptom, a cause, or a number that only ever goes up?
2. **Build the dashboard.** Drag a signal onto a section, or tap it and then tap a section. Aim for every
   section to have at least one tile. Remove a tile with ✕.
3. **Decide the alerts.** For each tile, choose **No alert** (dashboard only), **Ticket** (someone looks in
   working hours) or **Page** (a person is interrupted now), and pick a threshold. Keep pages for symptoms that
   need action now (Lesson 9.5).
4. **Play the incidents.** Press **Play all three**: the model provider gets slow at the busy hour; ingestion
   gets stuck on a Thursday afternoon; a tool calls the pipeline in a loop at 1 a.m. For each, read which alert
   fired first, when someone was acting, what it cost, and which useful alerts you did not set.
5. **Read the noise report.** It counts how often your alerts would fire in a normal week with no incident, and
   flags pages on causes, vanity tiles and empty sections. Adjust and play again until all three incidents are
   caught with little or no noise.
6. **Compare.** Press **Show worked answer**, then **Load worked answer onto the dashboard** and play the
   incidents again to compare its results with yours.
7. **Copy your plan.** Press **Copy plan as text** and paste it into your notes. Turn it into rows of the
   [monitoring plan](../../kit/monitoring-plan.md) for our pipeline, marking each threshold as a proposal.

## What you should see
Most first attempts catch the slow provider (several signals show it) and miss at least one of the others. The
stuck ingestion is invisible on the question path: only freshness signals (the canary document lag, the age of
the oldest job, the queue) and, days later, the "no answer" rate move. The looping tool shows first in questions
per account per hour and cost today; a monthly budget alert alone notices it hours later, after real money is
spent. Pages on processor use or queue length add noise without catching anything sooner, and in the provider
incident processor use actually goes *down*, because the workers are waiting. The worked answer catches all
three incidents (someone acting after about 8 minutes, 3 hours and 1 hour) with no alerts in a normal week and
five pages in total. A plan with no quality signal still passes these three incidents; the test-set hit rate is
there for the incident that is not in the lab: a quiet change that makes search worse.

## Check yourself
1. Why did processor use not help in the provider incident? **The question service was waiting for the
   provider, not working, so its processor use fell. It is a cause signal for diagnosis, not a symptom.**
2. Which signals saw the stuck ingestion, and why did none of the question-path signals? **The canary document
   lag, the age of the oldest job and the queue length (and much later the "no answer" rate). The question path
   was healthy; it was just answering from stale content.**
3. Why page on questions per account per hour rather than wait for the monthly budget alert? **The loop costs
   money every hour; a page stops it within about an hour, while a monthly threshold fires many hours later.**
4. What makes an alert noisy, using an example from the lab? **A threshold that normal work crosses, such as
   p95 above 4 seconds for 1 minute or queue length above 1,000 during a planned import.**
5. Why keep the test-set hit rate when none of the three incidents needed it? **It is the only signal that shows
   search getting worse while everything stays up and fast.**
