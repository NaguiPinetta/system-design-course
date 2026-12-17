# Key points · 4.1 Content delivery networks

## What this lesson covers
at: what a content delivery network (CDN) is, why distance matters
What a **CDN** is, why distance matters, pull and push CDNs, what can and cannot be cached at the edge, and the **time to live** trade-off.

## Files that cross an ocean
at: Say your company has offices on three continents
The chat app is a bundle of files. If they live on one server in one city, people far away wait for every file to cross an ocean: 100 to 150 ms per round trip, many round trips.

## Edge and origin
at: fixes this by keeping copies of those files on many servers
A **CDN** keeps copies on **edge servers** near people. Your own server, with the originals, is the **origin**. DNS sends each person to a nearby edge.

## Two ways to fill the edge
at: There are two ways to get files onto the edge.
**Pull** fills the edge on demand, when someone first asks. **Push** fills it before anyone asks, when you upload files ahead of time.

![In a pull CDN the edge fetches on first request; in a push CDN you upload ahead of time](../../.gitbook/assets/diagrams/m04-cdn-push-pull.png)

## Pull CDN
at: The edge starts empty. The first time someone asks
The edge starts empty. A **cache miss** fetches from the origin and keeps a copy; the next person gets a **cache hit**. Each copy lives for its **TTL**. Simple to run: it fills itself.

## Push CDN
at: You upload files to the CDN yourself
You upload files yourself, usually with every release. Nothing waits for a first visitor and you control what is there. The cost: uploading every change, removing old files, storing unrequested files.

## Which to choose
at: Pull suits most sites, where many files are requested often
**Pull** suits most sites, where a slow first request is fine. **Push** suits a few large files that change rarely and on a schedule.

## What the edge can hold
at: A CDN works because the same file is useful to many people.
A CDN works because the **same file is useful to many people**: the chat app's page, scripts, styles, fonts and images, public documents and widely opened downloads.

## Answers never go to the edge
at: It is not true for most of what a knowledge pipeline produces.
An answer is for one person, filtered by their access. It passes straight to the origin. Caching it at the edge is useless at best and **a leak** at worst.

## The TTL trade-off
at: A long TTL (a week) means more cache hits
**Long TTL:** more hits, less origin load, but a fix takes up to a week. **Short TTL:** quick changes, more origin trips. Versioned names like `app.v42.js` allow a very long TTL.

## Distance, load and bursts
at: Distance is latency you cannot code away.
Distance is **latency you cannot code away**: only nearer copies fix it. Every edge hit is a request your servers never see, and the CDN takes the nine o'clock rush.

## Never cache anything personal
at: It can be a security risk if misused.
Caching anything **personal** at a shared edge is a classic mistake. Knowing what must never be cached is part of the design.

## Edge candidates in our pipeline
at: Good candidates for the edge:
**Edge:** the chat app's files, help pages, public documents. **Not:** answers, search results, anything filtered by who asks or behind a sign-in. Answer caching happens inside our system.

## A CDN helps less than hoped
at: So a CDN helps less than you might hope.
Most waiting is the model writing the answer, and a CDN does nothing for that. It makes **the app open fast**. One office or region: maybe not worth it. Worldwide: a cheap win.

## Questions for the team
at: Where are the people who use the pipeline?
Where are our users: one city, one region or worldwide? Which responses are the same for everyone? How quickly must a chat app fix reach everyone?
