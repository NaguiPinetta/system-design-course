# TASK-13 — Lesson 0.1 video: retake the quick lines, fix the drawings, listen and watch before "done"

**Owner request (2026-12-08):** "redo the three fast lines, also, some of the drawings are off. Is there a way you
watch it and hear it entirely before calling it done?" and "there is an AI tools that doesnt pronounce AI".

## Scope
- Voice retakes (narrate.py `RETAKE`, stricter speed band 10.5–14 letters/s, fresh seeds):
  "Think about a library. Shelves." · "Our knowledge pipeline is a system in exactly this sense." ·
  "It doesn't need to be perfect." (now said together with the next sentence) · "AI tools can build parts
  quickly." ("AI" respelled "Ay Eye" for the voice, as {voice-tool}'s rule says).
- Drawing fixes found in the frame-by-frame watch: labels under 34 px, stray marks while text is written,
  collisions (scene 6), the dark laptop screen and odd cloud/bowl icons, the heavy tint in scene 9.
- Two checks a video must pass before it is called done:
  - `listen.py` — Whisper on the whole final mix compared with the script word by word; speed per sentence;
    long silences inside scenes; pad level against the voice.
  - `watch.py` — one frame per second, labelled with time, scene and the words just spoken, tiled into sheets
    that are all looked at.

## Done when
- listen.py: every script word heard (differences explained), no sentence above 15.5 letters/s.
- watch.py: every sheet looked at, no clipped, tiny, stray or overlapping drawing left.
- REPORT-13 lists what changed, both check results, and what still needs a human ear.
