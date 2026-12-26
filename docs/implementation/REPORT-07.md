# REPORT-07 · Module 11 (Design and implementation patterns) and Module 12 (Reliability patterns)

Implements TASK-07. Four parallel agents (H1, H2, I1, I2), integrated and reviewed in the main session.

## Delivered

- **Module 11** (`course/modules/m11-design-and-implementation-patterns/`): README, lessons 11.1–11.7, capsule 11.8
  (choosing between patterns). Pattern catalog part 2 (11 patterns). Diagrams m11-strangler-fig,
  m11-sidecar-ambassador, m11-gateway, m11-config-store, m11-leader-election. No Module 11 lab (Lab 16 covers it).
- **Module 12** (`course/modules/m12-reliability-patterns/`): README, lessons 12.1–12.7, capsule 12.8
  (a reliability review), Lab 15 and Lab 16 pages. Kit: `course/kit/reliability-checklist.md`. Pattern catalog
  part 3 (11 patterns), written to a scratch file by I2 and merged in the main session. Diagrams m12-retry,
  m12-circuit-breaker, m12-bulkhead, m12-saga, m12-deployment-stamps.
- Labs: `labs/lab-15-retry-storm-and-circuit-breaker/index.html` (seeded simulation: retries, backoff, timeout,
  breaker, bulkhead, retry budget; three guided scenarios) and `labs/lab-16-pattern-match/index.html`
  (17 scenarios across Modules 10–12, including two "keep it simple").
- The pattern catalog is now complete: 45 patterns over three parts.

## Sizes

- Lesson pages 1,506–1,799 words; lesson scripts 746–788 words; capsule scripts 521 and 573.

## Verification

- All ten diagrams rendered and inspected as PNG in the main session; retry diagram arithmetic checked
  (0 + 1.3 + 2.8 + 5.5 = 9.6 s; each drawn wait inside its range).
- Lab 15 numbers (agent run, cross-checked against a separate Node run of the same model): no retries peak ×1.5,
  recovery 29 s; naive 3 retries ×3.3, 43 s; backoff + jitter ×3.1, 46 s but 39 of 42 blip questions answered;
  breaker ×1.7, 26 s. The lab page states that backoff alone does not speed recovery.
- Lab 15 and Lab 16 scripts parse; no dialogs; both driven in headless Chrome at desktop and 400px.
- Link check over `course/**/*.md`: 0 broken.

## Notes

- Main-session fix in `reliability-checklist.md`: the model call timeout (30 s) was longer than the whole-answer
  timeout (20 s). Aligned with Lesson 1.4 and the example design document: model 20 s inside a 25 s budget,
  retries only while the budget allows.
- Breaker thresholds differ between lesson 12.2's diagram (50% of calls in 20 s) and the kit row (5 failures in
  30 s); both are labelled examples of the two common styles.
- Not tested on a real touch device.
