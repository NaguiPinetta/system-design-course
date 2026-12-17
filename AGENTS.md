# Agent notes

- Read `docs/curriculum.md` and `docs/style-guide.md` before writing any lesson.
- Every change: `docs/implementation/TASK-NN.md` before, `REPORT-NN.md` after. Take the next free number.
- English for all content. Plain language: the learners are not developers.
- Never invent facts about the team's real pipeline. Example numbers are labelled as examples.
- Diagrams: course-diagrams skill (diagram-design default style). Never raw Mermaid on learner pages.
  Source in `tools/gitbook/diagrams/<stem>.html`, then `python3 tools/gitbook/diagrams/render.py <stem>`,
  then copy the PNG to `course/.gitbook/assets/diagrams/` and look at it.
- Videos are made locally and never uploaded by an agent. The owner pushes, merges and publishes.
- Text is original. Sources (roadmap.sh, System Design Primer, Microsoft Azure Architecture Center patterns)
  are credited on each page and never copied.
