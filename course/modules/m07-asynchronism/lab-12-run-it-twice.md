# Lab 12 · Run it twice

**Kind:** simulator, with an optional build by an AI coding agent. **Time:** about 40 minutes (plus about 20
minutes for the optional build). **No code to write, no installation for the main path.**

## Goal
Make ingestion idempotent and see why it matters. A worker processes a batch of example documents from a queue
that delivers at least once: it may crash halfway, and some messages arrive twice. Count duplicate, old and
missing chunks in the index with idempotency off and on, with and without retries, and when the whole batch is
run again.

## Open the lab
Open the interactive lab page: **Lab 12 · Run it twice** (single offline page,
`labs/lab-12-run-it-twice/index.html` in the course repository; a hosted link will be added here).

The page shows six example documents (21 chunks in all), the queue of messages, the worker and the stage it is
at (take message, hash and check, write chunks, write record, acknowledge), the index as one row of chunk tiles
per document, the processed record, and a log. With idempotency **on**, the worker computes each document's
content hash, skips documents already in the processed record with that hash, writes chunks with an upsert keyed
on document and chunk number, and writes the processed record after the chunks. With it **off**, it adds every
chunk as a new row and keeps no record. Everything is deterministic: the same settings and buttons give the same
result every time.

## Steps
1. **Off, with a crash.** Keep the defaults (idempotency **Off**, retry **On**, planned crash midway through
   document 4, no duplicate deliveries). Press **Run** and watch, or **Skip to the end**. Read the five counters
   and look at document 4's row.
2. **Run it twice.** Press **Send the whole batch again**, then **Skip to the end**. Read the counters.
3. **An edit.** Press **Edit document 3**, then **Skip to the end**. Look at document 3's row.
4. **On.** Press **Start again (empty index)**, set idempotency to **On**, and repeat steps 1 to 3. Watch the log
   and the processed record as you go.
5. **Duplicate deliveries.** Set duplicate deliveries to **Yes**, press **Send the whole batch again** and
   **Skip to the end**. Then press **Start again**, set idempotency **Off** and planned crash **None** (keep
   duplicate deliveries on), and press **Skip to the end**.
6. **No retry.** Press **Start again**, set idempotency **On**, retry **Off** and planned crash back to
   **Midway through document 4**, and press **Skip to the end**. Look at document 4.
7. **Crash it yourself.** Press **Start again**, set retry **On**, planned crash **None**, press **Run**, and
   press **Crash now** while the worker is writing chunks. Try it once with idempotency off and once with it on.

## What you should see
With idempotency **off**, the crash midway through document 4 leaves **2 duplicate chunks**: its first two chunks
were written, the message came back, and the retry wrote all four again as new rows. Sending the batch again adds
a second copy of every chunk, **23 duplicates** in all (44 chunks for 21 passages). The edit adds document 3's
new version next to the old one: **old-version chunks** appear, text that is no longer true but can still be
found. With idempotency **on**, the retry overwrites document 4's first two chunks instead of adding them, the
second batch is skipped document by document ("already in the processed record"), and the edit replaces
document 3's chunks and removes the one the shorter version no longer has: always **21 chunks, 0 duplicates, 0
old** (20 after the edit). Duplicate deliveries add 5 duplicate chunks when off (documents 2 and 5 written
twice) and are skipped when on. With retry **off**, document 4 stays half indexed: **2 missing chunks**, even with
idempotency on. Idempotency makes repeating safe; retries make sure the work is finished. You need both.

## Check yourself
1. Why did one crash create exactly 2 duplicates with idempotency off? **Two chunks of document 4 were written
   before the crash; the retry wrote all four again as new rows.**
2. With idempotency on, why did the second batch change nothing? **Each document's hash was already in the
   processed record, so the worker skipped it and only acknowledged the message.**
3. What did the upsert do on the retry of document 4? **It replaced chunks 1 and 2, which already existed under
   the same key, instead of adding new copies.**
4. What would go wrong if the processed record were written before the chunks? **A crash in between would leave
   a "done" record for a half-indexed document, and the retry would skip it.**
5. Why did document 4 stay incomplete with retry off, even with idempotency on? **Nothing tried again after the
   crash; idempotency only makes a repeat harmless, it does not cause one.**

## Optional: build it with an AI coding agent
You can see the same behaviour in a real, tiny program, built and run by an AI coding agent such as Claude Code.
**You do not write any code.** You paste a prompt, the agent writes and runs a short script on your computer,
and you check what it shows. Use a computer where you are allowed to run such an agent, and a new, empty folder.
The script only reads text files in that folder and writes small files next to them; nothing leaves your
computer.

Paste this prompt into the agent, started in the empty folder:

> Build a tiny local ingestion demo in this folder, in Python with only the standard library, so I can see
> idempotent processing. I am not a developer: explain each step in plain English and run everything yourself.
>
> 1. Create a subfolder `docs/` with 5 short text files (made-up internal help pages, 3 to 6 paragraphs each).
> 2. Write `ingest.py` that, for each file in `docs/`: computes a SHA-256 hash of its text; looks the file up
>    in a processed record `processed.json` (file name → hash); skips it if the hash matches; otherwise splits
>    it into chunks (one per paragraph) and writes them to `index.json` with an upsert keyed on file name plus
>    chunk number, removes chunks of that file with higher numbers than it now has, and only then updates
>    `processed.json`. Print one line per file: processed, skipped or updated, and the chunk count.
> 3. Add a flag `--no-idempotency` that instead appends every chunk as a new entry and ignores the record.
> 4. Add a flag `--crash-after N` that stops the program on purpose after writing N chunks, before updating
>    the processed record for that file.
> 5. Then run, and show me the totals after each run (chunks in the index, unique file-and-chunk keys,
>    duplicates): (a) a normal run; (b) the same run again; (c) edit one file by adding a paragraph and run
>    again; (d) start over with a crash after 7 chunks, then run again normally; (e) start over and repeat
>    (a), (b) and (d) with `--no-idempotency`.
> 6. Finish with a table of the totals for every run, and a short plain-English summary of what happened.

**What to check in the result:**

- The table shows the same chunk count after run (a) and run (b), with 0 duplicates, and the second run reports
  every file as skipped.
- After the edit, only the edited file is reported as updated, and its chunk count grows by one, with no
  duplicates.
- After the crash and the normal re-run, the totals match a clean run: no duplicates, nothing missing.
- With `--no-idempotency`, run (b) doubles the chunk count and the crash run leaves duplicates.
- In `ingest.py`, the processed record is updated **after** the chunks are written for a file. Ask the agent to
  point to the line if it is not obvious. If any check fails, tell the agent which one and ask it to fix and
  rerun; that conversation is part of the exercise.
