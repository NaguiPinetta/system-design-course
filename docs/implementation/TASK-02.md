# TASK-02 — Modules 1 and 2 (rest of wave 1)

**Date:** 2026-12-08. **Mode:** Claude implements directly (Module 2 written by a forked Claude session with
the same context; the main session integrates and reviews).
**Source:** owner on 2026-12-08: "format is good, go on with modules 1 and 2." Format = Module 0 (TASK-01).

## Scope
Same lesson template, voice and rules as Module 0 (`docs/style-guide.md`), same working defaults
(`docs/curriculum.md`): generic pipeline, example numbers labelled, no real-pipeline facts invented.

**Module 1 · How computers talk** (`course/modules/m01-how-computers-talk/`)
- Overview; lessons 1.1 Clients, servers and latency numbers · 1.2 What an API is · 1.3 HTTP ·
  1.4 TCP and UDP · 1.5 REST, RPC, gRPC and GraphQL · 1.6 DNS; capsule 1.7 Designing with AI: mapping who
  calls whom; Lab 2 page.
- Kit: `course/kit/call-map.md` (a map of which parts call which, and how).
- Lab 2 "Follow one request: DNS, TCP, HTTP, response": interactive step-through simulator,
  `labs/lab-02-follow-one-request/index.html`.

**Module 2 · Performance** (`course/modules/m02-performance/`)
- Overview; lessons 2.1 Performance vs scalability · 2.2 Latency vs throughput · 2.3 Back-of-the-envelope
  estimates · 2.4 Percentiles; capsule 2.5 Designing with AI: estimates you can check; Lab 3 and Lab 4 pages.
- Kit: `course/kit/estimation-sheet.md`.
- Lab 3 "How big is our pipeline?": calculator. Lab 4 "Why the average lies": percentile simulator.

**Both:** diagrams with the course-diagrams skill (default style), PNGs looked at; labs offline single files
with no `prompt`/`confirm`/`alert`, pointer events, explicit background; `SUMMARY.md` and the review preview
artifact updated; link check.

**Video scripts (added by the owner mid-task, 2026-12-08):** every lesson and capsule in Modules 0, 1 and 2
ends with a `<details><summary>Video script</summary>` block: spoken-style narration, lessons ~700–1,000 words
(5–8 minutes), capsules ~450–650 words, ending with a hand-off to the next page; abbreviations spoken as
words. Plan: one video per lesson and per capsule, plus one per case study (98 in all); labs have none.
Module 0 scripts are backfilled in this TASK.

## Out of scope
Videos, GitBook publishing, Module 3 onwards.

## Acceptance
As TASK-01: pages follow the template, diagrams pass checks and were looked at, labs run in the browser with
no page errors, 0 broken links, REPORT-02 with evidence and gaps.
