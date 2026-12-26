# Call map

One row per call between parts of the system, including calls to outside services. It answers: who calls
whom, over what, how long may it take, and what happens when it fails. Started in Module 1; Modules 7, 8 and 12
add columns.

## Columns
| Column | What to write |
|---|---|
| Caller → callee | Both by name (Lesson 1.6). Mark outside services with their owner. |
| Sends / gets back | In a few words: "question + identity / top 10 chunks". |
| Style | REST, RPC, gRPC, GraphQL, queue, streaming (Lesson 1.5). |
| Sync or async | Does the caller wait? (Lesson 1.2) |
| Path | Question (a person waits) or document (background). |
| Typical time | Measured, or "unknown". Never a guess presented as a measurement. |
| Timeout | When the caller gives up (Lesson 1.4). |
| On 4xx / 429 / 5xx | What the caller does for each family (Lesson 1.3). |
| Limits | Rate limits or quotas of the callee, with a link to where they are documented. |
| Assumptions | Anything in the row not yet confirmed. |

## Template
| Caller → callee | Sends / gets back | Style | Sync | Path | Typical time | Timeout | On 4xx / 429 / 5xx | Limits | Assumptions |
|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | |

## Checks before a review
1. Walk a document from source to index, and a question from person to answer, using only the rows.
2. Add up timeouts and retries on the question path; the total must fit the answer-time requirement.
3. No retries on 4xx except 429; retries on 429 and 5xx use growing delays and a limit.
4. Every outside callee has an owner and a link to its limits.
5. Every call has a timeout.
