# REPORT-16 — 0.2: still holds covered

## What changed
- New `video/l0-2-how-to-approach-a-design/lib/marks.js`: `MARK.hl` / `MARK.marks`, copied from l0-5 (l0-3 origin).
  Lesson 0.2 had no mark helper, so the shots could not use one.
- One tint mark per affected shot, anchored to a word spoken during the hold, on what the voice names:

| hold (final video) | shot | word | marked |
|---|---|---|---|
| 2.5s@24.6 | s03 | "do," | the "what it does" heading |
| 2.4s@65.7 | s04 | "now" | the "English only, for now" line |
| 2.1s@92.0 | s05 | "looking" | the "#,###,###.#" precise number |
| 2.4s@133.6 | s07 | "look" | the index under the magnifier |
| 2.4s@182.5 | s09 | "risks" | the team and its two risks |
| 2.0s@215.1 | s11 | "text." | the 1,500 chunks grid |
| 2.0s@280.3 | s15 | "anything" | "20 questions an hour / the simple chain is fine" |
| 2.0s@377.2 | s20 | "out" | the "out of scope" section of the design note |

- Each shot loads `../lib/marks.js`, sets `MARK.T = T` and calls `MARK.marks(t)` after `WB.render(t)`.
- Untouched: `lib/narration-times.js`, `voice/`, `video.json`.

## Result
- `../kit/bin/make.sh . --no-voice` (makeR2.log): `grep "nothing moves" inspect.log` → 0 (was 8).
- Frames at each mark and `out/inspect/sheet.png` look right; marks sit on the named element.
  The s15 tint also covers the left edge of the chat-page laptop (cosmetic).
- Remaining inspector flags are the standing ones (first frame empty, per-shot length reminders); not in scope.
