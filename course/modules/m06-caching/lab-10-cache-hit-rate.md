# Lab 10 · Cache hit rate, expiry and stale answers

**Kind:** simulator. **Time:** about 40 minutes. **No code, no installation.**

## Goal
See what decides a cache's hit rate (its size, its time to live, how concentrated the questions are), what it
saves in time and model calls, and what it costs in stale answers. Then remove the permission group from the
cache key and watch answers reach people who may not read the documents behind them.

## Open the lab
Open the interactive lab page: **Lab 10 · Cache hit rate, expiry and stale answers** (single offline page,
`labs/lab-10-cache-hit-rate/index.html` in the course repository; a hosted link will be added here).

The page simulates one example working day: 8 hours, 300 questions an hour, drawn from 1,000 different
questions about 200 documents, with a few questions asked very often and most asked rarely. People belong to
one of three example permission groups, and one document in five can be read by one group only. The question
service keeps whole answers in a cache (cache-aside, Lesson 6.2) and throws out the least recently used answer
when the cache is full. Documents change during the day; in this example, the documents people ask about most
are also edited most. The page shows the hit rate, the average answer time (example timings: 0.05 seconds for a
hit, 4 seconds for a miss), the model calls saved, the stale answers served and the permission leaks, plus the
hit rate per hour and the first and last 60 questions of the day. All numbers are examples. The random draws
come from a fixed seed, so the same settings always give the same day.

## Steps
1. **Read the defaults** (cache of 100 answers, TTL 1 hour, 10 document changes an hour, strong skew,
   invalidation off, permission group in the key on). Note the hit rate, the average answer time, the model
   calls saved and the stale answers. Look at the first 60 questions: how long before the first hit?
2. **Change the size.** Move the cache size to **no cache**, then 25, 50, 200, 400 and 800 answers. Write down
   the hit rate at each. Where does making it bigger stop helping, and why?
3. **Change the TTL.** Back at 100 answers, try 1 minute, 15 minutes, 1 hour and **never expires**. Note the
   hit rate and the stale answers each time.
4. **Change the documents.** Set the TTL back to 1 hour. Move document changes to 0, then to 60 an hour.
   Watch the stale count and the orange part of the hourly bars.
5. **Invalidate on change.** With 60 changes an hour, turn **Invalidate on document change** on. What happens to
   the stale count and to the hit rate?
6. **Take the group out of the key.** Press **Back to the defaults**, then turn **Include permission group in
   the key** off. Compare the hit rate, the average time and the **Permission leaks**. Then also turn
   invalidation on: do the leaks go away?
7. **Change the skew.** With the defaults, move the popularity skew from **mild** to **very strong**. Read the
   "ten most asked questions" line each time.

## What you should see
With the defaults, about 39% of questions are hits, the average answer time falls from 4 seconds to about 2.5,
and over 900 model calls are saved, but about 165 answers are stale. The first questions of the day are almost
all misses: the cache starts empty. Size matters until the cache holds the questions people repeat: no cache
gives 0%, 25 answers about 20%, 50 about 31%, 200 about 44%, and beyond that nothing changes, because the TTL
and the one-off questions now set the limit. A 1-minute TTL gives about 5% (answers expire before anyone asks
again); 15 minutes about 28% with about 40 stale; 1 hour about 39% with about 165 stale; never expiring only
about 42%, but over 400 stale. With no document changes nothing is stale; at 60 an hour, nearly 400 are.
Invalidation brings stale answers to zero for a small loss of hit rate (about 39% to 35% at 60 changes an
hour). Taking the group out of the key raises the hit rate to about 54% and the average time drops to about
1.9 seconds, and about 27 answers leak to people who may not read their documents. Invalidation does not fix
that: leaks remain (about 19), because the problem is the key, not the age of the answer. A mild skew gives a
hit rate of about 10%; a very strong one about 59%.

## Check yourself
1. Why did a cache bigger than 200 answers not raise the hit rate? **The cache already held every answer that
   was asked again within its TTL; the remaining misses are expiries and questions asked only once, which no
   size can help.**
2. What did a longer TTL buy, and what did it cost? **A higher hit rate, at the cost of many more stale answers,
   because entries lived on after their documents changed.**
3. Why did invalidation remove stale answers but not leaks? **Invalidation removes entries whose documents
   changed; a leak happens because the key lets people in different groups share an entry, however fresh it is.**
4. Taking the group out of the key made answers faster on average. Why is that still the wrong choice?
   **Some of those extra hits handed answers built from restricted documents to people who may not read them;
   a leak is an incident, a lower hit rate is only a cost.**
5. What does the skew experiment tell you to measure before building an answer cache? **How concentrated the
   real questions are: what share the most asked questions make up in the question log. With mild skew, an
   answer cache saves little.**
