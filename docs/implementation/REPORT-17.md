# REPORT-17 — 1.3 and 1.4: still holds covered after the re-recorded narration

## Result
| project | "nothing moves" before | after |
|---|---|---|
| `video/l1-3-http` | 18 | 0 |
| `video/l1-4-tcp-and-udp` | 28 | 0 |

Rebuilt with `../kit/bin/make.sh . --no-voice`; phrase check 0 warnings in both; `out/inspect/sheet.png` checked.

## What changed
- No fixed-second lookups existed (every shot already used `A(word)`).
- `lib/marks.js` added to both projects (copy of l0-2's `MARK.hl`).
- One tint mark per hold, on what the narration names, timed with `A(word)` on a word inside the hold.
  l1-3: 19 marks in 11 shots (s17 needed one more for a hold that appeared after the first rebuild);
  l1-4: 28 marks in 16 shots. One ambiguous `A('version')` became `A('version number')`.
- `lib/narration-times.js`, `voice/`, `video.json` untouched; no audio re-recorded.

## 1.3 listen check (94.6 %, 35 differences)
- 29 are spelling only (digits for spoken numbers, "webpages", "memorize").
- 6 looked like word changes (s03, s09, s11, s14, s22, s23). Re-transcribing a 7 s clip around each with the
  same Whisper model heard the right words: Whisper slips on the full-length file. Closest to real: s03#2,
  "it's spread" for "it spread", a light slur at most.
- Verdict: no real mis-spoken words.

## Left as is
- On small targets (e.g. the UDP badge in l1-4 s02) the 50,000 px minimum makes the tint larger than the object.
- The subagent could not write this report (report files are blocked for subagents); the main session wrote it.
