# Lab 3 · How big is our pipeline?

**Kind:** calculator. **Time:** about 40 minutes. **No code, no installation.**

## Goal
Run the back-of-the-envelope chain from Lesson 2.3 with a calculator that shows its working, first on two
example presets, then on your best guesses for our pipeline. Find out which inputs move the result most.

## Open the lab
Open the interactive lab page: **Lab 3 · How big is our pipeline?** (single offline page,
`labs/lab-03-how-big-is-our-pipeline/index.html` in the course repository; a hosted link will be added here).

The page has a column of inputs (documents, pages, chunk size, embedding size, people, questions, peak factor,
chunks sent to the model, answer length) and a column of results, each with its line of working underneath.

## Steps
1. **Load the "whole company" example.** Check that the results match the worked estimate in Lesson 2.3:
   about 400,000 chunks, about 1.6 GB of vectors, about 0.6 questions a second at the busy hour, about
   16 million model tokens a day. If you can follow every line of working, you can trust the calculator.
2. **Load the "small team wiki" example.** Note which results shrink most, and which barely change per question.
3. **Find the big levers.** Starting from "whole company", double one input at a time: documents, embedding
   dimensions, chunks per question, peak factor. Write down which results each one changes, and by how much.
4. **Our pipeline.** Enter your best guesses for our pipeline from the questions in Lesson 2.3. Mark in your
   notes which inputs are known and which are guesses.
5. **Export.** Press "Copy as text" and paste the inputs, results and working into section 4 of your design
   document.

## What you should see
Storage scales with documents and dimensions together; doubling either doubles vector storage. Load scales with
people, questions and the peak factor, and stays small for most internal tools. Daily model tokens scale with
questions per day times chunks per question, and are usually the number that matters most for cost. Overlap
matters more than it looks: with 400-token chunks, raising the overlap from 50 to 200 takes each document from 8 chunks to 13, over 60% more.

## Check yourself
1. Which single input changed daily model tokens most in step 3? **Usually chunks per question (or questions per
   day): tokens per question are mostly the chunks sent to the model.**
2. Does the peak factor change storage? **No. It changes only the busy-hour load.**
3. Your estimate for our pipeline says storage is a few gigabytes. What does that tell you about the design?
   **That storage fits on one ordinary server, so it should not drive the design; look at the model step instead.
   Any answer that links the size to a design choice is fine.**
