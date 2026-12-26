# Key points · 1.3 HTTP

## What this lesson covers
at: what HTTP is, the parts of a request and a response
What **HTTP** is, the parts of a request and response, common methods and status codes, statelessness, and **HTTPS**.

## The common language
at: is the set of rules browsers and most web services use
**HTTP** is how browsers and most programs send requests and responses. A **protocol** is an agreed format. HTTP messages are readable text, part of why it spread.

![The parts of an HTTP request and response](../../.gitbook/assets/diagrams/m01-http-request-response.png)

## The four parts of a request
at: what kind of action. The common ones are
- **Method**: GET, POST, PUT, PATCH, DELETE
- **Address** (URL), often with a version
- **Headers**: who asks, formats
- **Body**: the content, usually **JSON**

## The three parts of a response
at: a three-digit number saying how it went
A **status code** says how it went. **Headers** give format and how long it may be cached. The **body** holds the answer, results or an error message.

## Status code families
at: You do not need to memorise them, but the first digit tells you a lot
**2xx** worked, **3xx** look elsewhere, **4xx** the client got it wrong, **5xx** the server got it wrong. 429 means too many requests.

## Which errors to retry
at: The split between 4xx and 5xx matters for design.
A 4xx says **fix the request**, don't simply try again. A 5xx or 429 often says **try again later**. Retrying too eagerly can cause a **retry storm**.

## Stateless requests scale
at: Each request stands on its own
The server needn't remember earlier requests, so each carries its token. **Statelessness** lets **any server** in a group answer any request.

## HTTPS only
at: is HTTP sent through an encrypted connection
**HTTPS** encrypts messages so nobody in between can read or change them. For company documents or access tokens, it is **the only acceptable choice**.

## Why HTTP matters
at: It is the common language.
- Outside services speak HTTP in docs, errors and limits.
- **Status codes drive** retry, wait or give up.
- Stateless services can be copied onto many machines.
- **Caching** is built into response headers.

## HTTP in the pipeline
at: The question API is most likely an HTTP API
Long answers can be **streamed** piece by piece. Indexing fits **202 Accepted**. The model provider returns 429 and 5xx; we need a policy for both: retry with increasing delays, queue, or tell the person.
