# Lesson 4.4 · Balancing algorithms, layer 4 and layer 7

**Covers:** the common rules a load balancer uses to choose a copy (round robin, weighted round robin, least connections, hashing and sticky sessions), what each costs, and the difference between layer 4 and layer 7 load balancing. **Does not cover:** what a load balancer is for (Lesson 4.2), why statelessness makes sticky sessions unnecessary (Lesson 4.5), or the network layers in depth (Lesson 1.4 introduces TCP).

## 1 · The idea

Back at the bank from Lesson 4.2, the person at the entrance needs a rule for sending customers to windows. "Next window in turn" is simple. "The window with the shortest line" is smarter. "Always the same window for the same customer, because that cashier knows your file" is something else again. Each rule works well in some situations and badly in others. Load balancers use the same rules, with names.

**Round robin.** Send each request to the next copy in turn: 1, 2, 3, 4, 1, 2, 3, 4. It is simple, fair by count, and needs no information about the copies. Its weakness is that it counts requests, not work. If some requests take ten times longer than others, one copy can draw several slow ones in a row and build a queue while its neighbours are idle.

**Weighted round robin.** Like round robin, but a bigger copy gets more turns. If copy A has twice the capacity of copy B, A gets two requests for every one B gets. Useful when copies are not identical, for example during a move to bigger machines.

**Least connections.** Send each request to the copy with the fewest requests in progress right now. It adapts to uneven work: a copy busy with a slow request gets fewer new ones. It needs the load balancer to keep count, which every modern one does. A close relative, **least response time**, also considers how fast each copy has been answering.

**Hashing.** Turn something about the request (the caller's address, a user ID) into a number and use it to pick a copy, so the same caller always lands on the same copy. Its main use is **sticky sessions** (also called session affinity): when a copy keeps something about a person in its own memory, such as a half-finished conversation, every request from that person must go back to it. Load balancers often do this with a cookie instead of a hash: the first response sets a cookie naming the copy, and later requests carry it.

Sticky sessions have two costs:

- **Uneven load.** Some people ask far more than others. If one heavy user, or one busy tool, is stuck to a copy, that copy is overloaded while others are quiet, and the load balancer is not allowed to help.
- **Lost state on failure.** When a sticky copy dies, everything in its memory dies with it. Its people are moved to another copy, which knows nothing about them: they are signed out, or their conversation is gone.

A rule of thumb: prefer least connections when work per request varies a lot, round robin when requests are similar, and avoid sticky sessions unless you have no other choice. Lesson 4.5 shows the usual way out: keep the state somewhere shared.

| Rule | Chooses by | Good when | Watch out for |
|---|---|---|---|
| Round robin | Turn | Requests are similar in cost | Uneven queues when some requests are heavy |
| Weighted round robin | Turn, with weights | Copies differ in size | Weights must be kept up to date |
| Least connections | Fewest in progress | Request cost varies a lot | Can pile traffic onto a copy that fails fast |
| Hash / sticky | Who is asking | A copy holds a person's state | Uneven load; state lost when a copy dies |

That warning in the least connections row deserves a sentence. A copy that has crashed but still accepts connections, and fails them instantly, has almost nothing in progress. To least connections it looks like the least busy copy, so it gets more and more traffic. Health checks (Lesson 4.2) are what stop this.

**Layer 4 and layer 7.** Network traffic is often described in layers. Two of them matter here. **Layer 4** is the transport layer: TCP connections, described by addresses and port numbers (Lesson 1.4). **Layer 7** is the application layer: the HTTP request itself, with its path, headers and cookies (Lesson 1.3).

![A layer 4 balancer forwards connections without reading them; a layer 7 reverse proxy reads each request and routes by path](../../.gitbook/assets/diagrams/m04-l4-vs-l7.png)

*Layer 4 sees an envelope's address. Layer 7 opens the envelope and reads the letter.*

- A **layer 4 load balancer** looks only at the outside of the traffic: which address and port it comes from and goes to. It picks a copy for each connection and forwards the bytes without reading them. It is fast and simple, and it works for any kind of traffic, not only HTTP. But it cannot route by path, read cookies, or see individual requests inside a long-lived connection.
- A **layer 7 load balancer** decrypts and reads each HTTP request. It can send `/app` and `/ask` to different services, use a cookie for sticky sessions, retry a failed request on another copy, and apply rate limits per user. This is the reverse proxy of Lesson 4.3 doing load balancing. The cost is more work per request and the need to hold the encryption certificates.

Many systems use both: a layer 4 balancer at the very front for raw speed, spreading connections over a few layer 7 proxies that do the clever routing.

## 2 · Why it matters

- **The rule decides who waits.** With uneven work, a poor rule leaves some people in long queues while capacity sits idle.
- **Sticky sessions are a design smell.** They usually mean state lives in the wrong place, and they make failures and uneven load worse.
- **Layer 7 enables most routing ideas.** Path routing, per-user limits, cookie-based stickiness and smart retries all need a load balancer that reads the request.
- **Defaults are not neutral.** Many load balancers default to round robin. Whether that suits our traffic is a choice someone should make on purpose.

## 3 · In our pipeline

- **Questions vary a lot in cost.** A short factual question with a short answer might take a second or two; a question that pulls many chunks and asks for a long summary can take far longer. That is exactly the case where least connections beats round robin.
- **Streamed answers hold connections open.** If answers appear word by word, each question keeps a connection open for the whole answer. Least connections handles this well; round robin by connection count does not see it.
- **Conversation history tempts people towards sticky sessions.** Keeping a person's earlier questions in one copy's memory seems easy. It breaks when that copy dies and overloads copies with heavy users. Keeping history in a shared store avoids both (Lesson 4.5).
- **We need layer 7 at the front door** if the chat app and the question service share one address and are routed by path, or if we apply rate limits per person.

Questions to bring to the team:

- How much does the time per question vary, from the quickest to the slowest?
- Does any part of the question service keep something about a person in memory between requests?
- Do we route by path at the front door, and do we need limits per person? (If yes, we need layer 7.)

## 4 · Try it

Open Lab 7 (the [load balancer playground](lab-07-load-balancer-playground.md)). About 15 minutes. Keep 4 copies, 8 questions a second and health checks on.

1. Set heavy questions to 20%. Choose **Round robin**, press **Run**, wait about 30 seconds and note the p95 and the queues.
2. Choose **Least connections** (it starts again with the same questions). Wait 30 seconds and compare.
3. Choose **Sticky by user**. Wait 30 seconds and look at each copy's **Share**.
4. With sticky still on, stop the busiest copy and watch **Sessions lost**.

**What you should see:** round robin gives every copy the same number of questions, yet queues appear on whichever copy drew heavy ones; least connections keeps queues shorter and the p95 lower with the same traffic. Sticky by user splits work unevenly, with one copy carrying far more than a quarter, because a few example users ask most of the questions. Stopping a sticky copy loses every session in its memory at once.

## 5 · Check yourself

1. Why can round robin produce uneven queues? **It counts requests, not work, so a copy can draw several heavy requests in a row.**
2. When does least connections help most? **When the work per request varies a lot, or connections stay open for long, as with streamed answers.**
3. Name the two costs of sticky sessions. **Uneven load, because heavy users stay on one copy, and lost state when a copy dies.**
4. What can a layer 7 load balancer do that a layer 4 one cannot? **Read each HTTP request, so it can route by path, use cookies, retry on another copy and apply per-user limits.**
5. Why might least connections send more traffic to a broken copy? **A copy that fails requests instantly has almost nothing in progress, so it looks like the least busy one; health checks prevent this.**

## 6 · Design note

In section 5 of your design document, name the balancing rule for the question service and give one reason based on our traffic (how much question cost varies, whether answers are streamed). State whether we need layer 7 at the front door and why, and whether anything forces sticky sessions.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "Load Balancing Algorithms", "Layer 4 Load Balancing" and "Layer 7 Load Balancing" nodes.
- Donne Martin, *The System Design Primer*: "Load balancer", with layer 4 and layer 7 load balancing.
- Microsoft Azure Architecture Center: the guide to choosing a load-balancing service, which compares regional and global, layer 4 and layer 7 options.

All text and examples in this lesson are original.

</details>

<details>

<summary>Video script</summary>

Back to the bank from the last lesson. The person at the entrance needs a rule for sending customers to windows.

"Next window in turn" is simple. "The window with the shortest line" is smarter. "Always the same window for the same customer, because that cashier knows your file" is something else again. Each rule works well sometimes, and badly other times. Load balancers use exactly these rules. They just have names.

[ pause ]

The first is round robin. Send each request to the next copy in turn. One, two, three, four, then back to one. It's simple. It's fair by count. It needs no information at all.

Its weakness? It counts requests, not work. If some requests take ten times longer than others, one copy can draw a few slow ones in a row. It builds a queue, while its neighbours sit idle.

Weighted round robin is the same idea, but bigger copies get more turns. If one copy has twice the capacity, it gets two requests for every one the other gets.

Next, least connections. Send each request to the copy with the fewest requests in progress right now. This one adapts. A copy that's busy with a slow request gets fewer new ones. For traffic where some requests are much heavier than others, it usually does better than round robin.

[ pause ]

Then there's hashing. Take something about the request, like the user's ID, turn it into a number, and use that to pick a copy. Same user, same copy, every time.

Why would you want that? For sticky sessions. If a copy keeps something about a person in its own memory, like a half-finished conversation, then every request from that person has to go back to that copy. Load balancers often do this with a cookie that names the copy.

Sticky sessions have two costs.

The first is uneven load. Some people ask far more than others. If a heavy user, or a busy tool, is stuck to one copy, that copy is overloaded while others are quiet. And the load balancer isn't allowed to help.

The second is lost state. When a sticky copy dies, everything in its memory dies with it. Its people get moved to another copy, which knows nothing about them. They're signed out, or their conversation is gone.

So a rule of thumb. Least connections when the work varies a lot. Round robin when requests are similar. And avoid sticky sessions unless you really have no choice. Next lesson shows the usual way out.

One warning about least connections. A copy that has crashed, but still accepts connections and fails them instantly, has almost nothing in progress. So it looks like the least busy copy, and gets more and more traffic. Health checks are what stop that.

[ pause ]

Now, layers. Network traffic is described in layers, and two matter here.

Layer four is the transport layer. TCP connections, described by addresses and port numbers. Layer seven is the application layer. The HTTP request itself, with its path, its headers, its cookies.

A layer four load balancer looks only at the outside, like reading the address on an envelope. It picks a copy for each connection and forwards the bytes without reading them. It's fast, simple, and works for any kind of traffic. But it can't route by path, can't read cookies, and can't see separate requests inside one long connection.

A layer seven load balancer opens the envelope and reads the letter. It can send app requests and question requests to different services. It can use cookies. It can retry a failed request on another copy, and limit each user. That's the reverse proxy from the last lesson, doing load balancing. The cost is more work per request.

Many systems use both. Layer four at the very front for speed, then a few layer seven proxies doing the clever routing.

[ pause ]

In our pipeline, questions vary a lot in cost. A short question with a short answer might take a second or two. A question that pulls many chunks and asks for a long summary takes much longer. That's exactly where least connections beats round robin.

Also, if answers stream back word by word, each question holds a connection open for the whole answer. Least connections sees that. Round robin doesn't.

And conversation history will tempt someone towards sticky sessions. Resist. Keep the history in a shared store instead.

Try it in lab seven. Set heavy questions to twenty percent, and compare round robin, least connections and sticky by user on the same stream of questions.

Next: how to grow a service by adding copies, and which parts of our pipeline refuse to be copied.

</details>
