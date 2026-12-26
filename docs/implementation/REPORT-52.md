# REPORT-52 · Key-point cards and a lesson text panel

## Done
- All 94 lessons now open as short key-point cards: 1288 keys in total, about 8 to 20 per lesson. Lab
  pages, module intros, the kit and the case studies keep the longer reading cards.
- Each key card ends with "Read this part in full · N words", which opens the lesson text panel at that
  passage and highlights it. A "Read the lesson text" button in the lesson header opens the whole lesson.
  The panel is a side sheet (full screen on phones), with "Card NN →" buttons and Escape to close.
- The keys live in `app/keys/<lesson path>.md`. The course files are unchanged.
- Lesson 12.1's keys were written by hand from the prototype. The other 93 were written by six helper agents
  (two modules each) working only from the lesson text, then checked by the test below and spot-read in the
  app (5.9, 3.6, 12.1).

## Checks
- `npm test`: 241 of 241 pass. For every keys file:
  - every `at:` phrase is in exactly one reading card (added after a helper found a phrase that also
    matched "What this lesson covers");
  - every reading card is covered;
  - no key is over 60 words.
- `npm run build`: 162 pages, no warnings, links relative.
- Browser:
  - 12.1: "Read this part in full" opened the panel on the right passage.
  - 5.9: 11 key cards, including the split placement table.
  - 3.6: the panel opened at the nines passage.
  - No console errors from the app.

## Worth a read by the owner
- Keys that compress tables or worked AI conversations are the densest: 3.6 (nines), 5.9 (placement),
  7.2, 7.6, 11.5, 13.3 (rubric), and the Designing with AI lessons.
- The test proves where each key points, not that its summary is good. A human read of a few modules is
  the real check.
