# Lesson 1.1 · Clients, servers and latency numbers

**Covers:** what a client and a server are, what a request and a response are, why distance and hops cost time, and the handful of latency numbers every designer keeps in mind. **Does not cover:** the rules computers use to talk (Lessons 1.3 and 1.4), or how to estimate a whole system's load (Module 2).

## 1 · The idea

Almost every conversation between computers has the same shape. One side asks, the other side answers.

- The **client** is the side that asks. A browser, a phone app, a chat window, or one of our own programs asking another for something.
- The **server** is the side that answers. A program that waits for requests and sends back responses. The word also gets used for the machine it runs on.
- A **request** is the question: "give me the answer to this question", "store this document", "search for these words".
- A **response** is the reply: the answer, a confirmation, or an error.

Client and server are **roles, not machines.** The same program can be a server to one part and a client to another. In our pipeline, the retrieval step is a server for the chat window, and at the same moment a client of the index and of the language model.

**Every request takes time, and most of that time is waiting.** A request travels over a network, waits its turn, gets processed, and the response travels back. The total time from asking to having the answer is called **latency**. Designers care about latency because users feel it, and because it adds up: if one question passes through five parts in a row, the user waits for all five.

**Latency numbers worth knowing.** Nobody needs exact figures, but a designer should know the rough size of each kind of wait, because they differ by factors of thousands. These are approximate orders of magnitude, often quoted in the engineering world:

| Operation | Rough time | Human-scale comparison (1 ns = 1 second) |
|---|---|---|
| Read from the computer's memory | about 100 nanoseconds | under 2 minutes |
| Read a small piece from a fast disk (SSD) | about 100 microseconds | about a day |
| Round trip inside one data centre | about half a millisecond | about 6 days |
| Read a large file from disk (1 MB, SSD) | about 1 millisecond | about 12 days |
| Round trip across a continent | about 50 to 100 milliseconds | 2 to 3 years |
| Round trip between continents | about 150 milliseconds | about 5 years |
| A language model writing a paragraph | a few seconds | about a century or more |

The right-hand column scales every time up so that one nanosecond becomes one second. Seen that way, reading memory is a quick errand, a trip to another continent is years, and waiting for a language model to write is lifetimes. Three lessons follow from the table:

1. **Memory is fast, disks are slower, networks are slower still.** Keeping something close (in memory, on the same machine) is the main trick behind caching, which Module 6 covers.
2. **Distance matters.** Light in fibre takes time to cross an ocean, and no amount of money makes it faster. Putting data near its users is the idea behind content delivery networks (Module 4).
3. **In our kind of system, the language model dwarfs everything else.** A search might take tens of milliseconds; the answer step takes seconds. Shaving milliseconds off the search matters less than avoiding unnecessary model calls.

**Hops add up.** A **hop** is one request from one part to another. A design where a question goes chat → gateway → retrieval → index → retrieval → model → retrieval → chat has several hops, each with its own network time and its own chance of being slow. Fewer hops is not always better (separate parts are easier to change and scale), but every hop should earn its place.

## 2 · Why it matters

- **Latency is a user requirement.** "Answers in under five seconds" from Lesson 0.2 is a latency budget. Knowing roughly where the seconds go tells you which parts can afford to be slow.
- **Orders of magnitude guide choices.** If the model takes three seconds, a search that takes 30 milliseconds instead of 10 makes no visible difference. If the search takes two seconds, it does.
- **Roles explain dependencies.** Writing down who is the client of whom shows which part waits for which. A part that waits on many others is only as fast as the slowest of them.
- **Distance is a hidden cost.** A model hosted on another continent adds a tenth of a second or more to every call, before it starts thinking.

## 3 · In our pipeline

The question path is a chain of clients and servers. Mapped with rough, example timings (not measured on our system):

| Hop | Client → server | Example time |
|---|---|---|
| 1 | Chat window → retrieval service | tens of milliseconds over the network |
| 2 | Retrieval → embedding (turn the question into numbers) | tens to hundreds of milliseconds |
| 3 | Retrieval → index (search) | tens of milliseconds |
| 4 | Retrieval → language model (write the answer) | one to several seconds |
| 5 | Retrieval → chat window (return) | tens of milliseconds |

Even as rough guesses, the shape is clear: the answer step is the largest share. Questions for the team: where does each part run, and how far apart are they? Is the language model a service in another region or another company? Is anything on the question path doing work that could be done ahead of time on the document path?

## 4 · Try it

Open any web page in your browser, then open the browser's developer tools (usually F12, or right-click → Inspect) and choose the **Network** tab. Reload the page.

1. Count how many requests one page load makes.
2. Find the slowest request and read its time.
3. Hover over its timing bar and look at the parts: waiting, connecting, downloading.

**What you should see:** a single page often makes dozens of requests, and much of each request's time is spent waiting and connecting rather than downloading. That waiting is latency, and it is what this module is about.

## 5 · Check yourself

1. Can the same program be both a client and a server? **Yes. Client and server are roles in one conversation. A part can serve one caller while being a client of another part.**
2. Roughly how much slower is a round trip between continents than reading from memory? **About a million times: around 150 milliseconds against around 100 nanoseconds.**
3. In a question-answering pipeline, which step usually takes the longest? **The language model writing the answer, usually seconds, compared with tens of milliseconds for search.**
4. Why do hops matter? **Each hop adds network time and another chance of being slow; the user waits for the whole chain.**

## 6 · Design note

List the hops on our question path, as in section 3, and mark for each: where it runs (our machines, a cloud region, an outside company) and whether you know its typical time. The unknowns are measurements to ask for.

<details>

<summary>Sources and further reading</summary>

- roadmap.sh, System Design roadmap: introduction and performance nodes.
- "Latency numbers every programmer should know", originally compiled from talks by Jeff Dean and Peter Norvig and since updated by many; treat every figure as an order of magnitude.

All text in this lesson is original.

</details>

<details>

<summary>Video script</summary>

Almost every conversation between computers has the same shape. One side asks. The other side answers.

The side that asks is the client. A browser, a phone app, a chat window, or one of our own programs asking another one for something.

The side that answers is the server. It waits for requests and sends back responses. The question is called a request: give me an answer, store this document, search for these words. The reply is called a response: the answer, a confirmation, or an error.

Here is the important part: client and server are roles, not machines. In our pipeline, the retrieval step serves the chat window. At the same moment, it is a client of the index, and a client of the language model. Same program, two roles.

Every request takes time. It travels over the network, waits its turn, gets processed, and the answer travels back. That total time, from asking to having the answer, is called latency. Designers care about it for two reasons. Users feel it. And it adds up: if one question passes through five parts in a row, the user waits for all five.

Let's get a feel for how big these waits are. The real numbers are tiny, so we'll stretch them. Pretend one billionth of a second takes one whole second.

Reading something from the computer's memory takes under two minutes on that scale. A quick errand.

Reading from a fast disk takes about a day.

A round trip to another machine in the same data centre takes about six days.

Sending a request to another continent and getting the answer back takes about five years.

And a language model writing a paragraph? On this scale, about a century, or more.

Put the real numbers side by side, and a trip between continents is roughly a million times slower than reading from memory. These are rough orders of magnitude, not exact figures. But the gaps between them are what matter.

[ pause ]

Three lessons come out of that.

First: memory is fast, disks are slower, and networks are slower still. Keeping things close is the main idea behind caching, which we'll meet in Module 6.

Second: distance matters. Light in a cable takes time to cross an ocean, and no budget makes it faster. A model hosted on another continent adds a tenth of a second or more to every call, before it even starts thinking. Putting data near its users is the idea behind content delivery networks, in Module 4.

Third, and most important for us: in a question-answering system, the language model dwarfs everything else. A search takes tens of milliseconds. The answer takes seconds. So saving a few milliseconds on search matters much less than avoiding model calls we don't need. If the model takes three seconds, a search that takes thirty milliseconds instead of ten makes no visible difference. If the search takes two seconds, then it does.

[ pause ]

One more idea: hops. A hop is one request from one part to another. If a question goes from the chat window, to retrieval, to the index, back to retrieval, to the model, and back again, every one of those hops adds network time, and another chance that something is slow.

Separate parts are often worth it, because they're easier to change and to grow. But every hop should earn its place.

Writing down who is the client of whom also shows you who waits for whom. A part that waits on many others is only as fast as the slowest of them.

Let's walk our question path, with example timings. These are rough guesses, not measurements of our system. First hop: the chat window sends the question to the retrieval service. Tens of milliseconds over the network. Second hop: retrieval asks an embedding service to turn the question into numbers. Tens to hundreds of milliseconds. Third hop: retrieval searches the index. Tens of milliseconds. Fourth hop: retrieval asks the language model to write the answer. One to several seconds. And fifth: the answer goes back to the chat window. Tens of milliseconds again.

Even as guesses, the shape is clear. The answer step is the biggest share by far. And remember "answers in under five seconds" from Module 0? That is a latency budget. Knowing roughly where the seconds go tells you which parts can afford to be slow.

So the questions for the team are these. Where does each part run, and how far apart are they? Is the language model in another region, or run by another company? And is anything on the question path doing work that could be done ahead of time, on the document path?

[ pause ]

You can see latency for yourself right now. Open any web page, then open your browser's developer tools. It's usually the F12 key, or right-click and choose Inspect. Pick the Network tab, and reload the page. Count how many requests one page makes. Find the slowest one, and hover over its timing bar.

What you'll see is that a single page often makes dozens of requests. And much of each request's time is spent waiting and connecting, not downloading. That waiting is latency, and it's what this module is about.

For your design note, list the hops on our question path, and next to each one, where it runs. Our machines? A cloud region? Another company? Mark whether you know its typical time. The ones you can't put a time on are the measurements to ask for.

Next: when one part calls another, what exactly is it calling? That's an API.

</details>
