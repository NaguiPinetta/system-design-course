# Estimation sheet

A fill-in sheet for the two estimates every knowledge pipeline needs: **documents to storage** and **questions
to busy-hour load and model tokens**. Copy it into section 4 of your design document. Method and reasoning:
[Lesson 2.3](../modules/m02-performance/2-3-back-of-the-envelope-estimates.md). A calculator that runs the same
chain: [Lab 3](../modules/m02-performance/lab-03-how-big-is-our-pipeline.md).

**Rules:** one step per line, a unit on every number, round to one or two significant figures, and mark every
input as **known** or **guess (?)**.

## 1 · Inputs

| Input | Value | Known or guess? | Where it came from |
|---|---|---|---|
| Documents (today) | | | |
| Growth per year | | | |
| Pages per document (typical) | | | |
| Words per page | 500 if unknown | | |
| Chunk size (tokens) | | | |
| Chunk overlap (tokens) | | | |
| Embedding dimensions | | | |
| Bytes per number | 4 if unknown | | |
| People who will ask questions | | | |
| Questions per person per day | | | |
| Busy-hour factor | 3 to 10 if unknown | | |
| Chunks sent to the model per question | | | |
| Question and instructions (tokens) | | | |
| Answer length (tokens) | | | |
| Typical answer time (seconds) | | | |

## 2 · Storage chain (formulas in words)

1. Words per document = pages per document × words per page.
2. Tokens per document = words per document × 1.3.
3. New tokens per chunk = chunk size − overlap.
4. Chunks per document = tokens per document ÷ new tokens per chunk (round up; at least 1).
5. Chunks in total = documents × chunks per document.
6. Vector storage = chunks × dimensions × bytes per number.
7. Text storage = chunks × chunk size × 4 bytes.
8. Total = (vector storage + text storage) × 2 for indexes and metadata.
9. Next year = total × (1 + growth).

## 3 · Load and model chain (formulas in words)

1. Questions per day = people × questions per person per day.
2. Average per second = questions per day ÷ 100,000.
3. Busy-hour rate = average per second × busy-hour factor.
4. Answers in progress at the busy hour = busy-hour rate × typical answer time (Little's law).
5. Tokens sent per question = chunks per question × chunk size + question and instructions.
6. Tokens per question = tokens sent + answer length.
7. Tokens per day = questions per day × tokens per question.

## 4 · Worked example (example numbers, not our pipeline)

| Step | Working | Result |
|---|---|---|
| Words per document | 4 pages × 500 | 2,000 |
| Tokens per document | 2,000 × 1.3 | about 2,600 |
| Chunks per document | 2,600 ÷ (400 − 50) | about 8 |
| Chunks in total | 50,000 × 8 | 400,000 |
| Vector storage | 400,000 × 1,024 × 4 bytes | about 1.6 GB |
| Text storage | 400,000 × 400 × 4 bytes | about 0.64 GB |
| Total with overhead | (1.6 + 0.64) × 2 | about 4.5 GB |
| Questions per day | 2,000 × 3 | 6,000 |
| Average per second | 6,000 ÷ 100,000 | 0.06 |
| Busy-hour rate | 0.06 × 10 | about 0.6 a second |
| Answers in progress | 0.6 × 6 seconds | about 4 |
| Tokens per question | 5 × 400 + 300 + 300 | 2,600 |
| Tokens per day | 6,000 × 2,600 | about 16 million |

## 5 · Sanity checks

- [ ] Every input is marked known or guess.
- [ ] Every number has a unit, and the units work out at each step.
- [ ] Load uses the busy hour, not only the daily average.
- [ ] Nothing is planned to run above about 70% of its capacity at the busy hour (Lesson 2.2).
- [ ] Latency targets are percentiles (p50, p95), not averages (Lesson 2.4).
- [ ] The result agrees with something you know (a disk you own, a bill you have seen, traffic you have measured).
- [ ] You redid the estimate a second way (per person instead of per document, say) and landed within a factor
      of two.
- [ ] You wrote down the two inputs the result is most sensitive to.

## 6 · Reference numbers

**Time.** A day has 86,400 seconds; use **100,000** (10⁵) for rough work. 1 million a day ≈ 10 a second.
A month ≈ 2.5 million seconds.

**Powers of two and storage units.** Each step is about 1,000 times the last.

| Power of two | Exact | Approximately | Unit |
|---|---|---|---|
| 2¹⁰ | 1,024 | a thousand | 1 KB |
| 2²⁰ | 1,048,576 | a million | 1 MB |
| 2³⁰ | 1,073,741,824 | a billion | 1 GB |
| 2⁴⁰ | about 1.1 × 10¹² | a trillion | 1 TB |

**Text.** A page of prose ≈ 500 words. A token ≈ 0.75 English words ≈ 4 characters ≈ 4 bytes of plain text.
1,000 words ≈ 1,300 tokens. One embedding number = 4 bytes, so 1,024 dimensions ≈ 4 KB per vector.

**Latency.** Approximate, order of magnitude only; real figures change with hardware. Read them as relative
distances.

| Operation | Approximate time |
|---|---|
| Read from memory | about 100 nanoseconds |
| Random read from a solid-state disk | about 100 microseconds |
| Round trip within one data centre | about 0.5 milliseconds |
| Read 1 MB in sequence from a solid-state disk | about 1 millisecond |
| Round trip between continents | about 100 to 150 milliseconds |
| A language model writing a paragraph-long answer | several seconds |

**Headroom** (simplest queue model): at 50% busy, waiting ≈ the working time; 80% ≈ 4×; 90% ≈ 9×; 95% ≈ 19×.

## Using it with an AI assistant

Paste this sheet into the assistant's instructions with your inputs filled in. Ask it to fill sections 2 to 4
line by line, label any input you did not give as an assumption, and finish with the sanity checks. Then check
its answer yourself with [capsule 2.5](../modules/m02-performance/2-5-designing-with-ai-estimates-you-can-check.md).
