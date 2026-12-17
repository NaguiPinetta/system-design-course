# Design document template

Copy this file for each system or major change. Keep it short: a reader should understand the design in
15 minutes. Fill sections as the course reaches them; leave the rest with "to do".

**System:** · **Authors:** · **Status:** draft / in review / agreed · **Last updated:**

## 1. Job and users  (Lesson 0.1)
What the system does and for whom, in two or three sentences.

## 2. Requirements  (Lesson 0.2)
- **Functional:** what it does.
- **Non-functional:** how fast, how fresh, how reliable, how secure, at what cost. Give numbers where possible.
- **Out of scope:** what it deliberately does not do.
- **Unsure:** requirements still to confirm, with who can confirm them.

## 3. Current state  (Lesson 0.4)
What exists today: sources, tools, users, decisions already made. Unknowns marked.

## 4. Estimates  (Module 2)
Data size, request rates (average and peak), growth over a year, storage. Show the working.

## 5. Design  (Lesson 0.3, Lab 1)
- Context diagram: the system, its users and outside systems.
- Container diagram: the parts and stores.
- Flow diagrams: one per main path.
Follow the [diagram standard](diagram-standard.md).

## 6. Deep dives
The two or three parts with the most risk: data held, load, failure behaviour.

## 7. Decisions and trade-offs  (Module 3 onwards)
One line per decision: what was chosen, what was given up, why. Link to the decision log when it exists.

## 8. Risks and bottlenecks
Where it breaks first as it grows, and what we would do then.

## 9. Monitoring  (Module 9)
What we measure to know it works: availability, speed, answer quality, cost.

## 10. Open questions
Numbered, each with an owner.
