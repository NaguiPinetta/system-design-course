# TASK-11 — Narrate the Lesson 0.1 pilot in the owner's cloned voice

**Owner decision (2026-12-08):** "you have my voice already. You used it for other videos in this thread"
(and "in tunekit last video too"). The pilot from TASK-10 has no audio; narrate it with the owner's voice
clone from `~/Desktop/git/voice-lab` (local Chatterbox model, reference `refs/en.wav`, kept since 2026-10-04).

## Scope
- `video/l0-1-what-system-design-is/narrate.py`, run with voice-lab's `.venv`: one take per sentence, each
  checked with local Whisper against the script (every word present) and a speed band, up to 6 seeds;
  takes trimmed and joined with fixed pauses; one WAV per scene in `voice/`.
- Real word times from Whisper written to `lib/narration-times.js`; `lib/narration.js` uses them instead of
  the estimates, so every reveal and subtitle follows the voice.
- Scene WAVs placed at each shot's start in one `voice.wav`; `video.json` `audio.voice` points at it.
- Voice-lab narration rules apply (no spelled-out abbreviations; bottom band kept free for subtitles).
- Nothing leaves the machine; nothing uploaded. Voice-lab files are only read, never changed.

## Done when
- Final MP4 has the voice in sync with the drawings, loudness mastered by the build, inspected, and every
  review image looked at. REPORT-11 lists takes, retries, Whisper match and what was not checked.
