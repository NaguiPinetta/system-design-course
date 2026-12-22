# Key points · 8.1 Busy database and busy front end

## What this lesson covers
at: what a performance antipattern is, the busy database
What a **performance antipattern** is, plus the busy database and the busy front end: symptoms, causes, how to spot them in a design, and how to fix them.

## The overloaded head chef
at: A busy restaurant has one head chef.
The owner sends the head chef everything: potatoes, napkins, the till. Each job is small, but together they leave no time for the job only she can do. The fix is not a faster chef.

## What an antipattern is
at: is a common way of building something that looks reasonable
An **antipattern** looks reasonable, often works at first, and causes trouble later. A **performance antipattern** makes a system slow or unstable as load grows. This module covers ten, two per lesson.

## Busy database: the symptoms
at: The database is asked to do work that is not storing
A **busy database** does work beyond storing, finding or protecting data: reformatting, big reports, scores. Its processor stays busy, and simple lookups and unrelated parts all slow down together.

## Why it hurts, and the fix
at: a database is usually the hardest part to scale out
A database is the **hardest part to scale out**; every extra job competes with lookups. Let it store, filter, sort and use indexes. Move formatting and scoring to a service. Run heavy reports on a read-only copy or a schedule.

## Finding versus doing
at: Filtering inside the database is good
Filtering in the database is good: less data comes back. Moving all work out causes the opposite problem. Ask: is this work about **finding data**, or doing something with it once found?

## Busy front end
at: is one that does slow, heavy work itself while people wait
The **front end** answers people; here, the question service. A **busy front end** does heavy work while people wait, like turning a large file into text. When a few heavy requests run, everyone slows.

## Heavy jobs hold workers
at: each copy of the service has a limited number of workers
It's simplest to build and fast with one tester. But a heavy job holds one of a **limited number of workers**, so light requests queue. Adding copies helps little; every copy suffers the same.

## Move heavy work off the request
at: move heavy work off the request path
Accept the request, put a **job on a queue**, answer at once, and let separate workers do it. The person checks back or is told. Workers can be scaled, scheduled and limited on their own.

## The test for what moves
at: does the person need the result before they can do anything else
Generating an answer must happen while the person waits. The test: does the person **need the result** before doing anything else? If not, it doesn't belong in the request.

## Why it matters
at: Both are cheap to avoid and expensive to undo.
- **Cheap to avoid, expensive to undo.**
- They slow **everyone**, hiding the cause.
- Scaling out doesn't rescue them.
- Visible on a diagram: is each box doing the work it is there for?

## The metadata store as busy database
at: The metadata store as a busy database.
Don't make the metadata store compute who may see each chunk with a big join, or rank and format. It finds groups and labels with its indexes; the question service compares. Permission checks are never skipped, only **moved**.

## Uploads in the question service
at: Imagine a feature where a person can upload a long report
Embedding a 300-page upload in the request holds a worker for a minute; ten uploads fill the workers. Fix: store the file, **queue a job**, tell the person when it's ready. Ordinary questions are untouched.
