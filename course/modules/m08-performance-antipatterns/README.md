# Module 8 · Performance antipatterns

Where a design that works today will get slow or fall over as use grows: ten common mistakes, two per lesson, each
with its symptoms, why it happens, how to spot it on a diagram and how to fix it, all shown on a knowledge
pipeline.

| | Page | Time |
|---|---|---|
| 8.1 | [Busy database and busy front end](8-1-busy-database-and-busy-front-end.md) | 30 min |
| 8.2 | [Chatty I/O and extraneous fetching](8-2-chatty-io-and-extraneous-fetching.md) | 30 min |
| 8.3 | [Synchronous I/O and improper instantiation](8-3-synchronous-io-and-improper-instantiation.md) | 30 min |
| 8.4 | [Monolithic persistence and noisy neighbor](8-4-monolithic-persistence-and-noisy-neighbor.md) | 30 min |
| 8.5 | [Retry storm and no caching](8-5-retry-storm-and-no-caching.md) | 30 min |
| 8.6 | [Designing with AI: reviewing a design for antipatterns](8-6-designing-with-ai-reviewing-a-design-for-antipatterns.md) | 15 min |
| Lab 13 | [Find the antipattern](lab-13-find-the-antipattern.md) | 30 min |

**By the end of this module** you can name the ten performance antipatterns and describe each in a sentence;
recognise their symptoms ("slow every Monday at nine", "fine for one person, slow for fifty"); point to the box or
arrow on a pipeline diagram where each one lives; choose the usual fix and say what it costs; and notice when a
fix for one creates another.

**Adds to the design kit:** the [antipattern checklist](../../kit/antipattern-checklist.md).

**Design review (optional, about an hour):** walk the pipeline diagram and call map through the antipattern
checklist together, one row at a time. For each row, agree fine, at risk or open, with the box or arrow and the
evidence. Write a retry rule for every outside call on the question path, list every resource the document path
and question path share with the limit that protects questions, and put each agreed fix into the decision log.
