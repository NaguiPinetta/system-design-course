# TASK-40 — Reword one 5.8 narration line the voice cannot say

**Owner decision (2026-12-12):** "yes, change the 5.8 line and redo it".

## Why
In 5.8 scene 4, line 5 ("…and “signing”, “signed” and “sign” all match.") came out as "signing, signed, and
signed, and sign" in all 16 seeds over two retakes; the voice model stumbles on that order.

## Change
- Narration text (`video/l5-8-search-indexes/lib/narration.js` and the lesson page's "Video script"): reorder to
  "“sign”, “signed” and “signing”". The lesson body text above the script is unchanged.
- Scene `shots/04-s04.html`: the three words are drawn in the new order, timed to the new words.
- Re-record that one take (`RETAKE="s04#4"`), rebuild 5.8, re-upload tracker row L5-8.

## Check
- Both unprimed Whisper models hear the new line with no repeated word; 0 holds; tracker row updated.
