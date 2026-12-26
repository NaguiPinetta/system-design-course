# Lesson 2.3 · Back-of-the-envelope estimates

**Covers:** why rough numbers matter, the handful of conversions you need, a step-by-step method, and a full worked estimate for a knowledge pipeline: documents to chunks to storage, and questions per day to busy-hour load and model usage. **Does not cover:** latency percentiles (Lesson 2.4) or cost pricing for specific vendors, which changes too often to teach.

## 1 · The idea

A **back-of-the-envelope estimate** is a calculation rough enough to do on the back of an envelope and good enough to make a decision. You are not trying to be right to the last digit. You are trying to find the **order of magnitude**: is it about ten, a thousand, or a million? Is storage a few gigabytes or a few terabytes? Is the busy hour one request a second or a thousand?

The order of magnitude decides the design. A system that must answer one question every few seconds and a system that must answer a thousand questions a second are not the same system made bigger; they are different designs. An estimate tells you which one you are building, before anyone builds anything.

**The few conversions you need.** Almost every estimate uses the same small set:

- **Seconds in a day:** 86,400, call it **100,000** (10⁵) for rough work. So 1 million requests a day is about 10 a second on average.
- **Storage units:** 1 KB is about a thousand bytes, 1 MB a million, 1 GB a billion, 1 TB a trillion. Each step is about 1,000 times the last.
- **Text:** one page of plain prose is roughly 500 words. For language models, a **token** (the unit models read and write) is roughly three quarters of an English word, so 1,000 words is about 1,300 tokens; and a token is roughly 4 characters, or 4 bytes of plain text.
- **Numbers:** a number stored the usual way for embeddings takes 4 bytes.

These are rules of thumb, good to within a factor of two or so, which is all an estimate needs.

**The method.** Work in small steps, write each one down, and round freely.

1. **State what you are estimating** and why: "How much storage does the index need, to know if one machine is enough?"
2. **List the inputs** and where each comes from: a count you know, a guess, or an assumption. Mark guesses as guesses.
3. **Multiply along a chain**, one step per line, with units on every number.
4. **Round** to one or two significant figures at each step. 47,300 becomes 50,000.
5. **Sanity-check** the result against something you know. Does it pass the smell test?
6. **Add headroom and growth:** what about next year, or a busy day?

![Two chains of estimates: documents to storage, and questions to busy-hour load and model tokens](../../.gitbook/assets/diagrams/m02-estimate-chains.png)

*An estimate is a chain of small multiplications. Each arrow is one line of working.*

**A worked estimate.** Every number below is an example for a medium-sized company pipeline, not our real figures.

*Storage, along the document chain.*

| Step | Working | Result |
|---|---|---|
| Documents | given (example) | 50,000 |
| Words per document | 4 pages × 500 words | 2,000 words |
| Tokens per document | 2,000 × 1.3 | about 2,600 tokens |
| Chunks per document | 400-token chunks overlapping by 50, so each chunk adds 350 new tokens: 2,600 ÷ 350 | about 8 chunks |
| Chunks in total | 50,000 × 8 | 400,000 chunks |
| Vector storage | each embedding is 1,024 numbers × 4 bytes = about 4 KB; 400,000 × 4 KB | about 1.6 GB |
| Text storage | each chunk is 400 tokens × 4 bytes = about 1.6 KB; 400,000 × 1.6 KB | about 0.64 GB |
| With index overhead | indexes and metadata often add half again or double; call it × 2 | about 4 to 5 GB |

**Sanity check:** a few gigabytes fits comfortably in the memory of one ordinary server. At this size, storage is not the problem. At 100 times the size (5 million documents), it starts to be.

*Load, along the question chain.*

| Step | Working | Result |
|---|---|---|
| People | given (example) | 2,000 |
| Questions per person per day | guess | 3 |
| Questions per day | 2,000 × 3 | 6,000 |
| Average per second | 6,000 ÷ 100,000 seconds | 0.06 a second |
| Busy-hour factor | work traffic bunches into office hours; guess the busy hour runs at 10 times the day's average | × 10 |
| Busy hour | 0.06 × 10 | about 0.6 a second, or one question every 2 seconds |

*Model usage, per question and per day.*

| Step | Working | Result |
|---|---|---|
| Tokens sent to the model | 5 chunks × 400 tokens + 300 for the question and instructions | 2,300 tokens |
| Tokens written back | answer of about 225 words | about 300 tokens |
| Per question | 2,300 + 300 | about 2,600 tokens |
| Per day | 6,000 × 2,600 | about 16 million tokens |

**What the estimate tells us.** Storage is small. The question rate is low; even the busy hour is under one question a second. The main numbers to watch are the daily model tokens, because model usage is often billed per token and is usually the largest running cost, and the model's latency (Lesson 2.2). A design for this example does not need many servers; it needs care around the model step.

**Peak factor.** The busy-hour factor deserves a word. Traffic is never spread evenly: office tools are busiest on weekday mornings, and a company-wide announcement can send everyone to the chat at once. A factor between 3 and 10 times the daily average is a common starting guess for internal tools. Measure it as soon as you have real traffic.

## 2 · Why it matters

- **It decides the shape of the design** before any tool is chosen. One machine or many? Is caching worth it? Does storage matter at all?
- **It makes disagreement cheap.** If someone thinks the index needs a cluster, a five-line estimate settles it, or shows which assumption you disagree about.
- **It finds the real cost.** In knowledge pipelines, storage is often small and model usage is often large. Estimates make that visible early.
- **It protects you from tools that sound right.** A database built for billions of rows is impressive, and irrelevant at 400,000 chunks.

## 3 · In our pipeline

The estimate above is a template. Our real version needs inputs only the team can supply:

- Documents per source today, and how fast each source is growing.
- Typical document length, by source (tickets are short, manuals are long).
- The chunk size and overlap we use or plan to use, and the embedding size (the number of dimensions) of our embedding model.
- How many people will use it, how often, and when the busy hours are.
- How many chunks we send to the model per question, and how long answers usually are.

Lab 3 is a calculator for exactly this chain. Once the inputs are known, the estimate goes into section 4 of the design document, with every guess marked.

## 4 · Try it

Change one input in the worked example at a time and redo only the lines it affects. About 15 minutes.

1. The collection grows to **500,000 documents**. What happens to total storage?
2. You switch to an embedding model with **3,072 dimensions** instead of 1,024. What happens to vector storage?
3. You send **10 chunks** to the model instead of 5. What happens to daily model tokens?
4. A company-wide launch makes the busy hour **30 times** the average for one morning. What is the busy-hour rate?

**What you should see:** (1) Ten times the documents, about ten times the storage: around 45 GB with overhead, still one server, but now worth planning. (2) Three times the dimensions, three times the vector storage: about 4.8 GB of vectors. (3) Tokens per question go from about 2,600 to about 4,600, so daily tokens nearly double. The cheapest change to the design is often how much you send to the model. (4) 0.06 × 30 = about 1.8 questions a second; still modest, but with 6-second answers that is about 11 answers in progress at once (Little's law), so the model's limit on answers in progress matters.

## 5 · Check yourself

1. What is the goal of a back-of-the-envelope estimate? **The right order of magnitude, good enough to make a design decision.**
2. About how many seconds are in a day, for rough work? **About 100,000 (exactly 86,400).**
3. 400,000 embeddings of 1,024 numbers at 4 bytes each: roughly how much storage? **About 1.6 GB.**
4. 9,000 questions a day: what is the average per second? **About 0.1 a second.**
5. Why apply a busy-hour factor? **Traffic bunches up at certain times, so the busiest hour is several times the daily average, and the design must handle the busiest hour.**

## 6 · Design note

Copy the [estimation sheet](../../kit/estimation-sheet.md) into section 4 of your design document. Fill in every input you know for our pipeline and mark the rest as guesses with a question mark. Write one sentence saying which number you think will matter most for our design, and why.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Back-of-the-envelope estimation" topic.
- Donne Martin, *The System Design Primer*: "Back-of-the-envelope calculations" and "Powers of two table".
- OpenAI and Anthropic documentation on tokens, for the rule of thumb that a token is roughly three quarters of an English word.

All text and examples in this lesson are original. All numbers in the worked estimate are examples.

</details>

<details>

<summary>Video script</summary>

How much storage will our index need? How many questions will arrive in the busiest hour? You can answer questions like these in five minutes, with a pen, and get an answer good enough to make decisions. That is a back-of-the-envelope estimate.

The goal is not precision. The goal is the order of magnitude. Is it about ten, about a thousand, or about a million? Is storage a few gigabytes, or a few terabytes?

That matters because the order of magnitude decides the design. A system that answers one question every few seconds, and a system that answers a thousand questions every second, are not the same system made bigger. They are different designs. An estimate tells you which one you are building, before anyone builds anything.

You only need a few conversions.

There are about a hundred thousand seconds in a day. Eighty-six thousand four hundred, to be exact, but a hundred thousand is close enough. So a million requests a day is about ten a second, on average.

Storage units go up by about a thousand each step. Kilobytes, megabytes, gigabytes, terabytes.

A page of plain prose is about five hundred words. Language models read and write in tokens, and a token is roughly three quarters of a word, or about four characters. So a thousand words is about thirteen hundred tokens.

And each number in an embedding usually takes four bytes.

Now the method. State what you are estimating, and why. List your inputs, and mark which ones are guesses. Multiply along a chain, one small step per line, with units on every number. Round freely. Then check the result against something you know.

Let's try it. Every number here is an example, not our real pipeline.

Say we have fifty thousand documents, each about four pages. At five hundred words a page, that is two thousand words, or about two thousand six hundred tokens per document.

We cut documents into chunks of four hundred tokens, overlapping by fifty. So each chunk adds about three hundred and fifty new tokens. That gives about eight chunks per document. Fifty thousand documents times eight is four hundred thousand chunks.

Each chunk gets an embedding of about a thousand numbers. At four bytes each, that is about four kilobytes per chunk. Four hundred thousand times four kilobytes is about one point six gigabytes. The text itself adds a bit more than half a gigabyte. Indexes and metadata might double the total. So, about four or five gigabytes.

Sanity check: a few gigabytes fits in the memory of one ordinary server. At this size, storage is not our problem.

Now the questions. Say two thousand people each ask three questions a day. That is six thousand questions a day. Divide by a hundred thousand seconds, and you get about six hundredths of a question per second, on average.

But traffic is not even. People ask questions on weekday mornings, not at three in the morning. So we apply a busy-hour factor. For internal tools, somewhere between three and ten times the average is a common first guess. Take ten. The busy hour is about six tenths of a question a second. Roughly one question every two seconds.

Finally, the model. Each question sends five chunks of four hundred tokens, plus about three hundred tokens of question and instructions. That is twenty-three hundred tokens in. The answer is about three hundred tokens out. So about two thousand six hundred tokens per question. Times six thousand questions, that is about sixteen million tokens a day.

So what did we learn? Storage is small. The question rate is low. The numbers to watch are the model's tokens, because model usage is often billed by the token and is usually the biggest running cost, and the model's latency. This design does not need many servers. It needs care around the model step.

Notice something else. If we sent ten chunks instead of five, tokens per question would nearly double. Often the cheapest change to a design is how much you send to the model.

For our real pipeline, the team needs to supply the inputs: document counts per source, typical lengths, chunk size, embedding size, how many people, and when the busy hours are. Lab three is a calculator for exactly this chain.

Next, why the average latency can lie to you, and what to measure instead: percentiles.

</details>
