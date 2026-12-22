# Key points · 1.7 Designing with AI: mapping who calls whom

## What this capsule covers
at: How to use an AI assistant to build and check a map of the calls
Using an assistant to build and check a **call map**: who calls whom, over what, with what **timeout** and what happens on failure.

## Give it the facts
at: A call map is only as good as the facts behind it
The assistant lacks the facts. Give it parts and where they run, known calls, **pasted documentation** of outside services, the questions for every call, and the call map table with an **assumption** column.

## A prompt that fills a table
at: Here are the parts of our pipeline and the calls we know
The prompt asks for one row per call: caller, callee, style, sync, path, timeout, on 429, on 5xx. **Only given facts**; assumptions in the last column; then list **missing calls**.

## A reply with gaps flagged
at: Retrieval → permission service
Rows for retrieval to the model provider and the collector to the wiki, each with an assumption. It flags **possibly missing** calls: a permission check and a **progress record**.

## Catch the path budget
at: sounds sensible, but three retries of a 30-second call
Three retries of a 30-second call mean a person may wait **two minutes**. The row was right alone but missed the **whole-path budget**. The invented timeouts were flagged: proposals until the team agrees.

## Check the call map
at: Every row traces to a fact you gave or a stated assumption.
- Rows trace to **facts or assumptions**.
- **Add up the question path** against the answer-time requirement.
- No retries on 4xx except 429.
- Names, not addresses.
- Both paths complete.

## The call map in the kit
at: Module 1 adds the
The **call map**: one row per call, with style, timing and failure behaviour. It becomes section 5 of the design document's appendix; later modules add columns.
