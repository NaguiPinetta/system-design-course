# Lab 2 · Follow one request

**Kind:** simulator. **Time:** about 40 minutes. **No code, no installation.**

## Goal
Step through everything that happens when a person asks our pipeline a question: the DNS lookup, the TCP
connection, the encryption setup, the HTTP request, the calls behind it, and the response. Change the
conditions (distance, a cold cache, connection reuse, a slow model, a failing call) and see where the time
goes and what the person sees.

## Open the lab
Open the interactive lab page: **Lab 2 · Follow one request** (single offline page,
`labs/lab-02-follow-one-request/index.html` in the course repository; a hosted link will be added here).

## Steps
1. **Run the default request** and step through it. At each step, read what is happening and how long it takes.
2. **Make the server far away** (cross-continent). Which steps grow, and which do not?
3. **Turn off connection reuse.** How much does the total grow, and why?
4. **Empty the DNS cache.** How much does one cold lookup add?
5. **Make the model slow, then failing.** Compare a short timeout with a long one. What does the person see in
   each case?
6. **Write down** the three settings that changed the total most.

## What you should see
Network setup (DNS, TCP, encryption) is small next to the model step when everything is nearby and connections
are reused, and becomes large when the server is far away and every call opens a new connection. A failing
model call costs the whole timeout before the person hears anything, which is why timeouts belong in the design.

## Check yourself
1. Which steps happen only on a new connection? **The TCP handshake and the encryption setup.**
2. Why does distance affect several steps, not just one? **Every step that needs a round trip pays the distance
   again: DNS (when not cached), the handshake, the encryption setup and the request itself.**
3. With a 60-second timeout and a dead model provider, how long does the person wait before seeing an error?
   **About 60 seconds, plus the time of the earlier steps. A shorter timeout and a clear message are better.**
