# Lesson 9.4 · Usage monitoring, including cost

**Covers:** who uses the pipeline and for what, adoption, signals that answers are useful (thumbs up or down, the "no answer" rate, citation presence), model tokens and cost per question and per day, embedding cost per document and per full re-index, cost per team, and budget alerts, with a worked example. **Does not cover:** estimating cost before anything runs ([Lesson 2.3](../m02-performance/2-3-back-of-the-envelope-estimates.md) and the [estimation sheet](../../kit/estimation-sheet.md)), cutting cost with caching ([Module 6](../m06-caching/README.md)), or how to chart and alert (Lesson 9.5).

## 1 · The idea

A new café opens near an office. The owner does not only check that the coffee machine works and the queue moves. Every evening she looks at three things: how many people came, and whether they came back; which items sold out and which nobody touched; and what the day cost in beans, milk and wages, against what came in. The first two tell her whether the café is useful. The third tells her whether she can afford to keep it open.

**Usage monitoring** answers the same questions for a running system: who uses it, for what, whether it helps them, and what it costs. Lessons 9.1 to 9.3 asked "is it working, fast and safe?" This lesson asks "is it worth it?"

**Who asks what.** Count questions per day, per team, per tool account and, roughly, per topic. Topics can come from the source of the documents used ("HR policies", "product manuals") without anyone reading individual questions. Keep it at the level of teams and topics: the aim is to understand use, not to watch people.

**Adoption.** A few numbers say whether people are taking it up:

- **Weekly active people:** how many different people asked at least one question this week, against how many could.
- **Return rate:** the share of last week's people who came back this week. A tool people try once and abandon has a high first number and a low second one.
- **Questions per active person:** steady, rising or falling.

**Is it useful?** Usage alone can mislead: people may ask three times because the first two answers were bad. These signals get closer to usefulness:

- **Thumbs up or down:** the share of rated answers that got a thumbs down. Only a few people vote, so watch the trend and read the comments, not the exact number.
- **"No answer" rate:** the share of questions where the pipeline said it could not find anything. A rise can mean content is missing, search got worse, or a source stopped being collected. The questions behind it, grouped by topic, are a gift to content owners: a list of what people need that nobody has written down.
- **Citation presence:** the share of answers that cite at least one source. An answer without a citation cannot be checked; a drop usually means retrieval returned nothing useful and the model answered from its general knowledge.
- **Citation clicks:** how often people open a cited source. Not good or bad on its own, but useful next to thumbs.

These sit beside the test-set hit rate (Lesson 9.1): the test set tells you whether search finds known answers; usage tells you whether real people get what they need.

**Cost.** A knowledge pipeline has costs that grow with use, and the biggest is usually the model. Providers charge by **tokens**, the pieces of text a model reads and writes (about three-quarters of a word each, see the [estimation sheet](../../kit/estimation-sheet.md)). Three numbers matter:

- **Tokens and cost per question:** what one answer costs, split into what the model read (the question, instructions and chunks) and what it wrote.
- **Cost per day:** the sum, with the busy days visible.
- **Embedding cost per document:** what it costs to embed one document, and so what a **full re-index** costs (every chunk embedded again, for example after changing the embedding model, Lesson 5.7).

Then attach the cost to who caused it: per team or per tool account. "The pipeline costs a lot" leads nowhere. "One tool account caused 40% of yesterday's cost" leads to a conversation.

**Budget alerts** turn cost into something you notice in time: a message when the month's spend passes, say, 50%, 80% and 100% of the budget, and another when one day's spend is more than twice the usual. The second matters more, because it catches a problem on the day it starts rather than at the end of the month.

## 2 · Why it matters

- **A pipeline nobody uses is a cost, not a tool.** Adoption numbers tell you early whether the design solved a real need.
- **Bad answers do not raise errors.** A wrong or empty answer looks like success to every check in Lessons 9.1 and 9.2. Only quality signals reveal it.
- **Model cost scales with use and with design.** More chunks per question, longer instructions or a tool that loops can double the bill with no change in people. Cost per question shows it.
- **Bills arrive late.** A provider's invoice comes weeks after the spend. Your own daily numbers are the only way to see a spike while it is happening.

## 3 · In our pipeline

**A worked example** (all numbers are examples, using the [estimation sheet](../../kit/estimation-sheet.md)'s worked example and a made-up price):

| Item | Working | Result |
|---|---|---|
| Tokens per question | 5 chunks × 400 + 300 instructions and question + 300 answer | 2,600 |
| Price | a round example price for model tokens | $5 per million |
| Cost per question | 2,600 × $5 ÷ 1,000,000 | about 1.3 cents |
| Questions per day | from the estimation sheet | 6,000 |
| Cost per day | 6,000 × 1.3 cents | about $78 |
| Cost per 30-day month | 30 × $78 | about $2,340 |
| Embedding cost per document | 2,600 tokens × $0.10 per million (example) | about 0.03 cents |
| Full re-index, 50,000 documents | 50,000 × 2,600 = 130 million tokens × $0.10 per million | about $13 |

Two things stand out. First, the question path costs far more than the document path: a full re-index costs about what four hours of questions do. So the first cost questions are about the question path: how many chunks are sent, how long the instructions are, and whether any repeated answers could be served from a cache (with the permission-aware key of Module 6). Second, the re-index is cheap in money but not in time and allowance; it still belongs in the plan (Lesson 8.4, noisy neighbor).

**What to watch, with example thresholds to agree:**

- **Cost per question**, daily. If it rises from 1.3 to 2.5 cents with no change in people, someone changed the number of chunks, the instructions or the model.
- **Cost per day**, with a budget alert at 50%, 80% and 100% of a monthly budget (say $3,000), and a same-day alert if one day costs more than twice the usual (about $156 here).
- **Cost per team and per tool account**, weekly, so that a spike has a name next to it.
- **Questions per tool account per hour.** A tool that calls the pipeline in a loop (asking, reading the answer, asking again, without end) can send 20,000 questions overnight: about $260 at this price, for nothing useful. This is a cost signal and a security signal (Lesson 9.3), and it is the one most worth an alert.
- **Quality, weekly:** no-answer rate (say 8%, investigate above 12%), share of answers with a citation (say 97%), thumbs-down share of rated answers, and the top 20 no-answer topics, sent to content owners.

**Questions to bring to the team:** do we know today what one question costs? Who would notice if the daily cost doubled, and how soon? Who receives the list of unanswered topics?

## 4 · Try it

Fifteen minutes, with the worked example above.

1. A release changes retrieval to send 10 chunks of 400 tokens instead of 5. What is the new cost per question and per day?
2. Weekly active people: 600 of 2,000 who could use it. Last week's return rate: 35%. What do you conclude, and which number worries you more?
3. The no-answer rate went from 8% to 19% overnight. Name two possible causes and the signal from earlier lessons you would check for each.
4. Yesterday cost $410. Normal is about $78. Which alert should have fired, and which number tells you where to look first?

**What you should see:** (1) 10 × 400 + 600 = 4,600 tokens; 4,600 × $5 ÷ 1,000,000 = 2.3 cents; 6,000 × 2.3 cents ≈ $138 a day, a 77% rise with no change in people. Check that answers improved enough to be worth it. (2) Nearly a third of people tried it, but two in three of last week's did not come back: the return rate is the worry. Read thumbs-down comments and no-answer topics for why. (3) A source stopped being collected (check freshness lag and failed fetches, Lesson 9.2), or search got worse after a change (check the test-set hit rate, Lesson 9.1). (4) The same-day alert (more than twice the usual, about $156). Look first at cost per team and per tool account, and questions per account per hour: one looping tool is the usual suspect.

## 5 · Check yourself

1. Why is "weekly active people" not enough to measure adoption? **People may try once and leave; the return rate shows whether they come back.**
2. What does a rising "no answer" rate tell you? **Content may be missing, search may have got worse, or a source may have stopped being collected; the topics behind it show content owners what to write.**
3. Why does citation presence matter? **An answer without a source cannot be checked, and a drop usually means retrieval found nothing useful and the model answered from general knowledge.**
4. In the worked example, what costs more: a month of questions or a full re-index? **A month of questions, by far (about $2,340 against about $13, example prices).**
5. Why alert when one day's cost is twice the usual, not only at budget levels? **It catches a spike, such as a looping tool, on the day it starts rather than weeks later.**

## 6 · Design note

In section 9 of your design document, write the usage and cost part: the adoption and quality signals you will track and who reads them; cost per question, per day and per team, with how you will compute them; embedding cost per document and per full re-index; the monthly budget and the alert levels (marked as proposals); and who receives the list of unanswered topics.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Monitoring and diagnostics guidance" (usage monitoring, metering and issue tracking sections).
- roadmap.sh, System Design roadmap: "Monitoring" section, "Usage Monitoring" node.
- Google, *Site Reliability Engineering* (the SRE book): the chapter on monitoring distributed systems, for measuring what users experience.

All text and examples in this lesson are original. Prices and numbers are examples, not real prices of any provider.

</details>

<details>

<summary>Video script</summary>

A new café opens near an office. The owner doesn't only check that the coffee machine works and the queue moves. Every evening she looks at three things.

How many people came, and did they come back? Which items sold out, and which did nobody touch? And what did the day cost, in beans and milk and wages, against what came in?

The first two tell her whether the café is useful. The third tells her whether she can afford to keep it open.

[ pause ]

Usage monitoring asks the same questions of a running system. Who uses it? For what? Does it help them? And what does it cost?

The last three lessons asked, is it working, fast, and safe. This one asks, is it worth it?

Start with who asks what. Questions per day, per team, per tool account, and roughly per topic. Topics can come from the source of the documents used, so nobody has to read individual questions. Keep it at the level of teams and topics. The aim is to understand use, not to watch people.

Then adoption. How many different people asked a question this week, out of how many could. And the return rate. How many of last week's people came back this week. A tool people try once and abandon has a high first number, and a low second one.

[ pause ]

But usage can mislead. People might ask three times because the first two answers were bad. So we need signals closer to usefulness.

Thumbs up or down. Only a few people vote, so watch the trend and read the comments.

The no-answer rate. How often the pipeline said it couldn't find anything. If it rises, content might be missing, search might have got worse, or a source might have stopped being collected. And the questions behind it, grouped by topic, are a gift to content owners. A list of what people need that nobody has written down.

Citation presence. The share of answers that cite at least one source. An answer without a source can't be checked. A drop usually means retrieval found nothing useful, and the model answered from general knowledge.

[ pause ]

Now cost. The biggest one is usually the model. Providers charge by tokens, the little pieces of text a model reads and writes.

Here's a worked example, with made-up prices. Each question sends five chunks of four hundred tokens, plus three hundred for the instructions and the question, plus three hundred for the answer. Two thousand six hundred tokens. At an example price of five dollars per million tokens, that's about one point three cents a question.

Six thousand questions a day comes to about seventy-eight dollars a day. Around two thousand three hundred a month.

Embedding is much cheaper. At an example price of ten cents per million tokens, re-embedding all fifty thousand documents costs about thirteen dollars. About what four hours of questions cost.

So the first cost questions are about the question path. How many chunks are sent. How long the instructions are. Whether repeated answers could come from a cache.

And watch cost per question every day. Suppose a release sends ten chunks instead of five. Nobody new is using the pipeline, but each question now costs about two point three cents instead of one point three. The daily bill goes from seventy-eight dollars to about a hundred and thirty-eight. Maybe the answers got better, and it's worth it. But someone should decide that on purpose.

[ pause ]

Then attach cost to who caused it. "The pipeline is expensive" leads nowhere. "One tool account caused forty percent of yesterday's cost" leads to a conversation.

And set budget alerts. A message at fifty, eighty and a hundred percent of the monthly budget. And, more important, a message on any day that costs more than twice the usual. Because bills arrive weeks late, and your own daily numbers are the only way to see a spike while it's happening.

The classic spike is a tool that calls the pipeline in a loop. Ask, read the answer, ask again, forever. Twenty thousand questions overnight is about two hundred and sixty dollars, for nothing useful. It's a cost signal and a security signal at once, and it's the one most worth an alert.

For your design document, write the adoption and quality signals you'll track, how you'll compute cost per question, per day and per team, the budget and its alert levels, and who gets the list of unanswered topics.

Next: how all these numbers are collected, shown, and turned into alerts that people trust.

</details>
