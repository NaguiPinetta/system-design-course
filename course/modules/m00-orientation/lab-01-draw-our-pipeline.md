# Lab 1 · Draw our pipeline today

**Kind:** diagram exercise. **Time:** about 45 minutes. **No code, no installation.**

## Goal
Turn your design notes from Lessons 0.3 and 0.4 into two flow diagrams of our pipeline, the document path and
the question path, following the [diagram standard](../../kit/diagram-standard.md). Then compare them with a
worked answer for a generic pipeline.

## Open the lab
Open the interactive lab page: **Lab 1 · Draw our pipeline** (single offline page,
`labs/lab-01-draw-our-pipeline/index.html` in the course repository; a hosted link will be added here).

The page gives you a canvas and a palette of parts. You add parts, connect them with arrows (click one part,
then another), label the arrows, and mark each arrow as solid (every time) or dashed (in the background).

## Steps
1. **Document path.** Start from one source and build the path to the index. Use the parts from Lesson 0.4,
   rename them to match what you know of our pipeline, and add any that are missing.
2. **Question path.** Start from a person asking and build the path to the answer.
3. **Label the arrows** with what travels along them.
4. **Mark one risk** on each path: click a part and flag it as "where it could fail".
5. **Compare.** Press "Show worked answer" to see a generic version side by side. Note every difference: some
   will be gaps in your drawing, and some will be real differences in our pipeline worth writing down.
6. **Export.** Press "Copy as text" and paste the result into section 5 of your design document.

## What you should see
Most first drawings miss at least one of: a record of what was processed, the keyword index, the permission
check at retrieval, and the dashed (background) nature of the document path. If yours has all four, the
optional challenge: add a third path, "a document is deleted", and see which parts it must touch.

## Check yourself
1. Which of your arrows are dashed, and why? **Usually the document path's: it runs on a schedule or when a
   source changes, not on every question.**
2. Where does the permission check sit on your question path? **Before or during retrieval, so that the model
   only sees chunks the person may see.**
3. Which part did you flag as a risk on the document path, and what would you need to know to judge it?
   **Any answer is fine if it names a failure and the information needed (for example: "the connector; what
   happens if the wiki is down for an hour?").**
