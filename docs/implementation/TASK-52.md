# TASK-52 · Key-point cards and a lesson text panel in the app

## Why
The owner found the reading cards (about 150 words each) still too heavy. Approved proposal (prototype v4):
short key-point cards, plus the full lesson text in a side panel.

## Scope
- `app/keys/<slug>.md`: one file per lesson, beside the app, so the course files stay unchanged. Each key is
  a `## Title`, an `at:` line quoting a phrase from the passage it sums up, then 1–3 short lines (at most
  60 words).
- `app/src/lib/keys.js` (pure): parse a keys file. Replace each reading card with the keys whose `at` phrase
  it contains. Report keys whose phrase is missing and reading cards no key covers.
- `content.js`: apply keys when a file exists. Give every text card a block id. Return the full text as
  blocks for the panel. Exercises still attach to the passage that contains their `after` text.
- Deck:
  - key cards in larger type, with "Read this part in full · N words";
  - a "Read the lesson text" button in the lesson header;
  - a side panel with the whole lesson that opens at the current part and highlights it, with a
    "Card NN →" button on each block and Escape to close;
  - a full-screen panel on phones.
  - Lessons without a keys file keep the current reading cards.
- Key points for lesson 12.1, taken from the prototype.
- Test: every keys file parses; every `at` phrase is found; every reading card of that lesson is covered;
  no key is over 60 words.

## Then (same task, content)
- Key points for the other 93 lessons, module by module. They are written from the lesson text only, with
  no new facts.

## Not in scope
- Changing lesson text, exercises for other lessons, pushing.
