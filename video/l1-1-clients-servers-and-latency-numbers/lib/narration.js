// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Almost every conversation between computers has the same shape. One side asks. The other side answers.", tail: 1.4 },
    s02: { lead: 0.6, text: "The side that asks is the client. A browser, a phone app, a chat window, or one of our own programs asking another one for something.", tail: 1.4 },
    s03: { lead: 0.6, text: "The side that answers is the server. It waits for requests and sends back responses. The question is called a request: give me an answer, store this document, search for these words. The reply is called a response: the answer, a confirmation, or an error.", tail: 1.4 },
    s04: { lead: 0.6, text: "Here is the important part: client and server are roles, not machines. In our pipeline, the retrieval step serves the chat window. At the same moment, it is a client of the index, and a client of the language model. Same program, two roles.", tail: 1.4 },
    s05: { lead: 0.6, text: "Every request takes time. It travels over the network, waits its turn, gets processed, and the answer travels back. That total time, from asking to having the answer, is called latency. Designers care about it for two reasons. Users feel it. And it adds up: if one question passes through five parts in a row, the user waits for all five.", tail: 1.4 },
    s06: { lead: 0.6, text: "Let's get a feel for how big these waits are. The real numbers are tiny, so we'll stretch them. Pretend one billionth of a second takes one whole second.", tail: 1.4 },
    s07: { lead: 0.6, text: "Reading something from the computer's memory takes under two minutes on that scale. A quick errand.", tail: 1.4 },
    s08: { lead: 0.6, text: "Reading from a fast disk takes about a day.", tail: 1.4 },
    s09: { lead: 0.6, text: "A round trip to another machine in the same data centre takes about six days.", tail: 1.4 },
    s10: { lead: 0.6, text: "Sending a request to another continent and getting the answer back takes about five years.", tail: 1.4 },
    s11: { lead: 0.6, text: "And a language model writing a paragraph? On this scale, about a century, or more.", tail: 1.4 },
    s12: { lead: 0.6, text: "Put the real numbers side by side, and a trip between continents is roughly a million times slower than reading from memory. These are rough orders of magnitude, not exact figures. But the gaps between them are what matter.", tail: 1.4 },
    s13: { lead: 0.6, text: "Three lessons come out of that.", tail: 1.4 },
    s14: { lead: 0.6, text: "First: memory is fast, disks are slower, and networks are slower still. Keeping things close is the main idea behind caching, which we'll meet in Module 6.", tail: 1.4 },
    s15: { lead: 0.6, text: "Second: distance matters. Light in a cable takes time to cross an ocean, and no budget makes it faster. A model hosted on another continent adds a tenth of a second or more to every call, before it even starts thinking. Putting data near its users is the idea behind content delivery networks, in Module 4.", tail: 1.4 },
    s16: { lead: 0.6, text: "Third, and most important for us: in a question-answering system, the language model dwarfs everything else. A search takes tens of milliseconds. The answer takes seconds. So saving a few milliseconds on search matters much less than avoiding model calls we don't need. If the model takes three seconds, a search that takes thirty milliseconds instead of ten makes no visible difference. If the search takes two seconds, then it does.", tail: 1.4 },
    s17: { lead: 0.6, text: "One more idea: hops. A hop is one request from one part to another. If a question goes from the chat window, to retrieval, to the index, back to retrieval, to the model, and back again, every one of those hops adds network time, and another chance that something is slow.", tail: 1.4 },
    s18: { lead: 0.6, text: "Separate parts are often worth it, because they're easier to change and to grow. But every hop should earn its place.", tail: 1.4 },
    s19: { lead: 0.6, text: "Writing down who is the client of whom also shows you who waits for whom. A part that waits on many others is only as fast as the slowest of them.", tail: 1.4 },
    s20: { lead: 0.6, text: "Let's walk our question path, with example timings. These are rough guesses, not measurements of our system. First hop: the chat window sends the question to the retrieval service. Tens of milliseconds over the network. Second hop: retrieval asks an embedding service to turn the question into numbers. Tens to hundreds of milliseconds. Third hop: retrieval searches the index. Tens of milliseconds. Fourth hop: retrieval asks the language model to write the answer. One to several seconds. And fifth: the answer goes back to the chat window. Tens of milliseconds again.", tail: 1.4 },
    s21: { lead: 0.6, text: "Even as guesses, the shape is clear. The answer step is the biggest share by far. And remember “answers in under five seconds” from Module 0? That is a latency budget. Knowing roughly where the seconds go tells you which parts can afford to be slow.", tail: 1.4 },
    s22: { lead: 0.6, text: "So the questions for the team are these. Where does each part run, and how far apart are they? Is the language model in another region, or run by another company? And is anything on the question path doing work that could be done ahead of time, on the document path?", tail: 1.4 },
    s23: { lead: 0.6, text: "You can see latency for yourself right now. Open any web page, then open your browser's developer tools. It's usually the F12 key, or right-click and choose Inspect. Pick the Network tab, and reload the page. Count how many requests one page makes. Find the slowest one, and hover over its timing bar.", tail: 1.4 },
    s24: { lead: 0.6, text: "What you'll see is that a single page often makes dozens of requests. And much of each request's time is spent waiting and connecting, not downloading. That waiting is latency, and it's what this module is about.", tail: 1.4 },
    s25: { lead: 0.6, text: "For your design note, list the hops on our question path, and next to each one, where it runs. Our machines? A cloud region? Another company? Mark whether you know its typical time. The ones you can't put a time on are the measurements to ask for.", tail: 1.4 },
    s26: { lead: 0.6, text: "Next: when one part calls another, what exactly is it calling? That's an API.", tail: 1.4 }
  };
  function words(key) {
    const n = NARR[key], real = g.NARR_TIMES && g.NARR_TIMES[key];
    if (real) return { words: real.words.map((w) => ({ w: w.w, start: +(n.lead + w.start).toFixed(3), end: +(n.lead + w.end).toFixed(3) })),
                       duration: +(n.lead + real.speech + n.tail).toFixed(2) };
    let t = n.lead; const out = [];
    for (const w of n.text.split(/\s+/)) {
      const core = w.replace(/[^A-Za-z']/g, '');
      const d = 0.26 + 0.034 * core.length;
      out.push({ w, start: +t.toFixed(3), end: +(t + d).toFixed(3) });
      t += d;
      if (/[.?!]$/.test(w)) t += 0.45; else if (/[:]$/.test(w)) t += 0.3; else if (/[,]$/.test(w)) t += 0.15;
    }
    return { words: out, duration: +(t + n.tail).toFixed(2) };
  }
  // Start time of the first word of `phrase` (searched from word index `from`).
  function at(key, phrase, from = 0) {
    const ws = words(key).words, p = phrase.toLowerCase().split(/\s+/);
    const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
    for (let i = from; i <= ws.length - p.length; i++)
      if (p.every((x, j) => norm(ws[i + j].w) === norm(x))) return ws[i].start;
    throw new Error('phrase not found: ' + phrase);
  }
  g.NARR = { NARR, words, at };
})(typeof window !== 'undefined' ? window : globalThis);
