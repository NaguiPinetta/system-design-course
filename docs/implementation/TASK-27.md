# TASK-27 — 3.2: cover the still holds after the re-recorded narration

## Why
Lesson 3.2 (the CAP theorem) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 16 "nothing moves" holds in
`video/l3-2-the-cap-theorem`. The listen check reports 96.4 % word match (23 differences), nearly all letters and digits ("cp", "10"). One is real: take s02-01 drops the "A" in "Replica A now has the new version." It is re-recorded (RETAKE="s02#1") after the batch frees the GPU, then the s02 holds are re-checked; check whether any others are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-26 / 5c9cfc4)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l3-1-availability-vs-consistency/lib/marks.js`). In each affected shot
  (s02, s07, s08, s13, s17, s18, s21, s22, s23, s24, s26, s29) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording by the hold fix itself.
- No fixed-second lookups were found in the shots. Marks (hold → shot anchor, thing tinted):
  10.6 s02 `has` replica A · 61.8 s07 `reply,` the reader · 65.9 s08 `third` both option panels ·
  133.2 s13 `happen` the network · 165.4 s17 `confirm` the smaller side · 194.3 s18 `even` both sides' new docs ·
  223.3 s21 `stop.”` the speech bubble · 239.0 s22 `forever.”` the speech bubble · 266.6 s23 `makes` the stopwatch ·
  269.6 s23 `never` the "else" half of PACELC · 272.6 s23 `question` stopwatch and "speed" · 283.2 s24 `fails` the link
  and clock · 307.7 s26 `confirm` zone B · 309.9 s26 `rules,` zone A (latest access rules) · 314.2 s26 `lost` the lost
  document and reader · 345.0 s29 `promises` the "no promises" end of the line.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
