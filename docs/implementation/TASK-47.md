# TASK-47 — Lesson 9.3: reword the "Passwords." line

**Owner decision (2026-12-13):** "yes change the 9.3 line".

## Why
Scene s16 opens a sentence with the single word "Passwords." All 16 takes (8 normal seeds, 8 retake seeds) drop the
first sound: whisper hears "asswords" / "as words". Same failure type as 5.8 "signed" (TASK-40).

## Change
- "Passwords. Access tokens. Keys." → "Things like passwords, access tokens and keys." in the lesson page's video
  script, `lib/narration.js` and the s16 shot anchors. The lesson body text is unchanged.
- Re-record only the changed take, re-check it with whisper-large, rebuild, upload, commit.
