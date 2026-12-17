# TASK-15 — New narration voice, no time-stretching

**Owner feedback (2026-12-09):** on 0.1, "minute 3 to 3:10 voice is corrupted and echoed like from within a tin can.
That happens to the first lines in the video too." Then: "Video 2 has it too." Then: "Lets use another llm voice
for these videos. Record 0.1 and 0.2, mix them videos, show me." After two samples: "a bit slower pace... it is
too fast", then "good" for the slower sample.

## Cause
`narrate.py` slowed quick sentences with `librosa.effects.time_stretch` (TASK-13 `even()` and the retake fallback).
That phase-vocoder stretch makes the metallic, echoed sound. 5–10 % of takes in every lesson were stretched,
among them 0.1's `ai-03` (about 3:00) and `library-03/04` (the first lines).

## Change
- `video/kit/bin/narrate.py`:
  - remove every time-stretch (no `even()`, no retake slowing);
  - `VOICE=stock` (new default for this batch): Chatterbox's built-in voice (no `audio_prompt_path`),
    `cfg_weight` 0.1, `exaggeration` 0.25, pauses 0.9 s / 1.1 s (the approved sample kept each take's own trailing silence; the pipeline trims it). Each take tries 6 seeds and keeps the
    slowest one that Whisper hears word for word, so the pace is slower without editing the audio.
    Takes are cached in `voice/takes-stock/`; the cloned-voice takes in `voice/takes/` stay untouched;
  - `VOICE=clone` keeps the owner's cloned voice (same settings as before, minus the stretching).
- Re-voice and rebuild 0.1 and 0.2 first; the owner listens before the rest of the batch is re-voiced.
- Keep the previous videos as `out/final-clone.mp4` (nothing deleted).

## Check
- listen.py on both videos: word match, speed flags, silences. No sentence stretched.
- The owner listens to 0.1 and 0.2 on the tracker.

## Update (same day): steady voice from 0.1
- Owner: "this one gets irritating and dragging after one minute", and 0.1 and 0.2 sounded like different voices
  (the low `cfg_weight` let the built-in voice wander between sentences: pitch 133–165 Hz within a video).
  Owner chose "0.1".
- `VOICE=ref` (new default): Chatterbox clones an 18 s clip of the voice as heard in 0.1
  (`video/kit/voice-ref/voice-01.wav`, cut from 0.1's own narration), `cfg_weight` 0.2, `exaggeration` 0.4,
  pauses 0.75 s / 0.95 s. Of 6 seeds per take it keeps the one most similar to the clip (speaker embedding)
  among those heard word for word. Takes cached in `voice/takes-ref/`.
