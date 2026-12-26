# Lesson 8.1 · Busy database and busy front end

**Covers:** what a performance antipattern is, the busy database (asking the database to do heavy work that belongs elsewhere) and the busy front end (doing slow, heavy work inside the service that answers people), for each the symptoms, why it happens, how to spot it in a design and how to fix it. **Does not cover:** tuning slow database queries (Lesson 5.4), queues and background jobs in detail ([Module 7](../m07-asynchronism/README.md)), or measuring the symptoms in production (Module 9).

## 1 · The idea

A busy restaurant has one head chef. The owner, proud of the chef's skill, starts sending her everything: peeling potatoes, folding napkins, counting the till at lunchtime. Each job is small. Together they leave the one person nobody else can replace with no time for the job only she can do. The fix is not a faster chef. It is giving the potatoes and the napkins to someone else.

An **antipattern** is a common way of building something that looks reasonable, often works at first, and causes trouble later. A **performance antipattern** is one that makes a system slow or unstable as load grows. This module covers ten of them, two per lesson. They repeat, so they are worth knowing by name.

This lesson's two are mirror images. Both put heavy work in the wrong place.

**Busy database.** The database is asked to do work that is not storing, finding or protecting data: reformatting text, building long reports in one go, calculating scores, joining huge tables to answer a question nobody asked often. Many databases can run small programs inside themselves (often called stored procedures), which makes this easy to do by accident.

- *Symptoms:* the database's processor is busy most of the time; simple lookups that used to be quick slow down; everything that uses the database gets slower together, even parts unrelated to the heavy job.
- *Why it happens:* putting logic next to the data feels efficient, and at first it is, because less data travels over the network. It also happens when one team owns the database and adds "just one more" calculation to it.
- *Why it hurts:* a database is usually the hardest part to scale out (Lesson 4.5). You can add copies of a service in minutes; adding processing power to a database usually means a bigger machine or a major redesign. Every unit of work you put on it is work that competes with the lookups everyone needs.
- *How to fix it:* let the database do what it is good at (store, filter, sort, use its indexes, keep data consistent) and move the rest to a service that can scale out. Formatting, scoring and assembling results belong in the service. Heavy reports can run on a read-only copy (Module 5) or on a schedule.

There is a balance here. Filtering inside the database is good: it sends back less data. Moving *all* work out of the database can create the opposite problem, fetching far too much data to process elsewhere (Lesson 8.2). The question to ask is: is this work about finding data, or about doing something with it once found?

**Busy front end.** The **front end** here means the service that receives people's requests and answers them; in our pipeline, the question service. A busy front end is one that does slow, heavy work itself while people wait: turning a large uploaded file into text, rebuilding a summary of a whole collection, sending a hundred notifications.

- *Symptoms:* response times for *everyone* rise whenever a few heavy requests are running; the service's processor or memory is high; simple requests that need almost no work are slow at the same moments as the heavy ones.
- *Why it happens:* doing the work right there in the request is the simplest thing to build and test. With one tester and a small file, it is fast. The heavy work and the light requests only start competing under real traffic.
- *Why it hurts:* each copy of the service has a limited number of workers. A heavy job holds one for seconds or minutes, so light requests queue behind it. Adding copies helps a little, but every copy suffers the same way, and you pay for capacity sized for the heavy jobs.
- *How to fix it:* move heavy work off the request path. The service accepts the request, puts a job on a queue, answers at once ("received, processing"), and a separate set of workers does the job and records the result (Module 7). The person checks back, or is told when it is ready. Workers can then be scaled, scheduled and limited on their own.

Not every slow step can move. Generating an answer must happen while the person waits, because the answer is the point. The test is: does the person need the result before they can do anything else? If not, it does not belong in the request.

## 2 · Why it matters

- **Both are cheap to avoid and expensive to undo.** Deciding where work runs costs a line in the design. Moving logic out of a database, or out of a request, once others depend on it, is a project.
- **They hurt everyone, not just the heavy request.** The slow report or the large upload is not the only victim. The whole system slows with it, which makes the cause hard to see.
- **Scaling out does not rescue them.** The database often cannot be copied easily; the busy front end gets slower in every copy.
- **They are visible on a diagram.** Ask of each box: what work does it do, and is that the work it is there for?

## 3 · In our pipeline

Two places to watch:

- **The metadata store as a busy database.** The metadata store records documents, chunks, sources and permissions. It is tempting to have it work out "which of these twenty chunks may this person see?" with a large, complex query that combines several tables on every question, or to have it rank and format the chunks too. A better split: the store finds the person's groups and the chunks' permission labels using its indexes; the question service compares them and assembles the context. If the permission rules are complex, a small dedicated permission service can own them. Checking permissions must not be skipped or loosened; the point is only where the computing happens.
- **The question service as a busy front end.** Imagine a feature where a person can upload a long report and ask about it. Version one: the question service turns the file into text, cuts it into chunks and embeds them all, while the person waits. With one 300-page file, that holds a worker for a minute. At the busy hour, ten uploads fill the workers and ordinary questions start to queue. The fix: the upload goes into shared storage, a job goes on the queue, the document workers process it, and the person is told when the file is ready to ask about. Ordinary questions are untouched.

Questions to bring to the team:

- Which calculations, if any, run inside the metadata store rather than in a service?
- Does the question service ever do work that the person does not need before their answer?
- Which heavy jobs run on a schedule, and do they use the same database as questions?

## 4 · Try it

Here are six jobs. For each, decide where it should run: **in the database**, **in the question service while the person waits**, or **as a background job**. Ten minutes.

1. Find the chunks whose source is "HR policies" and which changed this week.
2. Write the answer to a person's question using the retrieved chunks.
3. Turn a 300-page uploaded file into text and chunks.
4. Count how many questions each team asked last month, for a monthly report.
5. Remove extra spaces and page headers from the text of every chunk before it is shown.
6. Build a list of the 200 most-asked questions each night.

**What you should see:** (1) In the database: it is finding data, and the database's indexes do it best. (2) In the question service, while the person waits: the answer is what they came for. (3) A background job: the person can be told when it is ready. (4) A background job, ideally on a read-only copy of the data, so the report does not compete with questions. (5) Not in the database at query time: this is reshaping text, not finding it. Better still, do it once during ingestion so it never runs on the question path at all. (6) A background job on a schedule. If you put (5) in the database, you built a small busy database; if you put (3) in the question service, a busy front end.

## 5 · Check yourself

1. What is a performance antipattern? **A common, reasonable-looking way of building something that makes a system slow or unstable as load grows.**
2. Why is a busy database especially harmful? **The database is usually the hardest part to scale out, and every extra job on it competes with the lookups everyone depends on.**
3. Which work should stay in the database? **Storing, filtering, sorting and finding data with its indexes, and keeping it consistent; not formatting, scoring or assembling results.**
4. What is the main symptom of a busy front end? **Response times rise for everyone, including light requests, whenever a few heavy requests are running.**
5. What is the usual fix for a busy front end? **Move heavy work off the request path: accept the request, queue a job, answer at once, and let separate workers do the work.**

## 6 · Design note

In section 6 of your design document (deep dives), list every piece of heavy work in the pipeline (file conversion, re-indexing, reports, summaries). For each, write where it runs today or in the design, whether a person waits for it, and whether it shares a database or service with the question path. Mark any that a person does not need to wait for but does.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center: "Performance antipatterns for cloud applications" (overview), "Busy Database antipattern" and "Busy Front End antipattern".
- roadmap.sh, System Design roadmap: "Performance Antipatterns" section, "Busy Database" and "Busy Frontend" nodes.
- Microsoft Azure Architecture Center: "Background jobs" guidance, for moving work off the request path.

All text and examples in this lesson are original. Numbers are examples.

</details>

<details>

<summary>Video script</summary>

Picture a busy restaurant with one head chef. The owner is proud of her, so he starts sending her everything. Peeling potatoes. Folding napkins. Counting the till at lunchtime.

Each job is small. But together they leave the one person nobody can replace with no time for the job only she can do. And the fix isn't a faster chef. It's giving the potatoes to someone else.

[ pause ]

This module is about performance antipatterns. An antipattern is a common way of building something that looks reasonable, often works at first, and causes trouble later. A performance antipattern is one that makes a system slow, or unstable, as the load grows.

We'll meet ten of them, two per lesson. They're worth learning by name, because they repeat. The same few mistakes explain a lot of "it was fine in testing, and slow in real use".

Today's two are mirror images. Both put heavy work in the wrong place.

[ pause ]

The first is the busy database. That's when the database is asked to do work that isn't storing, finding, or protecting data. Reformatting text. Calculating scores. Building a giant report in one go. Many databases can run small programs inside themselves, so it's easy to do this by accident.

What does it look like? The database's processor is busy most of the time. Simple lookups that used to be quick get slow. And everything that uses the database slows down together, even parts that have nothing to do with the heavy job.

Why does it happen? Putting logic next to the data feels efficient, and at first it is. Less data travels over the network. And when one team owns the database, it's easy to add just one more calculation.

Why does it hurt? Because the database is usually the hardest part to scale out. You can add copies of a service in minutes. Adding power to a database usually means a bigger machine, or a redesign. Every job you put on it competes with the lookups everyone needs.

The fix is to let the database do what it's good at. Store, filter, sort, use its indexes, keep data consistent. Move the formatting and scoring and assembling into a service that can scale out. Run heavy reports on a read-only copy, or on a schedule.

But there's a balance. Filtering in the database is good, because it sends back less data. Move everything out, and you get the opposite problem, fetching far too much. We'll see that in the next lesson. So ask: is this work about finding data, or about doing something with it once it's found?

[ pause ]

The second is the busy front end. By front end, I mean the service that receives people's requests and answers them. In our pipeline, the question service. It's busy when it does slow, heavy work itself while people wait.

Here's how it looks. Response times go up for everyone whenever a few heavy requests are running. Even tiny requests, which need almost no work, are slow at exactly the same moments.

It happens because doing the work right there is the simplest thing to build. With one tester and one small file, it's fast. The heavy work and the light requests only start fighting under real traffic.

Each copy of the service has a limited number of workers. A heavy job holds one for seconds, or minutes. Light requests queue behind it. More copies help a little, but every copy suffers in the same way.

The fix: move heavy work off the request path. The service accepts the request, puts a job on a queue, and answers straight away. Received, processing. Separate workers do the job. The person is told when it's ready. We'll build that properly in module seven.

Not every slow step can move, though. The answer itself has to happen while the person waits. That's the point. So the test is simple. Does the person need this result before they can do anything else? If not, it doesn't belong in the request.

[ pause ]

Let's find both in our pipeline.

The metadata store could become a busy database if we ask it to work out, with one huge query on every question, which of twenty chunks this person may see, and then to rank and format them too. Better: the store finds the person's groups and the chunks' labels, quickly, with its indexes. The question service compares them and builds the context. Permission checks stay strict. Only the place where the computing happens moves.

And the question service could become a busy front end. Imagine people can upload a long report and ask about it. Version one turns the file into text and embeds it while the person waits. One three-hundred-page file holds a worker for a minute. Ten uploads at the busy hour, and ordinary questions start to queue. Version two puts the file in storage and a job on the queue. Document workers do the rest. Ordinary questions never notice.

For your design document, list every heavy job in the pipeline. Where it runs, whether anyone waits for it, and whether it shares a database with the question path.

Next: two antipatterns about how much we ask for, and how often.

</details>
