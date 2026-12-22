# REPORT-13 — Lesson 0.1 video: quick lines retaken, drawings fixed, listen and watch checks

## Voice
- **Retakes** (narrate.py `RETAKE`, band 10.5–14 letters/s, seeds 3000+):
  - "Think about a library. Shelves." 10.6.
  - "Our knowledge pipeline is a system in exactly this sense." 13.5.
  - "AI tools can build parts quickly." "AI" is now pronounced (respelled "Ay Eye"; Whisper hears "A eye").
  - "Faster answers might mean slightly older data." 13.6 (Whisper had heard "boster").
  - "Slow answers. Stale results. A system that falls over every Monday morning." 13.1 (had been heard as
    "assistant").
  - "where documents are stored, how they are split up." Redone after the full mix showed a "Like," before it.
- **"It doesn't need to be perfect."** Said too quickly alone on all 8 seeds (18–20 letters/s). It now rides
  with the next sentence (`JOIN_NEXT`) and comes out at 14.6.
- **New step, `even()`:** every take is measured sentence by sentence. A sentence above 15 letters/s is slowed
  to 14 with pitch kept, the rest of the take untouched, and the raw take is kept as `*-orig.wav`.
  It slowed 8 sentences, among them "That's a system.", "Take the coffee shop." and "You'll refine it all
  through the course."
- **Seed choice:** a wrong or extra word now weighs four times more than speed. Before, a take with a stray "B"
  beat a clean take that was a little fast.

## Drawings
- **Scene 5:** the clouds are single cloud outlines instead of ring clusters.
- **Scene 6:**
  - the "why now?" ring is centred on "now?" (measured on a still crop);
  - the parts on the laptop screen are light tint, not grey;
  - the "hide" cover is lighter;
  - "slack" is a rope hanging between two posts, pulled tight on "More data", instead of a bowl;
  - the "More data" stack and the "More parts" boxes moved clear of the ring and of the laptop as it grows.
- Looked at at full size, the "tiny labels" seen on the watch sheets were 40–48 px. The sheets show each frame at
  one fifth of its size.

## The two checks (new: listen.py, watch.py)
- **`listen.py`** (Whisper on the final mix): word match 99.0%, no silence over 1.6 s inside a scene, voice
  8.7 dB above the pauses. The remaining differences are spellings: "10/5/8" for "ten/five/eight",
  "cues/rolls" for "queues/roles", "favor", "you will", and one dropped "a". The speed flags left are
  sentences followed by a pause, which the check counts in; the only fast ones are "That's a system." at
  15.7 and "You'll refine…" at 15.9, at the edge.
- **`watch.py`:** 381 frames in 20 sheets, all looked at. Flagged moments were checked again on full-size
  frames.
- **Final:** 381.2 s, −14.1 LUFS, peak −2.2 dBFS.

## Not checked
- How natural the voice sounds, and whether the slowed sentences sound stretched. That needs a human ear.
