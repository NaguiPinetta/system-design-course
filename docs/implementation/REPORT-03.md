# REPORT-03 — Longer scripts for Modules 0–1, Modules 3 and 4

**Date:** 2026-12-08. **Mode:** three background agents wrote the content in parallel (A: scripts,
B: Module 3, C: Module 4). The main session reviewed their work and did the integration. All checking was done
by the same model, so none of it is independent.

## Done
1. **A · Scripts.** The 12 Module 0–1 scripts are expanded:
   - Lessons are 876–952 words (about 6–7 minutes); capsules 0.5 and 1.7 are 602 and 620 words.
   - Only the script blocks changed; a diff against backups confirms this.
   - Two hand-offs I wrote in TASK-02 were wrong and are now fixed: 1.4 now points to 1.5, and 1.7 now names
     Lab 2.
2. **B · Module 3 · Availability and consistency** (`course/modules/m03-availability-and-consistency/`):
   - Overview, lessons 3.1–3.6 and capsule 3.7 "Recording a decision".
   - Lab pages 5 and 6.
   - Kit: `course/kit/decision-log.md`.
   - Labs: `labs/lab-05-cut-the-network/` (CP/AP simulator) and `labs/lab-06-count-the-nines/` (calculator).
   - Diagrams: `m03-cap-partition`, `m03-failover`, `m03-availability-math`.
   - Replication uses the terms primary-replica and multi-primary. The old terms appear once, as a note.
3. **C · Module 4 · Handling traffic** (`course/modules/m04-handling-traffic/`):
   - Overview, lessons 4.1–4.6, capsule 4.7 "Planning for traffic" and the Lab 7 page.
   - Kit: `course/kit/traffic-checklist.md`.
   - Lab: `labs/lab-07-load-balancer-playground/`.
   - Diagrams: `m04-load-balancer`, `m04-cdn-push-pull`, `m04-l4-vs-l7`.
4. **SUMMARY.md:** a new Part 2 holds Modules 3–4; the decision log and traffic checklist are added to the kit
   section.
5. **Preview:** version 3, covering Modules 0–4 and labs 1–7:
   https://claude.ai/artifact/WUiKA3HKmApxt9ykwLhXZk

## Evidence
- **Script lengths.** Inside the script blocks:
  - Module 3 lessons are 780–833 words and the capsule 641.
  - Module 4 lessons are 767–784 words and the capsule 646.
- **Diagrams.** All six new diagrams pass `render.py`. The agents and the main session looked at every PNG.
  - The availability arithmetic in `m03-availability-math` is correct: 0.999 × 0.999 × 0.995 ≈ 99.3%, and
    1 − 0.01² = 99.99%.
- **Facts spot-checked in the main session:**
  - CAP is stated as a choice that only applies during a partition, with PACELC noted.
  - The downtime table in 3.6 is correct; for example, 99.95% is 4.4 hours a year and 5 minutes a week.
  - The sticky-session costs in 4.4.
- **Links and preview.** Link check over `course/**/*.md`: 135 relative links, 0 broken. In the preview,
  every anchor resolves, the seven lab links work, and 15 images are embedded.
- **Labs.**
  - The agents drove them; their results are in each agent's report.
    - Lab 5: CP refuses on the cut-off side; AP shows "2 versions behind"; healing applies "latest wins" and
      lists the lost versions.
    - Lab 6: the presets match the lesson (99.25%, 99.75%, 99.85%, 99.84%, 99.00%).
    - Lab 7: health checks remove a stopped copy; least connections beats round robin under heavy questions;
      sticky sessions lose sessions when a copy stops.
  - The agents report 400px width, no horizontal scroll and no console errors.
  - The main session reloaded labs 5, 6 and 7: no console errors, and no horizontal scroll in Lab 7.

## Deviations and open points
- **Module 3 pages are long:** about 2,300–2,500 words each, against about 1,400–1,600 in Modules 2 and 4. The
  content is on topic, but the owner may want them trimmed.
- **Lab links:** lab pages still say "a hosted link will be added here". The labs exist only in the private
  preview.

## Next
- Owner review of Modules 3–4.
- Then Module 5 · Databases (9 lessons) and Module 6 · Caching (TASK-04).
