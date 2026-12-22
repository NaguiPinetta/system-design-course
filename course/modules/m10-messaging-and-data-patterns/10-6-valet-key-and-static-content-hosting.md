# Lesson 10.6 · Valet key and static content hosting

**Covers:** the valet key (a narrow, time-limited permission to read or write one item directly in storage) and static content hosting (serve files that are the same for everyone straight from storage, usually through a CDN): the problem, the solution, when to use each, when not to, and how to spot them on a diagram. **Does not cover:** how CDNs work and how long the edge keeps files (Lesson [4.1](../m04-handling-traffic/4-1-content-delivery-networks.md)), caching inside our own system ([Module 6](../m06-caching/README.md)), or passing large files between our own workers (the claim check, Lesson [10.5](10-5-claim-check-and-asynchronous-request-reply.md)).

## 1 · The idea

When you hand your car to a hotel valet, you do not give them your full key ring. Some cars come with a special valet key: it starts the engine and opens the door, but not the boot or the glovebox. The valet can do exactly one job, and nothing more. Hotels, for their part, do not ask the manager to hand out every brochure in person; the brochures sit on a rack by the door, and anyone can take one.

Those two ideas, a narrow key for one job and a rack for what everyone may take, are this lesson's patterns.

**Valet key.**

- *The problem:* a person wants to download a 40 MB document. The simple design sends the file through your service, which reads it from storage and passes every byte on. The service does no useful work in the middle; it is an expensive pipe. Each large download holds a worker and network capacity, so a few slow everyone else down. Uploads have the same problem in reverse.
- *The solution:* the service does the part only it can do, deciding whether this person may have this file, and then steps aside. It gives the caller a **valet key**: a token, usually built into a link (often called a **signed URL** or pre-signed link), that lets the holder do one thing (read, or write) to one item (or one folder), for a short time (say five minutes). The caller then talks to the storage directly. The storage checks the key's signature and expiry, not who the person is.
- *When to use it:* large files going in or out; many downloads at once; storage that can check such keys itself (most object storage can).
- *When not to:* when the service must look at or change the content on the way, for example to remove parts the person may not see. The costs are real. **A key works for whoever holds it**: a forwarded link opens the file until it expires, so keep lifetimes short and scopes narrow. **It is hard to take back**: if a person loses access during the five minutes, the link still works. **Checks happen at issue time only**, so the permission check before issuing must be the same strict one the rest of the system uses. And the storage's own access log becomes part of your audit trail.
- *How to recognise it on a diagram:* the client has two arrows. A short one to the service ("may I have file X?"), which returns a key or link, and a second, direct one to storage, labelled with something like "signed link, read only, 5 min". No file arrow passes through the service.

**Static content hosting.**

- *The problem:* a web app is made of files that are identical for every visitor: the page skeleton, the code that runs in the browser, styles, icons, fonts. If your application servers serve them, every visit repeats the same dull work, the servers must scale for file traffic too, and every visitor waits for a distant server.
- *The solution:* put those files in storage that can serve files directly over the web (object storage usually can), and put a CDN in front so copies sit near the visitors (Lesson [4.1](../m04-handling-traffic/4-1-content-delivery-networks.md)). The application servers handle only the requests that need thinking: the API calls. Each release puts a version marker in the file names (for example `app.4f2c.js`), so edge copies can be kept for a long time, and a new release simply uses new names.
- *When to use it:* any content that is the same for everyone who may see it and changes only with a release: app code, images, public help pages.
- *When not to:* content that differs per person or needs a permission check on every read (use a valet key for that, or a normal API call); pages built fresh for each request. Costs: a second way to deploy (files to storage, code to servers), which must stay in step; caching rules to get right, or people see an old version; and when the app's files and its API live at different web addresses, the API must be set up to accept calls from the app's address (a browser rule often called **CORS**, for cross-origin resource sharing).
- *How to recognise it on a diagram:* the browser has two arrows. One goes to a CDN or storage box labelled "app files" or "static assets"; the other goes to the API or service, labelled with the real requests. Application servers have no arrow for files.

The two are cousins. Both serve files from storage rather than through your code. Static content hosting is for what anyone may read; the valet key is for what only some people may read, one item at a time.

## 2 · Why it matters

- **Files are usually most of the bytes.** Questions and answers are small; documents, app code and images are large. Moving file traffic off the services often saves the most.
- **Storage is better at it.** Object storage and CDNs are built to serve files to many people at once; your services are built to make decisions.
- **The valet key is a security decision.** It moves part of access control into a link. Done well, it is safe and simple; done carelessly (long lifetimes, wide scopes, a lighter permission check), it quietly undoes the permission model.

## 3 · In our pipeline

**Valet key: download links to source documents.** Answers cite their sources. When a person clicks a citation to open the original file, the chat app asks the question service: "may this person open document 812?" The service runs the same permission check as retrieval: the person's groups against the document's access list in the metadata store. If allowed, it returns a link to the file in object storage that is read-only, for that one file, and valid for five minutes. If not allowed, it returns "not found" rather than "forbidden", so the answer does not even confirm the file exists. The person's browser then fetches the file directly. The service never handles the 40 MB.

What to write down: the link lifetime (short, since it cannot be taken back); that links are created on click, not in advance for every citation; that links are never logged in full; and that a person removed from a group gets no new links, while an existing one may work until it expires. If that window is not acceptable for some sources, their files go through the service instead.

Uploads work the same way: a write-only key for one new file name, a direct upload, and a scan before the file becomes searchable.

**Static content hosting: the chat app.** The chat app's files are built once per release, with a version marker in each name, uploaded to storage and served through a CDN. The question service handles only API calls ("ask", "get citation link", "check summary status"). At nine on Monday morning, when everyone opens the app, the CDN takes the rush for the app's files, and the question service sees only questions.

Note what is *not* static: the source documents. They differ by who is asking, so they belong behind the valet key, never on a public file rack.

Questions to bring to the team:

- Do any services today pass files through themselves on the way to a person?
- How long would a download link stay valid, and who decides?
- Where are the chat app's files served from today, and what happens to them on each release?

## 4 · Try it

Here are six kinds of content. For each, choose: **static content hosting**, **valet key** or **through the service**. Ten minutes.

1. The chat app's code and styles.
2. A confidential HR policy PDF that a person clicked in an answer.
3. The answer text for a person's question.
4. The company logo and the public help page.
5. A large file a person uploads to ask about.
6. A document where some paragraphs must be hidden from some readers.

**What you should see:** (1) Static: the same for everyone, changes only with a release. (2) Valet key: a permission check first, then a short-lived, read-only link to that file. (3) Through the service: it is built for this person, just now, and it is small. (4) Static. (5) Valet key, write-only, for one new file, followed by a scan before the file is used. (6) Through the service: a valet key hands over the whole file, so anything that must be removed has to be removed by your code first (or kept as separate files). If you put (2) on static hosting, anyone with the address could read it.

## 5 · Check yourself

1. What three limits does a good valet key have? **One action (read or write), one item or folder, and a short lifetime.**
2. What is the main risk of a valet key? **Whoever holds the link can use it until it expires, and it is hard to take back, so a forwarded or leaked link opens the file.**
3. When must a file go through the service instead of a valet key? **When the service must check or change the content on the way, such as removing parts a reader may not see.**
4. What kind of content suits static content hosting? **Content that is the same for everyone who may see it and changes only with a release, such as app code, styles and images.**
5. Why do static files often get a version marker in their names? **So copies can be kept at the edge for a long time, and a new release uses new names instead of waiting for old copies to expire.**

## 6 · Design note

In section 7 of your design document (decisions and trade-offs), write the rule for download links to source documents: who checks permission, the link's lifetime and scope, what happens when someone loses access, and which sources, if any, must never be handed out by link.

<details>

<summary>Sources and further reading</summary>

- Microsoft Azure Architecture Center, cloud design patterns: "Valet Key pattern" and "Static Content Hosting pattern".
- MDN Web Docs: "Cross-Origin Resource Sharing (CORS)", for why a separately hosted app needs its API set up to accept it.
- Lesson [4.1](../m04-handling-traffic/4-1-content-delivery-networks.md) of this course, for CDNs and edge lifetimes.

All text and examples in this lesson are original. Numbers and file names are examples.

</details>

<details>

<summary>Video script</summary>

When you hand your car to a hotel valet, some cars come with a special key. It starts the engine and opens the door. But it doesn't open the boot or the glovebox. The valet can do one job, and nothing more.

And the hotel doesn't ask the manager to hand out every brochure in person. The brochures sit on a rack by the door. Anyone can take one.

A narrow key for one job. A rack for what everyone may take. Those are today's two patterns.

[ pause ]

The first is the valet key.

Here's the problem. A person wants to download a forty-megabyte document. The simple design sends the file through your service. The service reads it from storage and passes every byte along. It does no useful work in the middle. It's just a very expensive pipe. Each big download holds a worker and eats network capacity, and a few of them slow everyone else down. Uploads have the same problem, the other way round.

The solution: the service does the one thing only it can do. It decides whether this person may have this file. Then it steps aside. It hands over a valet key. Usually that's a link with a signature built in, often called a signed URL. It lets the holder do one thing, read, or write, to one item, for a short time. Say five minutes. The browser then fetches the file straight from storage. Storage checks the signature and the expiry, and that's all.

When should you use it? For large files, in or out. For lots of downloads at once.

When not? When your service has to look at, or change, the content on the way. Say some paragraphs must be hidden from some readers. A valet key hands over the whole file.

And be honest about the costs. A key works for whoever holds it. Forward the link, and it opens the file until it expires. It's hard to take back. If someone loses access during those five minutes, the link still works. And the permission check only happens when the link is made, so it has to be the same strict check the rest of the system uses.

On a diagram, look for a client with two arrows. A short one to the service, "may I have this file?" And a direct one to storage, labelled something like "signed link, read only, five minutes". No file passes through the service.

[ pause ]

The second pattern is static content hosting.

A web app is made of files that are the same for every visitor. The page skeleton. The code that runs in the browser. Styles, icons, fonts. If your application servers hand those out, they do the same dull work on every visit.

So put those files in storage that can serve them directly, and put a content delivery network in front, as in lesson four point one. Your servers handle only the requests that need thinking. Each release puts a version marker in the file names, so copies can stay at the edge for a long time, and a new release just uses new names.

It's not for anything that differs per person, or needs a permission check. And it has costs. A second way to deploy, which has to stay in step with the first. Caching rules to get right, or people see an old version. And a browser rule, called CORS, that the API has to be set up for when the app lives at a different address.

[ pause ]

In our pipeline, answers cite their sources. When a person clicks a citation, the chat app asks the question service, may this person open document eight twelve? The service runs the same permission check as retrieval. If yes, it returns a link that's read only, for that one file, valid for five minutes. If no, it says not found, so it doesn't even confirm the file exists. The browser fetches the file directly. The service never touches the forty megabytes.

Write down the lifetime, and what happens when someone loses access. If a five-minute window isn't acceptable for some sources, those files go through the service, and the design says so.

And the chat app itself is static. Built once per release, uploaded to storage, served through the network's edge. At nine on Monday morning, the edge takes the rush, and the question service sees only questions.

One thing that's not static: the source documents. They depend on who's asking.

Next: three patterns about shaping data for the questions people ask. Sharding, materialized views, and index tables.

</details>
