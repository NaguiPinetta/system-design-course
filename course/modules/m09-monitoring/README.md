# Module 9 · Monitoring

How to know that a knowledge pipeline is working, fast, safe, useful and affordable, and how to hear about it in
time when it is not: what to measure at each part, how to record it, how to show it, and when to interrupt a
person. Module question: what to measure for retrieval quality and cost.

| | Page | Time |
|---|---|---|
| 9.1 | [Health and availability monitoring](9-1-health-and-availability-monitoring.md) | 30 min |
| 9.2 | [Performance monitoring](9-2-performance-monitoring.md) | 30 min |
| 9.3 | [Security monitoring](9-3-security-monitoring.md) | 30 min |
| 9.4 | [Usage monitoring, including cost](9-4-usage-monitoring.md) | 30 min |
| 9.5 | [Instrumentation, visualization and alerts](9-5-instrumentation-visualization-and-alerts.md) | 30 min |
| 9.6 | [Designing with AI: writing a monitoring plan](9-6-designing-with-ai-writing-a-monitoring-plan.md) | 15 min |
| Lab 14 | [Build a dashboard and alerts](lab-14-dashboard-and-alerts.md) | 30 min |

**By the end of this module** you can tell health endpoints from synthetic checks and write SLIs, SLOs and an
error budget in plain words; name the four golden signals and apply them to both paths of the pipeline; list the
security signals worth watching, including misuse of the answer service; measure answer quality (test-set hit
rate, "no answer" rate, citation presence, thumbs up or down), freshness lag and cost per question; follow one
question across every part with a correlation ID; and design a small set of alerts that page a person only when
action is needed.

**Adds to the design kit:** the [monitoring plan](../../kit/monitoring-plan.md).

**Design review (optional, about an hour):** fill the monitoring plan for our pipeline together, one section at a
time, from health to cost. For every row, agree where it is measured and what its threshold is based on (a
requirement, an SLO or a measured baseline). Then replay the three incidents from Lab 14 against the plan and
count the pages. Put the agreed SLOs into the decision log and every unknown baseline into section 10 (open
questions).
