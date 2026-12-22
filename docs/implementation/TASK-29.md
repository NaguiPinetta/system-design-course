# TASK-29 — 3.4: cover the still holds after the re-recorded narration

## Why
Lesson 3.4 (failover) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 20 "nothing moves" holds in
`video/l3-4-failover`. The listen check reports 97.9 % word match (14 differences). whisper-large-v3-turbo on the takes finds three real slips: s07-02 "way too long" (script "Wait too long"), s26-00 "your teen" ("your team"), s26-02 "If he answers no" ("If the answer is no"). They are re-recorded (RETAKE="s07#2,s26#0,s26#2") after the batch frees the GPU, then the s07 and s26 holds are re-checked. The rest are digits and spelling; check whether any are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-28 / a5ff20b)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l3-3-weak-eventual-and-strong-consistency/lib/marks.js`). In each affected shot
  (s01, s04, s10, s11, s13, s14, s16, s17, s18, s19, s21, s22, s23, s24) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording by the hold fix itself.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
