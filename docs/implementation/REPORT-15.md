# REPORT-15 — New narration voice, no time-stretching

## What changed
- `video/kit/bin/narrate.py`: every `librosa` time-stretch is gone (TASK-13 `even()` and the retake slowing).
  This removes the "tin can" sound the owner heard in 0.1 and 0.2.
- Three voices, chosen with `VOICE`:
  - `ref` (default): clones `video/kit/voice-ref/voice-01.wav`, an 18 s clip of the voice as heard in 0.1.
    `cfg_weight` 0.2, `exaggeration` 0.4, pauses 0.75 s / 0.95 s, cache `voice/takes-ref/`.
  - `stock`: Chatterbox's built-in voice (rejected by the owner: it wandered between sentences and dragged).
  - `clone`: the earlier cloned voice, without stretching.
- Take choice for `ref`: Whisper must hear the sentence word for word; among those takes, keep the one whose
  speaker embedding (`model.ve`) is closest to the clip.
- Early stop (added later, after the batch ran too slowly): stop trying seeds once a word-perfect take reaches
  similarity 0.93 (`SIM_GOOD`). It cut seeds per sentence from 6 to about 3, and a video from about 75 min to
  20–40 min.
- `JOIN_NEXT`: sentences that keep failing on their own are recorded together with the next one
  ("It doesn't need to be perfect.", "A longer answer from the model.").
- `narrate_all.sh`: 3 s pause between memory restarts instead of 40 s.
- The old videos were kept as `out/final-clone.mp4`. Nothing was deleted.

## Check
- The owner approved the `ref` voice on 0.1 ("excellent. Keep going").
- Every re-voiced video went through `listen.py` (word match, speed, silences) and `inspect` (no still holds)
  before upload. Per-video results are in REPORT-16 to REPORT-24.

## Mistakes
- The first `ref` batch tried all 6 seeds for every sentence. That cost the owner hours (7 videos in about 9 h)
  until the early stop was added.
