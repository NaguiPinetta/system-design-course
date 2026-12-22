# REPORT-12 — Lesson 0.1 video: still moments fixed, scenes 4–12 built

## Still moments (scenes 2–3)
- Scene 2: on "what each one is responsible for", a small owner figure appears above each part in turn.
- Scene 3: on "how much…" a page stack, three people and a refresh arrow; on "who calls whom… doesn't
  answer" a caller → callee sketch with an accent cross. All fade before "What do we give up?".
- The three pilot flags at 28.5, 46.4 and 53.5 s are gone.

## Scenes 4–12
- `shots/04-tradeoffs.html` … `shots/12-design-note.html`, built in three parallel batches against the real
  word times, each checked with render + inspect and stills, at least two fix passes per scene; then reviewed
  together in the full build (frame sheets every 3 s, every frame looked at).
- `lib/narration.js`: script text for scenes 4–12, word for word from Lesson 0.1 (quotes as curly quotes).
- `video.json`: 12 shots, `wipeleft` 0.6 s between each.

## Voice
- 70 new takes from the owner's clone, Whisper-checked. Scene 10's first run hit the MPS memory ceiling
  (memory grows inside one process, as {voice-tool} found on 2026-10-05); rerun in a fresh process from the cache.
- 9 of 104 takes are flagged in `voice/report.json`: most are Whisper spelling ("10" for "ten", "catalog",
  "AI", "trade-offs"); three are quicker than the speed band (17–18 letters/s): "Our knowledge pipeline is a
  system in exactly this sense.", "It doesn't need to be perfect.", "Think about a library. Shelves."; one is
  slower (the "A minute? An hour? A day?" list, read with pauses).

## Output
- `out/final.mp4`: 1920x1080, 30 fps, 6 min 17 s (377.1 s), -14.1 LUFS, peak -2.3 dBFS, 162 subtitle cues.

## Inspect flags
- First frame nearly empty (thumbnail only).
- Holds: 2.6 s at 61.7 s (planned, "What do we give up?"), 2.1 s at 307.7 s and 2.2 s at 315.4 s (coffee
  scene, voice continuing), 2.7 s at 374.5 s (planned end card "Next: how to approach a design").
- Long shots (20–60 s) by design; inside each, something visible changes about every 2 s.

## Not checked
- Nobody has listened to the full video. The quick takes above, pronunciation and the pad level need the
  owner's ear. Some new scenes use more tint fills than the pilot (added so motion reads clearly); a taste call.
