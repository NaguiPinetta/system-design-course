# Key points · 2.3 Back-of-the-envelope estimates

## What this lesson covers
at: why rough numbers matter, the handful of conversions you need
Why rough numbers matter, the few conversions you need, a step-by-step method, and a full **worked estimate** for a knowledge pipeline.

## Find the order of magnitude
at: is a calculation rough enough to do on the back of an envelope
A **back-of-the-envelope estimate** is good enough to decide. You want the **order of magnitude**: ten, a thousand or a million?

## Size decides the design
at: The order of magnitude decides the design.
One question every few seconds and a thousand a second are **different designs**, not the same one made bigger. An estimate tells you which you are building.

## The conversions you need
at: 86,400, call it **100,000**
- A day: about **100,000 seconds**
- Each storage unit: about 1,000 times the last
- A page: about 500 words
- A **token**: about three quarters of a word, or 4 bytes
- An embedding number: 4 bytes

## Six steps
at: How much storage does the index need
1. State what and why.
2. List inputs; mark guesses.
3. **Multiply along a chain**, with units.
4. Round.
5. **Sanity-check.**
6. Add headroom and growth.

![Two chains of estimates: documents to storage, and questions to busy-hour load and model tokens](../../.gitbook/assets/diagrams/m02-estimate-chains.png)

## Storage is small
at: 4 pages × 500 words
In the example, 50,000 documents become **400,000 chunks** and about **4 to 5 GB** with overhead. That fits in one ordinary server's memory. At 100 times the size, storage starts to matter.

## Load and model tokens
at: Questions per person per day
2,000 people asking 3 questions a day: 6,000 a day, about **0.6 a second** at the busy hour. About 2,600 tokens per question: about **16 million tokens** a day.

## What the numbers say
at: What the estimate tells us.
Storage and question rate are small. Watch the **daily model tokens**, often the largest running cost, and the model's latency. The design needs **care around the model step**, not many servers.

## The peak factor
at: The busy-hour factor deserves a word.
Traffic bunches at weekday mornings or after an announcement. **3 to 10 times** the daily average is a common starting guess for internal tools. **Measure it** once real traffic exists.

## Why estimates matter
at: It decides the shape of the design
- They shape the design **before any tool** is chosen.
- A five-line estimate makes **disagreement cheap**.
- They show the **real cost**: model usage, not storage.
- Billion-row databases are irrelevant at 400,000 chunks.

## Our real inputs
at: The estimate above is a template.
The team must supply documents per source and growth, lengths, chunk size and **embedding size**, users and busy hours, and chunks sent per question. The result goes into the design document, **guesses marked**.
