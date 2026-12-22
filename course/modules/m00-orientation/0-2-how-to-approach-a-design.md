# Lesson 0.2 · How to approach a design

**Covers:** a five-step method for any design (requirements, estimates, high-level diagram, deep dive, trade-offs), functional and non-functional requirements, and a worked example. **Does not cover:** how to do estimates properly (Module 2) or how to write the final design document (Module 13).

## 1 · The idea

Faced with "design a system that answers questions about our documents", the temptation is to start naming tools. Experienced designers do the opposite: they slow down and work through the same steps every time. The steps keep you from solving the wrong problem, and they make your reasoning easy for others to follow and challenge.

![Five steps, with a loop back from trade-offs to requirements](../../.gitbook/assets/diagrams/m00-design-method.png)

*The design method: five steps, repeated as you learn more.*

**Step 1 · Requirements.** What must the system do, and how well?

- **Functional requirements** are the things it does: "a person types a question and gets an answer with links to the source documents."
- **Non-functional requirements** are how well it does them: how fast, how reliable, how fresh, how secure, at what cost. "Answers in under five seconds for most questions." "A document edited today is searchable by tomorrow morning." "People only see documents they are allowed to see."

Non-functional requirements drive most design decisions. Two systems with the same features can need completely different designs if one must answer in half a second and the other may take a minute.

Write down what is **out of scope** too. "No answers about payroll data" or "English only, for now" removes whole branches of the design.

**Step 2 · Estimates.** Rough numbers, worked out on the back of an envelope: how many documents, how big, how many questions per day, how many at the busiest minute, how much storage. The goal is the right order of magnitude (a thousand or a million?), not precision. The numbers tell you whether one machine is enough or whether you need many, and where the pressure will be. Module 2 teaches how.

**Step 3 · High-level design.** A first diagram: the main parts as boxes, the flows between them as arrows. Five to ten boxes. Walk one request through it from start to end, and one document from arrival to being searchable. If you cannot walk a path, a part is missing.

**Step 4 · Deep dive.** Pick the two or three parts that matter most for your requirements and look closer: what data they hold, how they handle load, what happens when they fail. You do not deep-dive everything; you deep-dive where the risk is.

**Step 5 · Trade-offs and bottlenecks.** Say what the design gives up and where it will break first as it grows. A **bottleneck** is the part that limits the whole system, like the single checkout in a busy shop. Name it, and say what you would do when you reach it.

**It is a loop, not a line.** The deep dive often reveals a requirement nobody stated ("what if a document is deleted?"). Go back, add it, adjust. A design is finished when the team agrees the remaining risks are acceptable, not when every question is answered.

**A worked example.** A small team wants an "ask the handbook" tool for the staff handbook.

| Step | What they write down |
|---|---|
| Requirements | Ask a question, get an answer quoting the handbook section. Answers within 10 seconds. Handbook changes visible within a day. Staff only. Out of scope: other documents. |
| Estimates | Say 300 pages, about 1,500 chunks of text; say 200 staff asking 2 questions a day, 400 questions a day, perhaps 20 in the busiest hour. Tiny. |
| High-level design | Handbook files → a nightly job that splits and indexes them → a search index → a service that retrieves the best chunks and asks a language model to answer → a chat page. |
| Deep dive | The nightly job (what if it fails?) and the answer step (how to make it quote, not invent). |
| Trade-offs | Nightly refresh means answers can be a day old, accepted. One server is enough; if it is down, nobody can ask, accepted for now. |

The numbers in this example are made up for illustration. Notice how they changed the design: at 20 questions an hour, there is no need for anything elaborate. At 20 questions a second, the same team would need to think about caching and several servers.

## 2 · Why it matters

- **It stops you designing for the wrong problem.** Most bad designs are good answers to a question nobody asked.
- **It makes disagreements productive.** "I think we need a cache" becomes "the estimate says 20 questions an hour, so a cache does not pay for itself yet", which people can check.
- **It works at any size.** The same five steps apply to the handbook tool and to the whole company pipeline. Only the depth changes.
- **It is the shape of every case study and of the capstone.** You will use it more than any other idea in this course.

## 3 · In our pipeline

For our pipeline, the hard part is Step 1. Its users are varied (people asking in a chat, tools calling it automatically), its sources change at different speeds, and "how fresh must answers be?" may have different answers for different sources. A good first exercise for the team is to write the functional and non-functional requirements and agree on them before discussing any tool.

Questions to start with:

- Which sources must be included first, and which can wait?
- How quickly must a change in each source show up in answers?
- Who may see what? Does the pipeline have to respect each source's permissions?
- What does a "good" answer look like: a quote, a summary, links, all three?

## 4 · Try it

Take the handbook example above and change one requirement: answers must now cover **all company documents** (say, 50,000 documents instead of one handbook) and changes must be visible **within 15 minutes** instead of a day.

Go through the five steps in 15 minutes and note what changes.

**What you should see:** the nightly job no longer works; you need a way to notice changes as they happen and process them continuously. The index is much bigger, so you may need to think about where it lives. Permissions suddenly matter, because not everyone may see every document. One requirement change touched almost every box.

## 5 · Check yourself

1. Is "answers in under five seconds" a functional or non-functional requirement? **Non-functional. It describes how well the system does something, not what it does.**
2. Why write down what is out of scope? **It removes whole parts of the design and stops people assuming features nobody agreed to.**
3. What is the goal of an estimate at the design stage? **The right order of magnitude, enough to tell whether you need one machine or many and where the pressure will be. Not precision.**
4. You drew a diagram but cannot walk a document from arrival to being searchable. What does that tell you? **A part or a flow is missing from the design.**
5. Do you deep-dive every part? **No. Only the parts that carry the most risk for your requirements.**

## 6 · Design note

Write the first draft of our pipeline's requirements in your design document: three functional requirements, three non-functional ones, and two things that are out of scope. Mark any you are unsure of with a question mark; they are the questions to bring to the team.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "How to approach System Design?" node.
- Donne Martin, *The System Design Primer*: "How to approach a system design interview question".

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Someone says: design a system that answers questions about our documents. What's the first thing you do?

Most people start naming tools. Experienced designers do the opposite. They slow down, and they go through the same five steps every time. The steps keep you from solving the wrong problem.

Step one: requirements. What must the system do, and how well? What it does, we call functional requirements. A person asks a question and gets an answer with links to the source documents. How well it does it, we call non-functional requirements. How fast. How reliable. How fresh. How secure. At what cost.

Those "how well" requirements drive most of the design. Two systems with exactly the same features can need completely different designs, if one must answer in half a second and the other can take a minute. And write down what's out of scope too. "English only, for now." "No answers about payroll data." Each line like that removes whole branches of work, and stops people assuming features nobody agreed to.

Step two: estimates. Rough numbers, on the back of an envelope. How many documents, and how big? How many questions a day? How many at the busiest minute? How much storage? You're not looking for precision. You want the right order of magnitude. Is it a thousand, or a million? That tells you whether one machine is enough, or whether you need many, and where the pressure will be.

Step three: a high-level design. A first diagram, five to ten boxes, with arrows between them. Then walk one question through it, from start to end. And one document, from arrival to being searchable. If you can't walk a path, a part or a flow is missing.

[ pause ]

Step four: the deep dive. Pick the two or three parts that matter most for your requirements, and look closer. What data do they hold? What happens when they fail? You don't deep-dive everything. You go where the risk is.

And step five: trade-offs and bottlenecks. Say what the design gives up, and where it will break first as it grows. A bottleneck is the part that limits everything else. Like the single checkout in a busy shop. Name it, and say what you would do when you reach it.

Now, this isn't a straight line. It's a loop. The deep dive often uncovers a requirement nobody mentioned. What if a document is deleted? So you go back, add it, and adjust. And a design is finished when the team agrees the remaining risks are acceptable. Not when every question has an answer.

Here's a small example, with made-up numbers. A team wants an "ask the handbook" tool for the staff handbook. Their requirements: ask a question, get an answer that quotes the right section, within ten seconds. Handbook changes visible within a day. Staff only. Other documents are out of scope.

Their estimates: say three hundred pages, which is about fifteen hundred chunks of text. Say two hundred staff, each asking two questions a day. That's four hundred questions a day, and perhaps twenty in the busiest hour. That's tiny.

Their first diagram is a simple chain. The handbook files go to a nightly job that splits and indexes them. That fills a search index. A service picks the best chunks from the index, and asks a language model to write the answer. And a chat page shows it.

They deep-dive two parts. The nightly job, because they need to know what happens if it fails. And the answer step, because they want it to quote the handbook, not invent things.

And they name their trade-offs. A nightly refresh means an answer can be a day old. They accept that. One server is enough, but if it's down, nobody can ask. They accept that too, for now.

[ pause ]

Notice how the numbers changed the design. At twenty questions an hour, there's no need for anything elaborate. At twenty questions a second, the same team would need to think about caching and several servers.

This is also why the method makes disagreements productive. "I think we need a cache" is an opinion. "The estimate says twenty questions an hour, so a cache doesn't pay for itself yet" is something people can check.

Now try changing one thing. Take the handbook example, and say the tool must now cover all company documents. Say fifty thousand documents instead of one handbook. And changes must show up within fifteen minutes, not a day. Walk the five steps again.

What you should find is that the nightly job no longer works. You need a way to notice changes as they happen, and process them continuously. The index is much bigger, so you may have to think about where it lives. And permissions suddenly matter, because not everyone may see every document. One requirement change touched almost every box.

[ pause ]

For our pipeline, the hard part is step one. The users are varied: people asking in a chat, and tools calling it automatically. Sources change at different speeds. And "how fresh must answers be?" might have a different answer for each source. So a good first exercise is to agree on the requirements before anyone mentions a tool.

That's your design note for this lesson. Draft three functional requirements, three non-functional ones, and two things that are out of scope. Put a question mark next to any you're unsure of. Those are the questions to bring to the team.

Next: the pictures designers use to talk about all this. How to read an architecture diagram.

</details>
