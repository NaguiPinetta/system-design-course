# Decision log

One short record per design choice. It answers, months later: what did we decide, what else did we consider,
what did we knowingly give up, and when should we look at it again. Started in Module 3; every later module
adds records. Method and a worked example:
[Capsule 3.7](../modules/m03-availability-and-consistency/3-7-designing-with-ai-recording-a-decision.md).

Keep the log in section 7 of your design document, or as one file per record next to it. Records are never
deleted: a changed decision gets a new record, and the old one is marked **superseded** with a link to the new
one.

**Rules:** one decision per record; at least two real options; the trade-off names what is lost, not only
what is gained; every number is marked **measured**, **promised** (by a vendor, with a link) or **guess (?)**.

## Fields

| Field | What to write |
|---|---|
| Number and title | `D-NN · <the choice in a few words>`, for example "D-03 · Index keeps answering during a partition". |
| Status and date | **Proposed**, **accepted**, **superseded by D-NN** or **rejected**, with the date and who agreed. |
| Context | The problem in two to four sentences: what forces the choice, which requirement it serves (link to section 2), and what we know or do not know. |
| Options | Two to four options, one line each, with their main cost. "Do nothing" counts as an option when it is real. |
| Decision | The option chosen, in one sentence. |
| Trade-off accepted | What we knowingly give up, said plainly: "readers on a cut-off replica may see results up to 10 minutes old". |
| Consequences | What follows: work to do, things to monitor, rules others must follow, risks added to section 8. |
| Revisit when | A concrete trigger, not "later": a number crossing a line, a date, a new requirement, a vendor change. |

## Template

```
### D-NN · <title>
**Status:** proposed | accepted | superseded by D-NN | rejected · <date> · <who agreed>
**Context:** <2–4 sentences; link to the requirement>
**Options:**
1. <option> — <main cost>
2. <option> — <main cost>
**Decision:** <one sentence>
**Trade-off accepted:** <what we give up, in plain words>
**Consequences:** <work, monitoring, rules, risks>
**Revisit when:** <a concrete trigger>
```

## Worked example (example values, not our pipeline)

### D-01 · Content index answers during a partition; permission checks do not
**Status:** proposed · 2026-12-08 · design group
**Context:** The index will run as two replicas in two zones (section 5). Requirement R-4 says changed content
is searchable within 30 minutes for 95 out of 100 changes; requirement R-6 says removed access takes effect
within 1 minute. If the link between zones fails, each side must either keep answering or refuse.
**Options:**
1. AP for everything — no errors, but a cut-off side may use stale access rules.
2. CP for everything — never stale, but the chat fails on the cut-off side for the whole outage.
3. AP for content, CP for permission checks — the chat keeps working for most questions; results whose access
   cannot be confirmed are withheld.
**Decision:** Option 3.
**Trade-off accepted:** During a partition, people on the cut-off side may get results missing up to the
outage's length of changes, and may see fewer results when access cannot be confirmed.
**Consequences:** Permission checks read from the primary metadata store only (never a replica). Monitor
replication lag and partition events. Add "permission source unreachable" to the chat's error messages.
Risk added to section 8: permission store becomes a single point of failure for answers.
**Revisit when:** a partition lasts more than 30 minutes, or replication lag exceeds 1 minute (guess ?), or the
permission store gets its own replica.

## Checks before a review
1. Every record has at least two real options and a trade-off that names a loss.
2. Every record links to the requirement it serves; requirements with no record behind them are listed.
3. Every "revisit when" is a trigger someone could actually notice.
4. No number is unmarked; guesses carry "?".
5. Superseded records point to their replacement, and nothing has been deleted.
