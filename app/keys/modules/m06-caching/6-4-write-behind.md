# Key points · 6.4 Write-behind

## What this lesson covers
at: the write-behind pattern (also called write-back)
The **write-behind** pattern, why it makes writes fast, **how much can be lost** if the cache fails before saving, and which pipeline data can, and cannot, accept that risk.

## The café notepad
at: Think of a busy café that takes orders on a notepad
The cashier says "got it" at once; pages are typed into the accounts later. Lose the notepad first, and those orders vanish, though every customer heard **"got it"**.

## Write-behind
at: The application writes to the cache and gets its "OK" straight away.
The application gets its **OK straight away**. The cache saves to the database **later**, in the background, often in batches.

![Write-behind confirms once the cache has the change and saves to the database later](../../.gitbook/assets/diagrams/m06-write-patterns.png)

## Step by step
at: The cache confirms at once. The writer moves on.
Write to the cache; it confirms at once; later it sends waiting changes together. Write-through waited for **both** saves; write-behind waits only for **the fast one**.

## What it does well
at: The writer waits only for memory, never for the database.
**Very fast writes**: memory only. **Bursts are absorbed**: a thousand changes in a second pass on at the database's pace. **Batches are cheaper**, and a value changed ten times is saved once.

## Losing writes
at: Between step 2 and step 3, the only copy of the change
Until the save, the **only copy** is in the cache's memory. If it crashes, restarts or is replaced then, those changes are **gone**, though every writer was told OK.

## How much can be lost
at: writes per second × seconds between saves
Loss = **writes per second × seconds between saves**. 50 a second, saved every 30 seconds: up to **1,500** confirmed writes at risk. Shorter intervals, disk logs or copies shrink the risk; **none makes it zero**.

## Database behind, errors harder
at: Anything that reads the database directly
Direct readers see old data: **eventual consistency** by design. A rejected change can't be reported to a writer long gone. Out-of-order saves let an **older value overwrite a newer one**.

## Most complex pattern
at: Write-behind needs a background process, retries
It needs a background process, retries, monitoring of what's waiting, and a crash plan: the **most complex** of the four patterns.

## A durable queue instead
at: instead of keeping waiting changes in a cache's memory
A **durable queue** stores waiting changes safely for a worker to save later. It keeps most of the speed and removes most of the risk: often the **better tool**.

## OK is a promise
at: With write-behind, "OK" means "the cache has it"
"OK" means **"the cache has it"**, not "it is saved". The loss is **silent**: no error, the writes just aren't there.

## A deliberate choice
at: It is a deliberate choice, not a default.
It saves the database much work for **high-volume** data where losing seconds is fine. Use it only when you can name the **data, the window**, and why losing it is acceptable.

## The 30-second test
at: if the last 30 seconds of changes vanished
Ask: **if the last 30 seconds vanished, would anyone be harmed?** Safe: **usage counters**, **"last used" times**, and possibly **answer feedback**, unless it feeds something stricter.

## What must not use it
at: If "remove this person from Finance" sits in a cache
- **Permission changes:** a lost removal keeps access.
- **Deletions and takedowns.**
- **Ingestion progress:** skips or double work.
- **Audit records.**

Use **write-through** or a **durable queue**.

## Questions for the team
at: Which data does the pipeline write at high volume?
What do we write at high volume? How much of each could be lost harmlessly? Is anything already confirmed **before it's saved**, without anyone deciding it?
