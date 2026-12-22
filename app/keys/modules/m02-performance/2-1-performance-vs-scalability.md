# Key points · 2.1 Performance vs scalability

## What this lesson covers
at: what performance and scalability each mean
What **performance** and **scalability** mean, how to tell their problems apart, scaling up versus out, and why a fast system may not scale.

## Two different questions
at: how well does the system handle one piece of work?
**Performance**: how well does it handle one piece of work? **Scalability**: what happens to performance as work grows, and at what cost?

## A simple test
at: If the system is **slow for a single user**
Slow for **a single user**, with nothing else going on: a performance problem. Fast for one but **slow under load**: a scalability problem.

## The bakery
at: Think of a small bakery with one excellent baker.
One loaf takes 40 minutes: performance. A holiday queue to the street: scalability. A better oven helps both days a little; a **second baker** helps the holiday a lot.

## Bigger machine or more machines
at: use a bigger machine. More processor cores, more memory
**Scale up**: a bigger machine. Simple, but machines only get so big, and one can fail. **Scale out**: more machines sharing work. No ceiling in principle, but the work must be **splittable**.

## Work that grows faster than data
at: A design can be quick at small sizes and fall apart at large ones.
Comparing every document with every other: 1,000 documents is half a million comparisons, instant. 1,000,000 is half a trillion, hopeless. Its **work grows much faster than its data**.

## Some work does not split
at: Scaling out only helps with the parts of the work
Adding machines doesn't speed up steps that must run **in strict order**. A design that scales keeps those steps **small and rare**.

## Cost is part of scaling
at: is only half the question
Ask "for how much?" too. Cost growing **in step with load** is usually fine. Cost growing **much faster than load** is a warning sign, even if it keeps up.

## Why the difference matters
at: It points you at the right fix.
- More machines rarely fix a **performance** problem.
- Ask vendors about **your data size and peak**, and cost.
- Work that outgrows data is easy to spot on paper.
- **Scaling up** is a respectable first answer.

## Two paths, two pressures
at: is mostly about **performance**
The **question path** is mostly performance: the answer step often takes seconds. The **document path** is mostly scalability, but each document can be processed independently, so it **can scale out**.

## Questions for the team
at: is it slow for one person, or slow when many use it?
Slow for one person or for many? Does any step **compare everything with everything**? If documents grew **tenfold**, which part would change first?
