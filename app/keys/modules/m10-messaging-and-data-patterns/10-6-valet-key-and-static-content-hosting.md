# Key points · 10.6 Valet key and static content hosting

## What this lesson covers
at: the valet key (a narrow, time-limited permission
The **valet key** (a narrow, time-limited permission for one item in storage) and **static content hosting** (files the same for everyone, served from storage through a CDN): problem, solution, uses and diagram signs.

## Narrow key, open rack
at: When you hand your car to a hotel valet
A **valet key** starts the car but doesn't open the boot. Brochures sit **on a rack** by the door for anyone. A narrow key for one job, a rack for what everyone may take.

## The service as an expensive pipe
at: a person wants to download a 40 MB document
Passing a 40 MB file through your service does no useful work. Each large download **holds a worker** and network capacity, so a few slow everyone. Uploads have the same problem.

## Decide, then step aside
at: the service does the part only it can do
The service decides **whether this person may** have the file, then hands a **signed URL**: one action, one item, a short time (say five minutes). Storage checks the **signature and expiry**, not the person.

## When the valet key fits
at: large files going in or out; many downloads at once
Use it for **large files**, many downloads at once, and storage that can check such keys itself. Not when the service must **inspect or change** the content on the way.

## Its real costs
at: A key works for whoever holds it
- **Works for whoever holds it:** keep lifetimes short.
- **Hard to take back.**
- **Checked at issue time only:** use the same strict permission check.
- Storage's access log joins your **audit trail**.

## Spot a valet key
at: the client has two arrows. A short one to the service
A short arrow to the service returning a key, and a **direct arrow to storage** labelled like "signed link, read only, 5 min". **No file arrow** passes through the service.

## Identical files, dull work
at: a web app is made of files that are identical for every visitor
Page skeleton, browser code, styles, icons, fonts: **the same for every visitor**. Served by app servers, every visit repeats dull work and visitors wait for a distant server.

## Storage plus a CDN
at: put those files in storage that can serve files directly
Serve them from storage with a **CDN** in front; servers handle only API calls. A **version marker** in names (`app.4f2c.js`) lets edges keep copies long; a release uses new names.

## When static hosting fits
at: any content that is the same for everyone who may see it
Use it for content **the same for everyone** who may see it, changing only with a release: app code, images, public help pages.

## When it does not
at: content that differs per person or needs a permission check
Not for per-person content or pages built per request. Costs: **a second deploy path** kept in step, caching rules, and **CORS** when files and API live at different addresses.

## Spot static hosting
at: One goes to a CDN or storage box labelled "app files"
The browser's arrows go to a CDN or storage box ("static assets") and to the API with real requests. **Application servers have no arrow for files.**

## Cousins
at: The two are cousins.
Both serve files **from storage**, not through your code. Static hosting is for what **anyone** may read; the valet key for what **only some** may read, one item at a time.

## Why it matters
at: Files are usually most of the bytes.
- **Files are most of the bytes.**
- **Storage is better at it**; services make decisions.
- **The valet key is a security decision:** done carelessly, it quietly undoes the permission model.

## Citation links
at: Valet key: download links to source documents.
Clicking a citation runs **the same permission check** as retrieval. Allowed: a read-only link, one file, five minutes. Not allowed: "**not found**", not "forbidden", so existence isn't confirmed. The service never handles the 40 MB.

## What to write down
at: links are created on click, not in advance
Short lifetimes; links **made on click**; never logged in full. A removed person gets no new links, but an old one works **until it expires**. Uploads: write-only key, direct upload, a scan before searchable.

## The chat app from a CDN
at: The chat app's files are built once per release
Built per release with version markers, served through a CDN. At nine on Monday, **the CDN takes the rush**; the question service sees only questions.

## Source documents are not static
at: Note what is *not* static: the source documents.
The chat app is static; the source documents are not. They **differ by who is asking**, so they belong behind the valet key, **never on a public file rack**.

## Questions for the team
at: Do any services today pass files through themselves
Do services pass files **through themselves**? How long should a download link stay valid, and who decides? Where are the chat app's files served from, and what happens **on each release**?
