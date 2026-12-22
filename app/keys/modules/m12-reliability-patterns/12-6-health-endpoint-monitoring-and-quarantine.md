# Key points · 12.6 Health endpoint monitoring and quarantine

## What this lesson covers
at: health endpoint monitoring as a pattern (shallow and deep checks
**Health endpoint monitoring** (shallow and deep checks, who calls which, protecting the endpoint) and **quarantine** (new content or a new model checked in isolation before it reaches the live index).

## Glance, inspection and a holding table
at: A restaurant kitchen has two kinds of check.
A daily glance at each fridge, a weekly inspection that tastes the sauces, and a **separate table** where new deliveries wait for checks. Two health checks of different depths, plus **quarantine**.

## Running is not useful
at: a part can be running and still useless
A part can run and still be useless: the question service says "I am alive" but cannot reach the index. You need a regular **outside view** of whether each part can do its job.

## Shallow and deep checks
at: each part exposes a **health endpoint**
A monitor calls each **health endpoint** on a schedule and times it. A **shallow check** asks "am I running?" and runs every few seconds. A **deep check** tries each dependency for real, so it runs less often.

## Who calls which
at: the load balancer uses the shallow or "ready" check
The **load balancer** uses the shallow check. A deep check there would remove **every copy at once** during one index outage. The **monitoring system** calls the deep check to name the failing dependency.

## Protect the endpoint
at: a health endpoint is a door, so treat it like one
A health endpoint is a **door**. Show internal details only to the monitor. **Cache** a deep result for about ten seconds. **Never let a check change anything.** Use it on almost every part.

## How deep, not whether
at: the question is how deep, not whether
Deep checks run too often become **load** themselves, and passing one doesn't prove answers are good. On a diagram: a monitor with dashed arrows to `/health` on several parts.

## Harm on arrival
at: content from outside, or a big change such as a new embedding model
Outside content can be corrupt, huge, carry malware, or hold text meant to **trick an AI assistant**. A new model might quietly make search worse. Once in the live index, **people see it**.

## A holding area with checks
at: new things go first to a **quarantine area**
New things go to a **quarantine area** cut off from live. Checks run: type, size, malware, duplicates, suspicious instructions, owner. Status: **quarantined, approved or rejected**. Only approved items move on.

## When not to, and the costs
at: content that a trusted internal step has already checked
Skip it for content a trusted step already checked. Costs: **freshness**, upkeep, false alarms, a review queue to own. A quarantine **nobody reviews** is where documents silently disappear.

## Spot quarantine
at: a holding store between fetching and processing
Look for a holding store between fetching and processing, a "check" step, and **two ways out**: "approved → live" and "rejected → review".

## Why it matters
at: Running" is not "working".
- **"Running" is not "working"**: only deep checks catch it.
- **The wrong depth in the wrong place** causes outages.
- **The live index is what people trust**; quarantine keeps damage outside.

## Health checks in our pipeline
at: Search on a known document returns it within 200 ms
Shallow checks every **5 s**, deep every **60 s**; the index must return a known document within 200 ms. Deep results are visible only to the monitor, which calls from **two locations**.

## Quarantine for content
at: Fetched files from outside sources land in a quarantine bucket
Outside files land in a **quarantine bucket**: type, 100 MB limit, malware, extractable text, **hidden instructions** like "ignore previous instructions". Rejects stay 30 days for the owner. Trusted internal sources skip the hold.

## Quarantine for a new model
at: The new model builds a second vector index from the stored files
The new model builds a **second index** no question reaches. It must score at least as well on the test set, say **85%** hit rate. Then searches switch, keeping the old index a week.
