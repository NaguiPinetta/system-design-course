# Curriculum (canonical)

The approved proposal is https://claude.ai/artifact/2XqZvm9vLTtNjYJ9dkBdyU. This file is the working copy that
production follows. If they disagree, ask the owner.

## Shape
- 6 parts, 14 modules, 94 lessons: 81 core lessons plus one Designing with AI capsule at the end of M0 to M12.
- 16 labs, 4 case studies, a capstone design review.
- Each module adds one piece to the design kit (`course/kit/`).

## Modules
| Part | Module | Core lessons | Kit piece |
|---|---|---|---|
| 1 Foundations | M0 Orientation | 4 | Design document template, diagram standard |
| 1 Foundations | M1 How computers talk | 6 | Map of which parts call which |
| 1 Foundations | M2 Performance | 4 | Estimation sheet |
| 2 Trade-offs and traffic | M3 Availability and consistency | 6 | Decision log |
| 2 Trade-offs and traffic | M4 Handling traffic | 6 | Traffic and scaling checklist |
| 3 Data | M5 Databases (incl. vector and search) | 9 | Data placement list |
| 3 Data | M6 Caching | 5 | Caching policy |
| 4 Running at scale | M7 Asynchronism | 6 | Job and queue template |
| 4 Running at scale | M8 Performance antipatterns | 5 | Antipattern checklist |
| 4 Running at scale | M9 Monitoring | 5 | Monitoring plan |
| 5 Cloud design patterns | M10 Messaging and data patterns | 8 | Pattern catalog (part 1) |
| 5 Cloud design patterns | M11 Design and implementation patterns | 7 | Pattern catalog (part 2) |
| 5 Cloud design patterns | M12 Reliability patterns | 7 | Reliability checklist |
| 6 Capstone | M13 Capstone | 3 | Design review checklist |

Lesson-level topics per module: see the proposal's "Modules and lessons" table.

## Module 0 lessons
- 0.1 What system design is
- 0.2 How to approach a design
- 0.3 Reading architecture diagrams
- 0.4 Meet the case: our knowledge pipeline
- 0.5 Designing with AI: a first design conversation (capsule)
- Lab 1: Draw our pipeline today

## Working defaults (owner can change any; set in TASK-01)
1. Pipeline facts: generic knowledge pipeline; example numbers are labelled as examples.
2. Language: English. 3. Video style: whiteboard. 4. Hosting: GitBook-ready `course/`, publishing later.
5. Names: generic. 6. Scope: as proposed. 7. AI examples: Claude; kit in `course/kit/`.

## The running case (generic)
Sources (docs sites, wikis, tickets, files) → ingestion (fetch, clean, detect changes) → chunking →
embeddings → index (vector store and keyword search index) → retrieval → answer generation → people and tools
that ask. Plus: metadata store, job queue, monitoring, access control.
