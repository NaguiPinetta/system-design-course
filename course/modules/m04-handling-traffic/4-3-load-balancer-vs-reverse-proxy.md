# Lesson 4.3 · Load balancer vs reverse proxy

**Covers:** what a reverse proxy is, how it differs from a forward proxy, the jobs a reverse proxy does (ending encryption, routing by path, caching, compression, limits and checks at the door), how it relates to a load balancer, and the cost of adding one. **Does not cover:** the rules for choosing a server and the layer 4 versus layer 7 distinction (Lesson 4.4), or API gateways as a design pattern (Module 11).

## 1 · The idea

A hotel has a front desk. Guests never walk straight to the kitchen, the laundry or the manager's office. They talk to the desk, and the desk passes each request to the right place, adds a room number, checks that the guest is really staying there, and hands back the answer. The guest sees one desk. Behind it, the hotel can reorganise as it likes.

A **reverse proxy** is that front desk for a set of servers. It receives requests from the outside on behalf of the servers behind it, passes each one on, and returns the response. "Proxy" means "someone acting on behalf of another". "Reverse" tells you whose side it is on.

- A **forward proxy** acts for the people sending requests. A company network might send all staff web traffic through one, to filter it or to hide individual machines. The websites see the proxy, not the person.
- A **reverse proxy** acts for the servers receiving requests. The person sees the proxy, not the servers.

**What a reverse proxy does.** It can be useful even in front of a single server, because it handles jobs that every service needs and none should repeat:

- **Ending encryption.** HTTPS (Lesson 1.3) has to be decrypted somewhere. The reverse proxy can do it once, at the door, so the services behind it do not each need certificates. This is called **TLS termination**. The traffic behind the proxy is then either plain, on a private network, or re-encrypted, if the rules require it.
- **Routing by path.** Requests for `/app/...` go to the chat app's files; requests for `/ask` go to the question service; requests for `/admin` go somewhere else, or are refused from outside the office.
- **Caching and compression.** It can keep copies of files that are the same for everyone, and shrink responses before sending them.
- **Checks at the door.** It can refuse requests without a valid access token, limit how many requests one caller may send per minute (a **rate limit**), and cap request sizes, before anything reaches the services.
- **Hiding the inside.** Outsiders see one address. The number, names and locations of the services behind it stay private.

**So what is a load balancer?** A load balancer is a reverse proxy whose main job is spreading requests over several copies of the same service. Put the other way: a reverse proxy is the general idea (stand in front, act for the servers), and load balancing is one job it can do.

| | Reverse proxy | Load balancer |
|---|---|---|
| Main job | Stand in front of servers and act for them | Spread requests over copies |
| Useful with one server? | Yes: encryption, routing, caching, checks | Not really: nothing to spread |
| Typical extras | Path routing, caching, compression, rate limits | Health checks, choosing rules, sticky sessions |

In practice, the line is blurry. The same software or cloud service often does both, and teams use the words loosely. The useful habit is to name the jobs, not the box: "this is where encryption ends, where requests are routed by path, where rate limits apply, and where traffic is spread over copies".

**The cost.** Every box in the path is one more thing that can fail, one more hop that adds a little latency, and one more piece to configure. A reverse proxy is usually worth it, but it becomes part of the front door: like the load balancer in Lesson 4.2, it must not be a single point of failure.

## 2 · Why it matters

- **It stops every service from doing the same chores.** Encryption, sign-in checks and rate limits written once, at the door, are easier to get right than the same code in five services.
- **It is where many security rules live.** What is reachable from outside, who must be signed in, how many requests are allowed: these are often set on the reverse proxy.
- **It decouples outside from inside.** Services can move, split or merge without changing the address people use.
- **The words cause confusion in meetings.** Knowing that a load balancer is a kind of reverse proxy makes vendor pages and architecture diagrams easier to read.

## 3 · In our pipeline

- **One front door, several jobs.** For a knowledge pipeline, a single reverse proxy (or cloud load balancer) can end encryption, send `/app` to the chat app's files and `/ask` to the question service, refuse requests without a valid sign-in, and spread `/ask` requests over copies.
- **Rate limits belong at the door.** The model provider limits how many requests we may send (Lesson 2.2). A limit per person or per tool at the reverse proxy stops one runaway script from using the whole allowance.
- **Access control is not finished at the door.** The proxy can check that someone is signed in. It cannot decide which chunks that person may see; that happens in retrieval, where the document permissions are known.
- **Admin and ingestion endpoints** (say, "re-index this source") should not be reachable from outside at all. The proxy is a natural place to block them.

Questions to bring to the team:

- Where does encryption end today, and is traffic behind that point private?
- Which addresses of the pipeline should be reachable from outside, and which only from inside?
- Is there a per-person or per-tool rate limit, and where is it applied?

## 4 · Try it

A paper exercise, about 10 minutes. Draw our pipeline's front door as one box and the parts behind it as boxes (chat app files, question service, an admin page for re-indexing).

1. For each request below, write where the reverse proxy sends it, or whether it refuses it:
   a. A person opens the chat app.
   b. A signed-in person asks a question.
   c. A request to `/ask` with no access token.
   d. A request from outside the office to the re-index page.
   e. A tool sends 500 questions in one minute.
2. For each, note which job of the reverse proxy you used.

**What you should see:** (a) routed by path to the chat app's files (routing, maybe caching); (b) routed to the question service and spread over its copies (routing, load balancing, encryption ended at the door); (c) refused before it reaches any service (checks at the door); (d) refused, because admin addresses are blocked from outside (hiding the inside); (e) slowed or refused once it passes its rate limit. One box did five different jobs.

## 5 · Check yourself

1. What is the difference between a forward proxy and a reverse proxy? **A forward proxy acts for the people sending requests; a reverse proxy acts for the servers receiving them.**
2. Is a reverse proxy useful in front of a single server? **Yes: it can end encryption, route by path, cache, compress and check requests even with one server.**
3. How does a load balancer relate to a reverse proxy? **A load balancer is a reverse proxy whose main job is spreading requests over copies.**
4. What is TLS termination? **Decrypting HTTPS traffic at the reverse proxy, so the services behind it do not each have to.**
5. Why can't the reverse proxy do all of our access control? **It can check who is signed in, but deciding which chunks a person may see needs the document permissions, which retrieval knows.**

## 6 · Design note

In section 5 of your design document, list the jobs our front door does (for example: ends encryption, routes `/app` and `/ask`, checks sign-in, applies a rate limit per person, spreads over copies, blocks admin addresses from outside). Mark each one as decided or open.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Load Balancer vs Reverse Proxy" node.
- Donne Martin, *The System Design Primer*: "Reverse proxy (web server)" and "Load balancer vs reverse proxy".
- Microsoft Azure Architecture Center: "Gateway Offloading" and "Gateway Routing" patterns.

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Think of a hotel's front desk. Guests never walk straight into the kitchen, or the laundry, or the manager's office. They talk to the desk. The desk passes each request to the right place, checks that the guest is really staying there, and hands back the answer. The guest sees one desk. Behind it, the hotel can reorganise however it likes.

A reverse proxy is that front desk, for a set of servers.

[ pause ]

Let's unpack the name. A proxy is someone acting on behalf of someone else. The word reverse tells you whose side it's on.

A forward proxy acts for the people sending requests. A company might send all its staff web traffic through one, to filter it. The websites see the proxy, not the person.

A reverse proxy is the opposite. It acts for the servers. The person sees the proxy, not the servers behind it.

So what does a reverse proxy actually do? Here's the interesting part. It's useful even in front of one single server, because it takes on chores that every service needs, and none should repeat.

It can end encryption. HTTPS has to be decrypted somewhere. The proxy can do it once, at the door, so the services behind it don't each need their own certificates. People call that TLS termination.

It can route by path. Requests for the app go to the app's files. Requests to ask a question go to the question service. Requests to an admin page go somewhere else, or get refused if they come from outside.

It can cache and compress. Keep copies of files that are the same for everyone, and shrink responses before sending them.

It can check requests at the door. Refuse anything without a valid access token. Limit how many requests one caller can send per minute. That's called a rate limit. All before anything reaches the services.

And it hides the inside. Outsiders see one address. How many services there are, what they're called, where they run, all of that stays private.

[ pause ]

So where does the load balancer fit? A load balancer is a reverse proxy whose main job is spreading requests over several copies of the same service. Put the other way: the reverse proxy is the general idea, stand in front and act for the servers. Load balancing is one job it can do.

In real life, the line is blurry. The same software, or the same cloud service, often does both, and people use the words loosely. So here's a useful habit. Don't argue about the name of the box. Name the jobs. This is where encryption ends. This is where requests are routed by path. This is where rate limits apply. This is where traffic is spread over copies.

And remember the cost. Every box in the path is one more thing that can fail, one more hop, one more thing to configure. A reverse proxy is usually worth it. But it's now part of the front door. Just like the load balancer, it mustn't be a single point of failure.

[ pause ]

In our pipeline, one front door can do a lot. End encryption. Send the app requests to the app's files, and question requests to the question service. Refuse anyone who isn't signed in. Spread questions over copies.

It's also the natural place for a rate limit. Remember, the model provider limits how many requests we may send. A limit per person, or per tool, at the door stops one runaway script from eating the whole allowance.

But be careful with one thing. The front door can check that someone is signed in. It cannot decide which chunks that person is allowed to see. That needs the document permissions, and those live in retrieval. Access control starts at the door. It doesn't end there.

And admin addresses, like a button that re-indexes a source, shouldn't be reachable from outside at all. The proxy is a good place to block them.

Here's a small exercise to try. Take five requests. Someone opens the app. Someone signed in asks a question. A request arrives with no access token. Someone outside the office tries the re-index page. A tool sends five hundred questions in a minute. For each one, decide what the front door does with it. You'll find that one box did five different jobs.

For your design document, list every job our front door does, and mark each one as decided or still open.

Next, we look at how a load balancer chooses where each request goes, and what it can see when it chooses: layer four and layer seven.

</details>
