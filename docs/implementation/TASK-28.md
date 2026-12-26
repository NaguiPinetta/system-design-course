# TASK-28 — 3.3: cover the still holds after the re-recorded narration

## Why
Lesson 3.3 (weak, eventual and strong consistency) was re-voiced, so the word times moved and some scenes finish drawing before the voice
does. The inspector (`inspect.log`, ffmpeg freezedetect n=0.002 d=2) reports 18 "nothing moves" holds in
`video/l3-3-weak-eventual-and-strong-consistency`. The listen check reports 97.6 % word match (16 differences): digits, spelling ("rumor"), homophones ("rights", "cues") and checker slips; "change" for "changed" (s17-01) is heard correctly by whisper-large-v3-turbo. No real mis-speaks; check whether any are real
mis-speaks or only digits/spelling (report only, no re-recording).

## Change (same recipe as TASK-27 / 4873d09)
- Check the shots for fixed-second lookups (`w.start >= sec` helpers) and replace them with phrase anchors.
- Add `lib/marks.js` (copied from `video/l3-2-the-cap-theorem/lib/marks.js`). In each affected shot
  (s02, s03, s04, s06, s07, s11, s12, s13, s16, s17, s18, s19, s21, s22) load it, set `MARK.T = T`, call `MARK.marks(t)` after `WB.render(t)`, and
  add one `MARK.hl` per hold on the thing the narration names, timed with `A(word)` on a word spoken inside the hold
  (area × opacity ≥ 50 000 px). Place marks above opaque card backgrounds.
- Do not touch `lib/narration-times.js`, `voice/`, `video.json`; no re-recording, no `narrate.py`.
- No fixed-second lookups were found in the shots. Marks (hold → shot anchor, thing tinted):
  14.6 s02 `there's` rumour bubble and speaker · 27.9 s03 `people` the six readers · 41.8 s04 `someone` the empty seat ·
  66.7 s06 `very` the lazy copy · 71.2 s06 `only` clock and "only now" · 112.0 s07 `caches` search index and cache ·
  168.5 s11 `guaranteed` the one current copy · 174.5 s12 `wait` the confirmation ticks · 179.1 s12 `have` the refused
  request · 188.9 s13 `actually` the middle ground · 194.5 s13 `something,` me and my document · 243.1 s16 `need` the
  "stronger?" meeting · 250.9 s17 `changed` the example box · 262.5 s18 `uploaded` person to sources · 268.4 s18
  `expect` the search page · 277.0 s19 `very` the permissions box · 315.1 s21 `strong` the lock on the job ·
  323.3 s22 `lag` "real lag today?".
- The 40 existing phrase-check warnings (first-match `A()` calls without a start index, in s02–s22) get an explicit
  start index 0 (same timing), so the phrase check reports 0 warnings.

## Check
- `../kit/bin/make.sh . --no-voice > makeR2.log 2>&1`, then `grep -c "nothing moves" inspect.log` is 0.
- Look at `out/inspect/sheet.png`.
- Word match: re-transcribe ~7 s clips around suspicious differences with the listen.py Whisper model and check
  the takes used (`voice/takes-ref/`).
