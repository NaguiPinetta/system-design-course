# REPORT-11 — Lesson 0.1 pilot narrated in the owner's cloned voice

## What changed
- `narrate.py` (run with {voice-tool}'s `.venv`, {voice-tool} only read): 12 takes from the owner's clone
  (Chatterbox multilingual, reference `{voice-tool}/refs/en.wav`, cfg 0.3, token cap per take, MPS memory ceiling
  0.3). Each take checked with local Whisper (small) against the script; best of up to 6 seeds kept.
- `lib/narration-times.js` (generated): real word times; `lib/narration.js` uses them, so every reveal and
  subtitle follows the voice. Estimates remain only as a fallback.
- `place_voice.mjs`: lays each scene's narration at its shot start + lead into `voice/voice.wav`.
- `video.json`: `audio.voice` set; a quiet synthesized pad (`bed-pad-80bpm-C`, -26 dB, ducked under the voice);
  captions now `voice.srt` (30 cues from the real times). `voice-draft.srt` is no longer used (left in place).
- `voice/` (takes and scene WAVs) and logs are git-ignored: regenerable, and the owner's voice stays local.

## Takes
| Scene | Takes | Speech | Notes |
|---|---|---|---|
| library | 5 | 16.3 s | take 1 needed 4 seeds ("Shelves" heard as "Shells"); take 2 kept the only exact one (slow list read, 7.2 letters/s, below the 9.5 band) |
| searchbox | 3 | 19.8 s | all first seed |
| questions | 4 | 20.5 s | all first seed |

Whisper heard every script word in all 12 kept takes.

## Output
- `out/final.mp4`: 1920x1080, 30 fps, 64.6 s (was 78.9 s on estimated times), -14.2 LUFS, peak -2.2 dBFS.

## Inspect flags
- First frame nearly empty (thumbnail only).
- Holds of 2.1–2.7 s at 28.5, 46.4 and 53.5 s: the voice keeps talking over a still drawing. 3.0 s at the end
  is the planned hold on "What do we give up?".
- Shots of 20–24 s.
- A few drawings start on their word and finish a beat after it (e.g. the catalogue).

## Not checked
- Nobody has listened to it. Pronunciation, intonation and the pad's level are untested by ear.
