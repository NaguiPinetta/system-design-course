# Lesson 4.1 · Content delivery networks

**Covers:** what a content delivery network (CDN) is, why distance matters, pull and push CDNs, what can and cannot be cached at the edge, and the time to live trade-off. **Does not cover:** caching inside our own system, such as caching answers or search results (Module 6), or how DNS sends a person to a nearby server (Lesson 1.6 covers DNS itself).

## 1 · The idea

Say your company has offices on three continents, and everyone opens the same chat app to ask the knowledge pipeline a question. The app is a bundle of files: a page, some scripts, a stylesheet, a logo, fonts. If those files live on one server in one city, a person on the other side of the world waits for every file to cross an ocean. Lesson 1.1 put a round trip between continents at roughly a hundred to a hundred and fifty milliseconds, and loading an app takes many round trips.

A **content delivery network (CDN)** fixes this by keeping copies of those files on many servers spread around the world, close to the people who use them. These servers are called **edge servers**, because they sit at the edge of the network, near the people. Your own server, which holds the original files, is called the **origin**. When a person opens the app, DNS sends them to a nearby edge server, and the files come from a few streets away instead of from another continent.

There are two ways to get files onto the edge.

![In a pull CDN the edge fetches on first request; in a push CDN you upload ahead of time](../../.gitbook/assets/diagrams/m04-cdn-push-pull.png)

*Pull fills the edge on demand. Push fills it before anyone asks.*

- **Pull CDN.** The edge starts empty. The first time someone asks for a file, the edge does not have it (a **cache miss**), so it fetches it from the origin, passes it on, and keeps a copy. The next person nearby gets the copy straight from the edge (a **cache hit**). Each copy is kept for a set time, its **time to live (TTL)**, after which the edge checks with the origin again. Pull is simple to run: you point the CDN at your origin and it fills itself.
- **Push CDN.** You upload files to the CDN yourself, usually as part of every release. Nothing waits for a first visitor, and you decide exactly what is on the edge and when it changes. The cost is work: you must upload every change and remove old files, and you pay to store files nobody may ask for.

Pull suits most sites, where many files are requested often and a slow first request is acceptable. Push suits a small set of large files that change rarely and on a schedule, where you want full control.

**What can be cached at the edge, and what cannot.** A CDN works because the same file is useful to many people. That is true for:

- the chat app's page, scripts, styles, fonts and images;
- public documents, if your pipeline links to any (a product manual, say);
- downloads, such as an exported report that many people open.

It is not true for most of what a knowledge pipeline produces. An answer is generated for one question, from one person, filtered by what that person is allowed to see. The next person's question is different, and even the same question may get a different answer for someone with different access. Those responses pass straight through the edge to the origin. Caching them at the edge would be at best useless and at worst a leak: one person's answer served to someone else.

**The TTL trade-off.** A long TTL (a week) means more cache hits and less load on the origin, but a fix takes up to a week to reach everyone unless you clear the cache by hand. A short TTL (a minute) means changes spread quickly, at the cost of more trips to the origin. A common trick is to put a version in each file's name, such as `app.v42.js`. A new release uses new names, so the files can carry a very long TTL: nobody ever needs the old file to change.

## 2 · Why it matters

- **Distance is latency you cannot code away.** Light in a cable takes time. If people are far from your server, the only fix is to put copies nearer to them.
- **It takes load off your origin.** Every file served from the edge is a request your own servers never see. For a busy chat app, that can be most of the requests by count.
- **It absorbs bursts.** When everyone opens the app at nine in the morning, the CDN takes the rush for the static files.
- **It can be a security risk if misused.** Caching anything personal at a shared edge is a classic mistake. Knowing what must never be cached is part of the design.

## 3 · In our pipeline

- **Good candidates for the edge:** the chat app's files, help pages, and any public documents the pipeline links to in its answers.
- **Not candidates:** answers, search results, anything filtered by who is asking, and anything behind a sign-in. These go to the origin every time. If answers ever need caching, that happens inside our system, where access rules can be checked (Module 6).
- **So a CDN helps less than you might hope.** For a knowledge pipeline, most of the time a person waits is the model writing the answer (Lesson 2.2), and the CDN does nothing for that. It makes the app open fast; it does not make answers come back faster.
- **If the pipeline is used only inside one office or one region,** a CDN may not be worth it at all. If people are spread across continents, it is a cheap way to make the app feel quick.

Questions to bring to the team:

- Where are the people who use the pipeline? One city, one region, or worldwide?
- Which responses are the same for everyone, and which depend on who is asking?
- How quickly must a fix to the chat app reach everyone?

## 4 · Try it

Use your browser's developer tools (in most browsers, right-click a page, choose **Inspect**, then the **Network** tab). About 10 minutes.

1. Open any large public website and reload the page with the Network tab open.
2. Click on an image or script file in the list and look at its **response headers**. Look for headers with names like `age`, `cache-control`, `x-cache` or `cf-cache-status`.
3. Find a value like `max-age=31536000` in `cache-control`. Divide by 86,400 to turn seconds into days.
4. Now click on the main page request, or on a request that returns personal data (anything after signing in). Compare its `cache-control` header.

**What you should see:** static files often carry a long `max-age` (31,536,000 seconds is one year) and a header showing a cache hit, often with versioned file names. Personal or signed-in responses usually say `private` or `no-store`, which tells shared caches such as a CDN not to keep them.

## 5 · Check yourself

1. What is an edge server? **A CDN server close to the people using it, which keeps copies of files from the origin.**
2. What is the difference between a pull CDN and a push CDN? **A pull CDN fetches a file from the origin the first time someone asks and keeps it; a push CDN is filled by you uploading files ahead of time.**
3. Why are most answers from a knowledge pipeline not cacheable at the edge? **Each answer is generated for one question and one person's access rights, so it is rarely reused and could leak if served to someone else.**
4. What does a long TTL cost you? **Changes take longer to reach everyone, unless you clear the cache or use versioned file names.**
5. Does a CDN make the model write answers faster? **No. It speeds up the files that load the app, not the work done at the origin.**

## 6 · Design note

In section 5 of your design document, list what the pipeline serves that is the same for everyone (candidates for a CDN) and what depends on who is asking (never cached at the edge). Then write one sentence on whether a CDN is worth it for us, based on where the people who use it are.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Content Delivery Networks", "Push CDNs" and "Pull CDNs" nodes.
- Donne Martin, *The System Design Primer*: "Content delivery network", with push and pull CDNs.
- Microsoft Azure Architecture Center: "Static Content Hosting" pattern, and the best-practice guidance on caching.
- MDN Web Docs: the `Cache-Control` HTTP header.

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Picture a company with offices on three continents. Everyone opens the same chat app to ask the knowledge pipeline a question.

That app is a bundle of files. A page, some scripts, a stylesheet, a logo, a few fonts. Now imagine all of those files live on one server, in one city. Someone on the other side of the world has to wait for every single file to cross an ocean. In module one we saw that a round trip between continents takes something like a hundred to a hundred and fifty milliseconds. And loading an app takes many round trips.

[ pause ]

A content delivery network, or CDN, fixes this. It keeps copies of your files on many servers, spread around the world, close to the people who use them. Those servers are called edge servers, because they sit at the edge of the network, near the people. Your own server, the one with the original files, is called the origin.

When someone opens the app, DNS sends them to a nearby edge server. The files come from down the street instead of from another continent.

There are two ways to get files onto the edge.

The first is called pull. The edge starts empty. The first time someone asks for a file, the edge doesn't have it. That's called a cache miss. So it fetches the file from the origin, passes it on, and keeps a copy. The next person nearby gets the copy straight from the edge. That's a cache hit. Each copy is kept for a set time, called its time to live. After that, the edge checks with the origin again.

Pull is easy to run. You point the CDN at your origin, and it fills itself.

The second way is push. Here, you upload the files to the CDN yourself, usually every time you release a new version. Nobody waits for a first fetch. You decide exactly what is on the edge, and when it changes. The cost is work. You have to upload every change, remove old files, and pay to store files nobody may ever ask for.

So pull suits most sites. Push suits a small set of big files that change rarely, on a schedule.

[ pause ]

Now the honest part. A CDN works because the same file is useful to many people. The chat app's files, yes. Public documents, yes. A report that lots of people download, yes.

But most of what a knowledge pipeline produces is not like that. An answer is written for one question, from one person, filtered by what that person is allowed to see. The next question is different. Even the same question might get a different answer for someone with different access.

So those responses pass straight through the edge, to the origin, every time. Caching them at the edge would be useless at best. At worst, it's a leak. One person's answer, served to somebody else.

That's worth saying clearly. For our pipeline, most of the waiting is the model writing the answer. A CDN does nothing for that. It makes the app open quickly. It does not make answers come back faster.

[ pause ]

One more trade-off: the time to live. A long time to live, say a week, means more cache hits and less work for the origin. But a fix can take a week to reach everyone. A short one, say a minute, spreads changes quickly, but sends more requests back to the origin.

A common trick is to put a version number in each file's name. App version forty-two, app version forty-three. A new release uses new names, so the old files never need to change, and they can be cached for a very long time.

If you want to see this for yourself, open your browser's developer tools on any big website, and look at the headers on an image or a script. You'll often see a cache time of a whole year. Divide that number of seconds by the seconds in a day, and you'll see it. Then look at a page that shows something personal. It will usually say private, or no store. That's the site telling every shared cache: don't keep this.

For your design document, make two lists. What we serve that is the same for everyone. And what depends on who is asking. Only the first list belongs at the edge. Then decide whether a CDN is worth it for us at all, based on where our people are. If everyone sits in one region, it may not be.

Next, we move from the edge to the front door of our own system, and meet the load balancer.

</details>
