# TASK-41 — Re-record the tinny lines in 0.1 (owner comment on the tracker)

**Owner comment (tracker row L0-1):** "minute 3 to 3:10 voice is corrupted and echoed like from within a tin can.
That happens to the first lines in the video too."

## Why
0.1's takes were recorded on 2026-12-09, before TASK-15 (steady voice: each take picked for its similarity to the
chosen voice clip). The flagged lines are library#0, library#1 (the opening) and ai#3–5 (about 3:00–3:10).

## Change
- Re-record those 5 takes with the current narration settings (`RETAKE`, similarity pick). Old takes kept in the
  session scratchpad, not deleted.
- Rebuild 0.1; fix any new holds with timed tints (`lib/marks.js` added to the lesson).
- Upload the new review copy to tracker row L0-1 and clear the comment there.

## Check
- Every new take heard word for word by whisper-large-v3-turbo; 0 holds except the planned closing end card.
- The owner listens to 0:00–0:10 and 3:00–3:10 (the agent cannot judge the tinny sound).
