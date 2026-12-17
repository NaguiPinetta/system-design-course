# Key points · 2.4 Percentiles

## What this lesson covers
at: why the average latency misleads, what percentiles are
Why the **average** misleads, what **percentiles** are and how to read them, why many parts make slowness common, and writing latency requirements with percentiles.

## The average hides the spread
at: the average answer takes 2 seconds
An average of 2 seconds can mean one in ten answers takes **11 seconds**. The average hides the **spread**, and people remember the slow answer.

![A latency histogram with a long tail to the right, and the p50, p95 and p99 marks](../../.gitbook/assets/diagrams/m02-latency-distribution.png)

## Reading percentiles
at: Line up all the requests from fastest to slowest.
- **p50**, the median: the typical experience.
- **p95**: 5 in 100 were slower.
- **p99**: 1 in 100 was slower.

"p95 is 4 seconds": one request in twenty takes 4 seconds or more.

## The long tail
at: Latency distributions are rarely symmetrical.
Requests can't beat the work itself but can be much slower: queues, slow disks, retries. A hump of fast requests, then a long thin **tail**. p95 and p99 measure it.

## Many parts, more slowness
at: One question in our pipeline might touch the chat service
Five parts, each slow 1 time in 100: about **1 question in 20** hits a slow part. With 20 parts, about 1 in 5. A part's rare slowness becomes the **whole request's common slowness**.

## Requirements with percentiles
at: A good latency requirement names a percentile and a time
Name a percentile and a time: "**p50 under 3 seconds** and **p95 under 8 seconds**, measured over each hour." The p95 limits the bad days; hourly measuring catches a bad Monday morning.

## Two cautions
at: you need enough requests for a percentile to mean anything
A p99 from 50 requests is just the slowest one. And you **cannot average percentiles**; a day's p95 must come from all the requests.

## Why percentiles matter
at: A dashboard showing only the average can look healthy
- **The average flatters.**
- "Sometimes it takes forever" is a **p95 problem**.
- **Many parts multiply the tail.**
- Percentile requirements are **testable**.

## Tails in our pipeline
at: The question path is long.
Each part on the long question path adds its own tail. The **model's tail is wide**; limiting answer length is a lever on p95. Ingestion needs percentiles too, for **freshness**.
