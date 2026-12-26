# REPORT-40 — 5.8 narration line reworded

- Owner approved the reorder (2026-12-12). The line now reads "…and “sign”, “signed” and “signing” all match."
  in `video/l5-8-search-indexes/lib/narration.js` and in the lesson page's "Video script"; the lesson body text
  is unchanged.
- Scene 4 draws the three words in the new order, timed to the new words.
- The retake was heard right by both unprimed Whisper models on the first seed ("…and sign, signed, and signing
  all match."), after 16 failed seeds with the old order.
- The retake shifted timings and left one new 2.1 s hold in s20; fixed with two short tints. Final build: 0 holds,
  word match 95.5%. Tracker row L5-8 v2 has the new review copy.
