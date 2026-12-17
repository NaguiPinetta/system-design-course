# Key points · 9.4 Usage monitoring, including cost

## What this lesson covers
at: who uses the pipeline and for what, adoption
Who uses the pipeline and for what, **adoption**, signals that answers are useful, model and embedding **cost**, cost per team, and **budget alerts**, with a worked example.

## The café owner's evening
at: A new café opens near an office
Every evening she checks who came and came back, what sold, and what the day cost. The first two say whether the café is **useful**; the third whether she can **afford** it.

## Is it worth it?
at: answers the same questions for a running system
**Usage monitoring** asks who uses the system, for what, whether it helps, and what it costs. Lessons 9.1 to 9.3 asked "working, fast and safe?" This asks "**is it worth it?**"

## Teams and topics, not people
at: Count questions per day, per team, per tool account
Count questions per day, team, tool account and topic. Topics can come from the **source** of the documents used. Keep it at teams and topics: understand use, **not watch people**.

## Adoption numbers
at: how many different people asked at least one question this week
- **Weekly active people**, against how many could.
- **Return rate:** last week's people who came back. Try once and abandon: high first number, low second.
- **Questions per active person:** steady, rising or falling.

## Usage can mislead
at: Usage alone can mislead
People may ask three times because the first two answers were bad. So use signals that get **closer to usefulness**.

## Thumbs and "no answer"
at: the share of rated answers that got a thumbs down
- **Thumbs down:** few vote, so watch the trend and read comments.
- **"No answer" rate:** a rise can mean missing content, worse search or a lost source. Grouped by topic, it is **a gift to content owners**.

## Citations
at: the share of answers that cite at least one source
**Citation presence:** an answer without a citation cannot be checked; a drop usually means the model answered from general knowledge. **Citation clicks** are useful next to thumbs.

## Test set beside real use
at: These sit beside the test-set hit rate
Quality signals sit beside the hit rate from Lesson 9.1. The **test set** shows whether search finds known answers. **Usage** shows whether real people get what they need.

## Three cost numbers
at: A knowledge pipeline has costs that grow with use
The model is usually the biggest cost, charged by **tokens**. Watch:
- **Cost per question**, split into read and written.
- **Cost per day**.
- **Embedding cost per document**, and so a **full re-index**.

## Put a name on the cost
at: Then attach the cost to who caused it
"The pipeline costs a lot" leads nowhere. "One tool account caused **40% of yesterday's cost**" leads to a conversation. Attach cost to each **team or tool account**.

## Budget alerts
at: turn cost into something you notice in time
Alert at **50%, 80% and 100%** of the monthly budget, and when one day costs **more than twice** the usual. The daily alert matters more: it catches a problem the day it starts.

## Why it matters
at: A pipeline nobody uses is a cost, not a tool.
- **Unused means cost, not tool.**
- **Bad answers raise no errors**; only quality signals show them.
- Cost scales with **use and design**.
- **Bills arrive late**; daily numbers show spikes now.

## A worked cost example
at: 5 chunks × 400 + 300 instructions and question + 300 answer
2,600 tokens at an example **$5 per million** is about **1.3 cents a question**. At 6,000 questions a day: about $78 a day, $2,340 a month. A full re-index of 50,000 documents: about **$13**.

## Questions cost more than documents
at: the question path costs far more than the document path
A full re-index costs about **four hours of questions**. So first look at chunks sent, instruction length and caching. The re-index is cheap in money, not in **time and allowance**.

## What to watch
at: If it rises from 1.3 to 2.5 cents
- **Cost per question** daily: a rise from 1.3 to 2.5 cents means chunks, instructions or model changed.
- **Cost per day** with budget alerts (say $3,000), same-day alert above about $156.
- **Cost per team**, weekly.

## The looping tool
at: A tool that calls the pipeline in a loop
A looping tool can send **20,000 questions overnight**: about $260 for nothing useful. It is a cost and a security signal, and **most worth an alert**.

## Weekly quality
at: no-answer rate (say 8%, investigate above 12%)
No-answer rate (say 8%, investigate above **12%**), answers with a citation (say 97%), thumbs-down share, and the **top 20 no-answer topics**, sent to content owners.

## Questions for the team
at: do we know today what one question costs?
Do we know what one question costs? Who would notice if **daily cost doubled**, and how soon? Who receives the list of **unanswered topics**?
