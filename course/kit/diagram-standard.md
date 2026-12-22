# Diagram standard

Every diagram in our design documents follows these conventions, so anyone in the team (or an AI assistant
given this file) draws and reads them the same way.

## Shapes
| Shape | Means | Label with |
|---|---|---|
| Rectangle | A part with one job: a service, an app, a scheduled job | What it does ("Chunker"), then the product in small text if known |
| Cylinder | A store that keeps data: database, file store, index | What it holds ("Chunks and embeddings") |
| Long box with slots | A queue: work waiting to be picked up | What waits in it ("Changed documents") |
| Person or labelled box at the edge | A user or an outside system | Who or what it is |
| Large dashed box | A boundary: who owns or runs what | The owner or place ("Our cloud account", "Vendor") |

## Arrows
- The arrow points from the part that **starts** the exchange to the part it calls or sends to.
- Label every arrow that is not obvious with **what travels**: "question", "changed page", "top 10 chunks".
- **Solid:** happens on every request or document. **Dashed:** happens in the background or on a schedule
  ("nightly"). Say which in the label when it matters.
- No arrow crosses a box or a label. If it must reach far, route it around.

## Every diagram has
1. A title that states what the picture shows ("A question's path from chat to answer").
2. One kind only: context, container or flow. Do not mix levels in one picture.
3. Five to twelve boxes. More than that: split it into two diagrams.
4. A key if it uses any shape or colour not listed here.
5. Colour only for meaning (for example, one highlight for the part under discussion), never for decoration.

## Two paths for our pipeline
Draw the document path (source to index) and the question path (user to answer) as separate flow diagrams.
They meet at the index.

## For AI assistants
When asking an assistant for a diagram, paste this file and ask for the diagram as a list of boxes (with
shape) and arrows (from, to, label, solid or dashed). Then draw it, or check it against this standard.
