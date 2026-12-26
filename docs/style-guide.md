# Style guide

## Voice
- Plain English for smart non-developers. Short sentences. Define every technical word the first time.
- One idea per lesson. Concrete before abstract: an example first, then the name for it.
- Honest about trade-offs: there is rarely one right answer; say what each choice costs.
- No invented numbers presented as fact. Example numbers say "for example" or "say".

## Lesson page template
```
# Lesson N.M · Title

{% embed url="<video link, added later>" %}   ← only once the video exists

**Covers:** ... **Does not cover:** ... (with pointers to the lessons that do)

## 1 · The idea
## 2 · Why it matters
## 3 · In our pipeline
## 4 · Try it            (a short exercise, 5 to 15 minutes, with "What you should see")
## 5 · Check yourself    (4 to 5 questions, answer in bold after each)
## 6 · Design note       (one question to answer in writing about our pipeline; goes into the design doc)

<details><summary>Sources and further reading</summary> ... </details>
```

## Capsule page template (Designing with AI)
```
# N.x · Designing with AI: <the module's design step>
## What you give the assistant
## A worked conversation       (a short, realistic prompt and an excerpt of a reply, with the flaws marked)
## How to check what comes back (a checklist built from the module)
## Toolkit card                 (the kit piece this module adds, with a link to kit/)
```

## Diagrams
Course-diagrams skill, default diagram-design style, `doc-inline` width. Embed as
`![alt text](../../.gitbook/assets/diagrams/<stem>.png)` with a one-line caption under it.
