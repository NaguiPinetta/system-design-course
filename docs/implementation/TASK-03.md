# TASK-03 — Longer scripts for Modules 0–1, then Modules 3 and 4

**Owner decision (2026-12-08):** "expand, do, put agents, proceed." The Module 0–1 video scripts are expanded to
the TASK-02 target, and production continues with Modules 3 and 4. Three agents run in parallel; the main
session integrates the results.

## A · Expand the Module 0–1 scripts
- Scope: lessons 0.1–0.4 and 1.1–1.6 (target about 700–1,000 words each) and capsules 0.5 and 1.7 (about
  450–650 words each).
- Only the `<details><summary>Video script</summary>` block changes. Page text stays as it is.
- Same voice as before, with Module 2 as the reference for length. Add depth from the page itself (the worked
  example, the Try it, the design note), not new facts. Keep `[ pause ]` markers and the hand-off line.

## B · Module 3 · Availability and consistency (`course/modules/m03-availability-and-consistency/`)
- Lessons:
  - 3.1 Availability vs consistency
  - 3.2 The CAP theorem
  - 3.3 Weak, eventual and strong consistency
  - 3.4 Failover: active-passive and active-active
  - 3.5 Replication: one leader or several
  - 3.6 Availability in numbers
- Capsule 3.7 Designing with AI: recording a decision.
- Kit: `course/kit/decision-log.md`.
- Lab 5 · Cut the network: the CAP choice (simulator). Lab 6 · Count the nines (calculator).
- Wording: the proposal's "master-slave / master-master" becomes "primary-replica / multi-primary" (also
  called leader-follower), mentioning once that older documents use the old terms.
- Module question: how fresh must search results be after a document changes?

## C · Module 4 · Handling traffic (`course/modules/m04-handling-traffic/`)
- Lessons:
  - 4.1 Content delivery networks
  - 4.2 Load balancers
  - 4.3 Load balancer vs reverse proxy
  - 4.4 Balancing algorithms, layer 4 and layer 7
  - 4.5 Horizontal scaling
  - 4.6 The application layer: microservices and service discovery
- Capsule 4.7 Designing with AI: planning for traffic.
- Kit: `course/kit/traffic-checklist.md`.
- Lab 7 · Load balancer playground: algorithms, failures, sticky sessions (simulator).
- Module question: what happens when the whole company asks at once?

## Rules (all parts)
- Follow `AGENTS.md`, `docs/style-guide.md` and `docs/curriculum.md`.
- Module 2 is the reference for page structure, voice and script length.
- Video script on every lesson and capsule. Diagrams use the course-diagrams standard, with the module
  prefix (`m03-*`, `m04-*`). Labs are single offline HTML pages with no prompt, confirm or alert dialogs.
- Generic pipeline only. Sources are credited and never copied. Text is original.
- Agents do not commit and do not touch `SUMMARY.md`, `docs/` or other modules.
- The main session does SUMMARY, the link check, the preview update, REPORT-03 and the commit.

## Done when
- All pages exist, render and link correctly.
- The diagrams pass `render.py` and have been looked at.
- The labs have been driven in the browser.
- The script word counts meet the targets.
- The preview is updated and REPORT-03 is written.
