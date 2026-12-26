# Lab 13 · Find the antipattern

**Kind:** diagram exercise. **Time:** about 30 minutes. **No code, no installation.**

## Goal
Look at five small pipeline designs that each have one performance problem. Read the scenario and the symptom,
tap the part of the diagram where the problem lives, and name the antipattern. Then compare with the answer, the
explanation and the usual fix.

## Open the lab
Open the interactive lab page: **Lab 13 · Find the antipattern** (single offline page,
`labs/lab-13-find-the-antipattern/index.html` in the course repository; a hosted link will be added here).

Each screen shows one design as a diagram, with a short scenario and a symptom. Every box and every arrow can be
tapped. Each design has a few details written on it; most are healthy, one is the problem. You get one point for
the right spot and one for the right name, so ten points in all. All numbers are examples.

## Steps
1. **Read before you tap.** On each screen, read the scenario and the symptom first. Ask: when does it get slow,
   who suffers, and which part is involved at that moment?
2. **Tap the spot.** Tap the box or arrow where you think the problem is. Tapping another part changes your
   choice. The page shows what you picked.
3. **Name it.** Pick the antipattern from the list of ten. If two seem to fit, choose the one that best explains
   the symptom.
4. **Check.** Press **Check**. Read the explanation and the fix, even if you were right. Note where the correct
   spot is highlighted if you missed it.
5. **Go through all five** with **Next** (use **Back** to look at an earlier design again).
6. **Copy your results.** On the results screen, press **Copy results as text** and paste them into your notes.
   For each design you got wrong, write one sentence on what in the symptom should have led you there.
7. **Bring it home.** Pick one of the five designs that looks most like our pipeline today. Write which row of the
   [antipattern checklist](../../kit/antipattern-checklist.md) it matches and what evidence you would look for.

## What you should see
The five designs cover five different antipatterns: chatty calls from the question service to the metadata store,
a new connection to the model provider on every answer, retries in two layers against a struggling model
provider, re-embedding every chunk every night, and one database that holds everything, so the weekly import
slows questions. In the last design, both "monolithic persistence" and "noisy neighbor" count as correct: one
store for everything is what lets the import be a noisy neighbor. Most people find the spot more easily than the
name, and the retry storm is the design most often missed, because each layer's retry rule looks reasonable on its
own. A score of 8 or more out of 10 is good; the point is the explanations.

## Check yourself
1. In design 1, why was the arrow to the metadata store the problem, not the store itself? **The store answers
   each call quickly; the cost is in making twenty calls in a row per question. The fix is on the arrow: one
   batched call.**
2. In design 2, why does every answer start late, even short ones? **Each answer opens a new secure connection to
   the provider, paying a set-up cost that a shared client or connection pool would pay once.**
3. In design 3, how many calls can one question cause, and what is the fix? **Up to 3 × 3 = 9; retry in one layer
   only, with a cap, growing random waits and only on errors that can succeed later.**
4. In design 4, what lets the nightly run skip work? **A hash of each chunk's text stored with its embedding, so
   only new or changed chunks are sent to the embedding service.**
5. Why do two names fit design 5, and which fix would you choose first? **One store for everything
   (monolithic persistence) makes the import a noisy neighbor of the question path. A first fix is to limit and
   schedule the import; the lasting fix is to move the job queue, logs and search data to stores that fit them.**
