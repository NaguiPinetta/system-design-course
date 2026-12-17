# Key points · 2.5 Designing with AI: estimates you can check

## What this capsule covers
at: how to get back-of-the-envelope estimates from an AI assistant
Getting estimates from an assistant that you can **verify**, and spotting the numbers it **made up**.

## Give it the method's inputs
at: and you will get a confident number
A bare question gets a confident number on **hidden assumptions**. Give it the question and why, known inputs with units, **unknowns named**, one step per line, and no unlabelled inputs.

## A prompt for a storage estimate
at: Estimate vector and text storage for our knowledge pipeline
The prompt gives counts, chunk size and embedding size, names index overhead as **unknown**, asks for units and **labelled assumptions**, and ends with a sanity check and the most sensitive inputs.

## The reply, step by step
at: Words per document: 4 pages × 500 words/page = 2,000 words
Seven lines lead to 400,000 chunks and about **3.4 to 4.5 GB**. It fits one server's memory and is most sensitive to **document count** and **embedding dimensions**.

## Check what it did
at: Steps 1, 2 and 6 use rules of thumb, and they are labelled
- **Assumptions are visible**, so swap in real values.
- **Check the arithmetic**: line 5 is correct.
- Watch for **mixed units**, the most common error.
- The sensitivity line says what to get right first.

## A checklist for AI estimates
at: Run it on every AI-made estimate
Check **inputs**, **units** and some arithmetic. For load, a busy-hour factor. No plan near full capacity. Percentiles, not averages. And **sanity**: a terabyte for a wiki means find the wrong line.

## Estimate it a second way
at: ask the assistant to estimate the same thing a second way
Ask for a second route, like storage per user. Within a **factor of two**: trust the order of magnitude. A **factor of a hundred** apart: one assumption is wrong.

## The estimation sheet
at: a fill-in sheet for the two chains every knowledge pipeline needs
A fill-in **estimation sheet** for both chains, with reference numbers and a sanity-check list. Ask an assistant to **fill the sheet**, not invent its own method, then check it.
