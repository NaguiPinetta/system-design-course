# Monitoring plan

One row per signal, in seven sections. It answers: **how will we know the pipeline is working, fast, useful,
fresh, safe and affordable, and who acts when it is not?** Copy it into section 9 of your design document
(monitoring) and fill one row for each signal you will measure. Method and reasoning:
[Module 9](../modules/m09-monitoring/README.md). Practice: [Lab 14](../modules/m09-monitoring/lab-14-dashboard-and-alerts.md).

Every target and threshold below is an **example proposal** for a generic knowledge pipeline (using the
[estimation sheet](estimation-sheet.md)'s worked example), not a fact about any real pipeline. Replace each with a
number derived from a requirement, an agreed SLO or a measured baseline, and write which.

## How to fill a row

| Column | What to write |
|---|---|
| Signal | What is measured, precisely enough that two people would compute the same number |
| Why | What goes wrong for people if this signal is bad |
| Where measured | The part of the pipeline, or the check, that produces it |
| Target or threshold | The proposal, its time window, and what it is based on (requirement, SLO, baseline) |
| Dashboard | Overview (for everyone) or working (for the people who fix that part) |
| Alert, who acts | No, ticket or page; and the named role that acts. Pages only for symptoms people feel that need action now |
| Review | How often someone looks at it on purpose (daily, weekly, monthly) |

## 1 · Health and availability (Lesson [9.1](../modules/m09-monitoring/9-1-health-and-availability-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| Questions answered without error, % | People get answers | Question service, real traffic | SLO 99.5% over 30 days; alert below 99% for 10 min | Overview | Page, on-call person | Weekly, with error budget |
| Known-question synthetic check | Sign-in, search, permissions, model and citations work end to end | Synthetic checker, every minute | 3 failures in a row | Overview | Page, on-call person | Weekly |
| "Ready" endpoints of each part | Shows which part is unhealthy | Each part's health endpoint | Not ready for 2 min | Working | No (diagnosis) | When paged |
| Model provider failures and slow calls | Separates their outage from ours | Question service, per call | Baseline; trend only | Working | No | Monthly |

## 2 · Performance (Lesson [9.2](../modules/m09-monitoring/9-2-performance-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| p95 whole answer | People give up on slow answers | Question service | Requirement under 8 s; alert above 8 s for 10 min | Overview | Page, on-call person | Weekly |
| p95 time to first words | People judge speed by when words start | Question service, model step | Under 2 s | Overview | No | Weekly |
| p95 per step (access, embed, search, fetch, model) | Points to the slow step | Each step, from traces | Baseline per step | Working | No (diagnosis) | When paged |
| Model tokens per minute against allowance, % | Saturation of the slowest, most limited part | Question service | Ticket above 80% at the busy hour on 3 days | Working | Ticket, pipeline team | Monthly |
| Cache hit rate (if a cache exists) | A drop raises latency and cost | Cache | Baseline; trend only | Working | No | Monthly |

## 3 · Quality (Lessons [9.1](../modules/m09-monitoring/9-1-health-and-availability-monitoring.md) and [9.4](../modules/m09-monitoring/9-4-usage-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| Retrieval hit rate on a test set | Search finds the right documents | Synthetic test set, hourly | At least 85%; ticket below 80% for 2 runs | Overview | Ticket, pipeline team | Weekly |
| "No answer" rate | Content missing, search worse, or a source stopped | Question service | Baseline about 8%; ticket above 12% for a day | Overview | Ticket, pipeline team | Weekly, with topics |
| Answers with at least one citation, % | Answers people can check | Answer check | At least 95% | Overview | Ticket below 90% for a day | Weekly |
| Thumbs-down share of rated answers | People's own judgement | Chat app | Trend; read the comments | Overview | No | Weekly |
| Top unanswered topics | Tells content owners what to write | Question service, grouped by source or topic | Top 20 | Working | No; sent to content owners | Monthly |

## 4 · Freshness (Lessons [9.1](../modules/m09-monitoring/9-1-health-and-availability-monitoring.md) and [9.2](../modules/m09-monitoring/9-2-performance-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| Canary document lag | Time from a change to searchable, end to end | Canary check, hourly | Requirement under 1 h; ticket above 2 h | Overview | Ticket, pipeline team (page if the requirement is strict) | Weekly |
| Age of the oldest job | How stale search is right now | Job queue | Under 1 h outside planned imports | Working | No (the canary alerts) | When paged |
| Jobs finished against jobs arriving, per minute | Is the document path keeping up | Workers and queue | Finished ≥ arriving over an hour | Working | No | Weekly |
| Dead-letter messages | Documents that failed for good | Dead-letter queue | Above zero | Working | Ticket, pipeline team | Daily |
| Changes detected per source per day | A source that goes quiet may have stopped being collected | Collect step | Zero for a day on a normally busy source | Working | Ticket, pipeline team | Weekly |

## 5 · Security (Lesson [9.3](../modules/m09-monitoring/9-3-security-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| Answers citing a document the person may not see | Canary for the whole permission system | Answer check | Always zero; any is an incident | Overview | Page, security contact and on-call | Every case |
| Permission denials, % of searches | A jump or a drop to zero means a broken rule or probing | Access check, search filter | Outside the usual band for 1 h | Working | Ticket, security contact | Weekly |
| Failed sign-ins | Password guessing or stolen-password lists | Sign-in | Burst on one account, or across many | Working | Message, security contact | Weekly |
| Questions per account per hour | Bulk extraction, looping tools (a cost risk too) | Question service | Above 10 times the usual for that account for 1 h | Working | Page, security contact | Weekly |
| Injection-like questions and flagged documents | Misuse through text in questions or documents | Question service; ingestion | Trend; review flagged documents | Working | No; flagged documents held for review | Weekly |
| Audit log complete and protected | Answer "who saw what, when" after an incident | Audit log | Written for every question and admin change; kept for an agreed time | None | No | Quarterly test |

## 6 · Usage (Lesson [9.4](../modules/m09-monitoring/9-4-usage-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| Weekly active people, against people who could use it | Is it being adopted | Question service | Trend | Overview | No | Monthly |
| Return rate (last week's people back this week) | Do people find it worth coming back | Question service | Trend | Overview | No | Monthly |
| Questions per day, per team and per tool account | Who uses it, for what | Question service | Trend | Working | No | Monthly |

## 7 · Cost (Lesson [9.4](../modules/m09-monitoring/9-4-usage-monitoring.md))

| Signal | Why | Where measured | Target or threshold (proposal) | Dashboard | Alert, who acts | Review |
|---|---|---|---|---|---|---|
| Model tokens and cost per question | Shows design changes that raise cost | Question service | Baseline about 1.3 cents; ticket if up 50% for a day | Working | Ticket, pipeline team | Weekly |
| Cost today against usual | Catches spikes, such as a looping tool, the same day | Question service and provider usage | Above 2 times the usual by midday | Overview | Message, pipeline team lead | Daily |
| Cost this month against budget | Stay within budget | Provider usage | 50%, 80% and 100% of the monthly budget | Overview | Message, budget owner | Monthly |
| Cost per team and per tool account | Puts a name next to a spike | Question service | Trend | Working | No | Monthly |
| Embedding cost per document and per full re-index | Plans re-indexing and model changes | Workers | Example: about $13 per full re-index | Working | No | Before each re-index |

## Checks before a review

1. All seven sections have at least one row, and quality, freshness and cost are not empty.
2. Every threshold says where it came from (a requirement, an SLO or a measured baseline) and is marked as a
   proposal until agreed.
3. Pages are few (about five to eight at most) and every page is a symptom people feel, or a risk that grows by the
   minute (a runaway account), that needs action now.
   Causes such as processor, memory and queue length are on working dashboards, not pages.
4. Every alert has a named role that acts and a one-line note on what to check first.
5. One correlation ID follows each question across every part, and each job carries a document ID.
6. No passwords, tokens, keys or full personal records are written to any log; the audit log has a keeper and a
   retention period.
7. Test accounts, test documents and synthetic checks are excluded from usage and cost numbers.
