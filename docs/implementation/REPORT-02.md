# REPORT-02 — Modules 1 and 2, video scripts

**Date:** 2026-12-08. **Mode:** Claude implements. Module 1, the Module 0 scripts and the integration were done
in the main session. Module 2 was written by a forked agent and then reviewed in the main session. All
validation was done by the same model, so none of it is independent.

## Done
1. **Module 1 · How computers talk** (`course/modules/m01-how-computers-talk/`):
   - Overview page.
   - Lessons 1.1 Clients, servers and latency numbers; 1.2 What an API is; 1.3 HTTP; 1.4 TCP and UDP;
     1.5 REST, RPC, gRPC and GraphQL; 1.6 DNS.
   - Capsule 1.7 Designing with AI: mapping who calls whom.
   - The Lab 2 page.
2. **Module 2 · Performance** (`course/modules/m02-performance/`, forked agent):
   - Overview page.
   - Lessons 2.1 Performance vs scalability; 2.2 Latency vs throughput; 2.3 Back-of-the-envelope estimates;
     2.4 Percentiles.
   - Capsule 2.5 Designing with AI: estimates you can check.
   - The Lab 3 and Lab 4 pages.
3. **Design kit:**
   - `course/kit/call-map.md` (Module 1): one row per call, with style, sync or async, path, timeout and
     behaviour on 4xx, 429 and 5xx.
   - `course/kit/estimation-sheet.md` (Module 2).
4. **Diagrams (6):**
   - `m01-http-request-response`, `m01-api-styles`, `m01-dns-lookup`.
   - `m02-latency-throughput`, `m02-estimate-chains`, `m02-latency-distribution`.
   - Sources and generators follow the Module 0 pattern. PNGs are in `course/.gitbook/assets/diagrams/`.
5. **Labs:**
   - `labs/lab-02-follow-one-request/`: a step-through simulator covering DNS, the TCP handshake,
     encryption setup, the request, the index search, the model call and the streamed reply. Settings:
     distance, DNS cache, connection reuse, model time, a dead provider and the timeout. Six presets.
   - `labs/lab-03-how-big-is-our-pipeline/`: an estimation calculator.
   - `labs/lab-04-why-the-average-lies/`: a percentile simulator.
6. **Video scripts:** a folded "Video script" section is now part of every lesson and capsule. Module 0 was
   backfilled (0.1–0.5).
7. **SUMMARY.md:** Modules 1 and 2 added, plus the call map and the estimation sheet.
8. **Preview:** republished as version 2, covering Modules 0–2 and labs 1–4:
   https://claude.ai/artifact/WUiKA3HKmApxt9ykwLhXZk

## Evidence
- `render.py` reports `ok` for all six new diagrams. Every PNG was looked at.
- Module 1 fix: the cylinder's tag overlapped its name in the DNS diagram; the cylinder is now taller.
- Module 2 fix (made in the main session's review): the latency histogram used a square-root height scale
  without saying so, which made the 5% tail look like about a fifth of the requests. The axis label and the
  lesson caption now say so.
- Link check over `course/**/*.md`: 77 relative links, 0 broken.
- Preview: every in-page anchor resolves, the four lab links work, and 9 images are embedded.
- Lab 2, driven in the built-in browser: all six presets give the expected totals. Default 3.1 s;
  far away 3.2 s; far with no reuse 3.8 s; slow model 15 s; dead model with a 60 s timeout 60 s;
  dead model with a 5 s timeout 5.1 s. The step-by-step mode works. JS parse check passes.
- Lab 3 and Lab 4 (the fork's report):
  - The Lab 3 "whole company" preset matches lesson 2.3: 400,000 chunks, 1.6 GB of vectors and 16 million
    tokens a day.
  - In Lab 4, p95 moves from 2.0 s to 4.1 s as the share of slow requests goes from 4% to 6%.
  - Both labs work at 400px wide.
  - Lab 4 was reloaded in the main session after the fork's last edit: no console errors.

## Deviations and open points
- **Script length is uneven.**
  - Module 0 and Module 1 scripts are about 410–480 words each (about 3–3½ minutes).
  - Module 2 scripts are about 730–785 words for lessons and 635 for the capsule, which meets TASK-02's target
    of 700–1,000 words.
  - Owner to decide: expand the Module 0–1 scripts to the target, or make about 450 words the standard for
    shorter videos.
- The Lab 2 timings are illustrative and labelled as examples on the page.
- Lab 3's copy-to-clipboard was not tested on `file://`; a select-the-text fallback exists.
- Lab pages still say "a hosted link will be added here". The labs are not hosted anywhere except the
  private preview.

## Next
- Owner review of Modules 1–2 in the preview, and the decision on script length.
- Then Module 3 (TASK-03).
