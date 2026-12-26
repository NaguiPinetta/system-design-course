# Lesson 1.3 · HTTP

**Covers:** what HTTP is, the parts of a request and a response (method, address, headers, body, status code), the common methods and status codes, statelessness, and HTTPS. **Does not cover:** the connection underneath (TCP, Lesson 1.4) or how APIs are organised on top of HTTP (Lesson 1.5).

## 1 · The idea

**HTTP** (HyperText Transfer Protocol) is the set of rules browsers and most web services use to send requests and responses. It started as the way to fetch web pages, and it is now also how most programs talk to each other over the internet. When our chat window calls the question API, or our pipeline calls a model provider, it almost certainly speaks HTTP.

A **protocol** is just an agreed format: who speaks first, what each message looks like, what each part means. HTTP messages are readable text, which is part of why it spread so widely.

![The parts of an HTTP request and response](../../.gitbook/assets/diagrams/m01-http-request-response.png)

*One HTTP exchange: the client sends a request, the server returns a response with a status code.*

**A request has four parts.**

- **Method:** what kind of action. The common ones are `GET` (read something), `POST` (send something new, or ask for work to be done), `PUT` (replace something), `PATCH` (change part of something) and `DELETE` (remove something).
- **Address (URL):** what the request is about, for example `https://search.example.com/v2/search`. Notice the version in the address, a common way to version an API (Lesson 1.2).
- **Headers:** extra information about the request, as name and value pairs. Who is asking (an access token), what format the body is in, what format the client wants back.
- **Body:** the content, if any. For a search, the question and options, usually written as **JSON**, a simple text format of names and values.

**A response has three.**

- **Status code:** a three-digit number saying how it went.
- **Headers:** information about the response, such as its format and how long it may be cached.
- **Body:** the content: the answer, the results, or an error message.

**Status codes come in families.** You do not need to memorise them, but the first digit tells you a lot:

| Family | Meaning | Common examples |
|---|---|---|
| 2xx | It worked | 200 OK, 201 Created, 202 Accepted (work queued, result later) |
| 3xx | Look elsewhere | 301 Moved permanently, 304 Not modified (use your cached copy) |
| 4xx | The client got something wrong | 400 Bad request, 401 Not signed in, 403 Not allowed, 404 Not found, 429 Too many requests |
| 5xx | The server got something wrong | 500 Server error, 502 Bad gateway, 503 Unavailable, 504 Gateway timeout |

The split between 4xx and 5xx matters for design. A 4xx says "do not simply try again, fix the request". A 5xx, or a 429, often says "try again later". Retrying the wrong kind of error wastes effort; retrying too eagerly can overload a struggling service, a failure mode Module 8 calls a retry storm.

**HTTP is stateless.** Each request stands on its own: the server is not required to remember anything about earlier requests. That is why every request carries the access token in a header, instead of signing in once. Statelessness is a big reason the web scales: any server in a group can answer any request, because none of them is holding a conversation in its memory. Module 4 builds on this when it spreads requests across many servers.

**HTTPS** is HTTP sent through an encrypted connection, so that nobody between client and server can read or change the messages. For anything carrying company documents or access tokens, HTTPS is the only acceptable choice.

## 2 · Why it matters

- **It is the common language.** Nearly every outside service we depend on speaks HTTP, so its vocabulary appears in their documentation, their error messages and their limits.
- **Status codes drive behaviour.** Whether a caller retries, waits or gives up depends on reading the code correctly. Good designs say what each caller does with 4xx, 429 and 5xx.
- **Statelessness shapes scaling.** A stateless service can be copied onto many machines; one that keeps state in memory cannot, without extra work.
- **Caching is built in.** Response headers can say how long a result stays valid, which browsers and caches respect (Module 6).

## 3 · In our pipeline

- The question API is most likely an HTTP API: `POST` a question, receive an answer. Long answers may be **streamed**, sent piece by piece as the model writes them, so the person sees text appearing instead of waiting for the whole reply.
- The indexing API fits the 202 Accepted pattern: "your document is queued", with the result checked later.
- Calls to the model provider will return 429 when we exceed its rate limits and 5xx when it has trouble. Our design needs a policy for both: wait and retry with increasing delays, queue the work, or tell the person to try again.

## 4 · Try it

In your browser's developer tools (Network tab, as in Lesson 1.1), reload a page and click on one request.

1. Find its method, address and status code.
2. Open the request headers and the response headers. Find the content type, and any header about caching.
3. Find one request with a status other than 200, if there is one, and decide which family it belongs to.

**What you should see:** every request has the same structure described above, and most are `GET` requests returning 200, or 304 when the browser already has a cached copy.

## 5 · Check yourself

1. Which HTTP method is normally used to read something? **GET.**
2. A call returns 403. Should the caller retry? **No. 403 means "not allowed"; repeating the same request will not change that.**
3. A call returns 503. What does that suggest? **The server is temporarily unavailable; retrying later, with a delay, may work.**
4. What does "HTTP is stateless" mean, and why does it help scaling? **Each request stands alone and the server need not remember earlier ones, so any copy of the server can handle any request.**
5. Why must our pipeline use HTTPS? **The messages carry company content and access tokens, which must not be readable or changeable in transit.**

## 6 · Design note

For each outside service our pipeline calls (model provider, sources), write what our pipeline should do on a 429 and on a 5xx. If the answer is "we don't know yet", write that; it is a decision to make.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: "HTTP" node.
- IETF, RFC 9110 "HTTP Semantics" (2022), the current definition of methods and status codes.

All text and diagrams in this lesson are original.

</details>

<details>

<summary>Video script</summary>

When our chat window asks our pipeline a question, or our pipeline asks a model for an answer, they almost certainly speak the same language. It's called HTTP.

HTTP started as the way browsers fetch web pages. Today it's also how most programs talk to each other across the internet. Nearly every outside service we depend on speaks it, so its words turn up in their documentation, their error messages and their limits.

It's a protocol, which just means an agreed format. Who speaks first. What each message looks like. What each part means. And HTTP messages are readable text, which is part of why it spread so widely.

Every exchange is one request and one response.

The request has four parts. First, the method: what kind of action is this? Get means read something. Post means send something new, or ask for work to be done. There are others, for replacing, changing and deleting things.

Second, the address. What the request is about. Often it even has a version number in it, like "version two" of a search API. That's one common way of versioning, which we met in the last lesson.

Third, the headers. Extra information, as names and values. The most important one for us: who is asking, usually as an access token. Headers also say what format the body is in, and what format the client wants back.

And fourth, the body. The actual content. For a search, the question itself, and its options. Usually written as JSON, which is a simple text format of names and values.

The response has three parts. Headers and a body, like the request, plus a status code. A three-digit number that says how it went.

You don't need to memorise them. Just look at the first digit. Two hundreds: it worked. Three hundreds: look somewhere else. Four hundreds: you, the client, got something wrong. Five hundreds: the server got something wrong.

A few are worth knowing by name. Two hundred means OK. Two oh two means "accepted": your work is queued, and the result comes later. Three oh four means "not modified": use the copy you already have. Four oh three means "not allowed". Four twenty-nine means "too many requests". And five oh three means "unavailable for now".

[ pause ]

That split between the four hundreds and the five hundreds matters. A four hundred error, like "not allowed", won't fix itself if you try again. You have to fix the request. A five hundred error, or a "too many requests", often means "try again later". Retry the wrong kind, and you waste effort. Retry too eagerly, and you can bury a service that's already struggling. Module eight has a name for that: a retry storm. So a good design says, for each caller, what it does with each family of errors.

One more property, and it's a big one. HTTP is stateless. Every request stands on its own. The server doesn't have to remember anything about the last one. That's why each request carries its access token, instead of signing in once.

And that's a big reason the web scales. If no server holds a conversation in memory, any copy of the server can answer any request. A service that does keep things in memory can't be copied so easily, not without extra work. We'll lean on that in Module 4.

HTTP also has caching built in. A response header can say how long a result stays valid, and browsers and caches respect it. That's Module six.

[ pause ]

Finally, HTTPS. The same thing, inside an encrypted connection, so nobody in between can read or change the messages. For company documents and access tokens, it's the only option.

So what does this look like in our pipeline? The question API is most likely an HTTP API. You post a question, and you get an answer back. Long answers may be streamed: sent piece by piece as the model writes them. So the person sees text appearing, instead of staring at nothing until the whole reply is done.

The indexing API fits that two oh two pattern nicely. "Your document is queued." And the result gets checked later.

And the model provider will answer "too many requests" when we go over its limits, and five hundred errors when it has a bad day. Our design needs a policy for both. Wait and retry, with longer and longer delays between tries? Put the work in a queue? Or tell the person to try again?

[ pause ]

You can see all of this in your own browser. Open the developer tools, go to the Network tab like in lesson one point one, reload a page, and click on any request. Find its method, its address and its status code. Open the request headers and the response headers. Look for the content type, and for anything about caching. And if you can spot a request that didn't return two hundred, decide which family it belongs to.

What you should see is that every request has exactly the structure we just walked through. Most are gets, returning two hundred. Or three oh four, when the browser already has a cached copy.

For your design note, take each outside service our pipeline calls, the model provider and the sources, and write down what our pipeline should do on a four twenty-nine, and on a five hundred error. If the honest answer is "we don't know yet", write that. It's a decision to make.

Next: what's underneath HTTP. The connection itself, TCP, and its faster, rougher cousin, UDP.

</details>
