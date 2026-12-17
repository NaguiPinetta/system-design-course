# REPORT-32 — 3.7: one slip re-recorded, still holds covered

## Result
- `video/l3-7-designing-with-ai-recording-a-decision`, 4:39, re-voiced in the 0.1 voice (`VOICE=ref`).
- Real slip: take s04-03 said "or a guest" (script "or a guess"); both Whisper models heard it. Re-recorded with
  `RETAKE="s04#3"`; whisper-large-v3-turbo now hears "or a guess".
- Holds: 8 before the retake, 5 after the rebuild, 0 after the fix. `lib/marks.js` (from l3-6) and five light
  tints, drawn in a last group: s04 on the requirements card (`A('from', 0)`) and the facts card
  (`A('vendor,')`), s09 on the rest of the record (`A('trade-off')`) and the options row (`A('out')`), s22 on
  the ticked fields (`A('options,')`). Frames inside each old hold looked at.
- Phrase check: 18 old first-match warnings remain (unchanged; no new ones).

## Listen check
- Word match 97.5 % (13 differences): letters ("cp", "ap"), digits, "tradeoff". Every take re-transcribed with
  whisper-large-v3-turbo; only s04-03 was a real slip.

## Checks
- `grep -c "nothing moves" inspect.log` = 0; review copy uploaded to the tracker (row L3-7).
