// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "When our chat window asks our pipeline a question, or our pipeline asks a model for an answer, they almost certainly speak the same language. It's called HTTP.", tail: 1.4 },
    s02: { lead: 0.6, text: "HTTP started as the way browsers fetch web pages. Today it's also how most programs talk to each other across the internet. Nearly every outside service we depend on speaks it, so its words turn up in their documentation, their error messages and their limits.", tail: 1.4 },
    s03: { lead: 0.6, text: "It's a protocol, which just means an agreed format. Who speaks first. What each message looks like. What each part means. And HTTP messages are readable text, which is part of why it spread so widely.", tail: 1.4 },
    s04: { lead: 0.6, text: "Every exchange is one request and one response.", tail: 1.4 },
    s05: { lead: 0.6, text: "The request has four parts. First, the method: what kind of action is this? Get means read something. Post means send something new, or ask for work to be done. There are others, for replacing, changing and deleting things.", tail: 1.4 },
    s06: { lead: 0.6, text: "Second, the address. What the request is about. Often it even has a version number in it, like “version two” of a search API. That's one common way of versioning, which we met in the last lesson.", tail: 1.4 },
    s07: { lead: 0.6, text: "Third, the headers. Extra information, as names and values. The most important one for us: who is asking, usually as an access token. Headers also say what format the body is in, and what format the client wants back.", tail: 1.4 },
    s08: { lead: 0.6, text: "And fourth, the body. The actual content. For a search, the question itself, and its options. Usually written as JSON, which is a simple text format of names and values.", tail: 1.4 },
    s09: { lead: 0.6, text: "The response has three parts. Headers and a body, like the request, plus a status code. A three-digit number that says how it went.", tail: 1.4 },
    s10: { lead: 0.6, text: "You don't need to memorise them. Just look at the first digit. Two hundreds: it worked. Three hundreds: look somewhere else. Four hundreds: you, the client, got something wrong. Five hundreds: the server got something wrong.", tail: 1.4 },
    s11: { lead: 0.6, text: "A few are worth knowing by name. Two hundred means OK. Two oh two means “accepted”: your work is queued, and the result comes later. Three oh four means “not modified”: use the copy you already have. Four oh three means “not allowed”. Four twenty-nine means “too many requests”. And five oh three means “unavailable for now”.", tail: 1.4 },
    s12: { lead: 0.6, text: "That split between the four hundreds and the five hundreds matters. A four hundred error, like “not allowed”, won't fix itself if you try again. You have to fix the request. A five hundred error, or a “too many requests”, often means “try again later”. Retry the wrong kind, and you waste effort. Retry too eagerly, and you can bury a service that's already struggling. Module eight has a name for that: a retry storm. So a good design says, for each caller, what it does with each family of errors.", tail: 1.4 },
    s13: { lead: 0.6, text: "One more property, and it's a big one. HTTP is stateless. Every request stands on its own. The server doesn't have to remember anything about the last one. That's why each request carries its access token, instead of signing in once.", tail: 1.4 },
    s14: { lead: 0.6, text: "And that's a big reason the web scales. If no server holds a conversation in memory, any copy of the server can answer any request. A service that does keep things in memory can't be copied so easily, not without extra work. We'll lean on that in Module 4.", tail: 1.4 },
    s15: { lead: 0.6, text: "HTTP also has caching built in. A response header can say how long a result stays valid, and browsers and caches respect it. That's Module six.", tail: 1.4 },
    s16: { lead: 0.6, text: "Finally, HTTPS. The same thing, inside an encrypted connection, so nobody in between can read or change the messages. For company documents and access tokens, it's the only option.", tail: 1.4 },
    s17: { lead: 0.6, text: "So what does this look like in our pipeline? The question API is most likely an HTTP API. You post a question, and you get an answer back. Long answers may be streamed: sent piece by piece as the model writes them. So the person sees text appearing, instead of staring at nothing until the whole reply is done.", tail: 1.4 },
    s18: { lead: 0.6, text: "The indexing API fits that two oh two pattern nicely. “Your document is queued.” And the result gets checked later.", tail: 1.4 },
    s19: { lead: 0.6, text: "And the model provider will answer “too many requests” when we go over its limits, and five hundred errors when it has a bad day. Our design needs a policy for both. Wait and retry, with longer and longer delays between tries? Put the work in a queue? Or tell the person to try again?", tail: 1.4 },
    s20: { lead: 0.6, text: "You can see all of this in your own browser. Open the developer tools, go to the Network tab like in lesson one point one, reload a page, and click on any request. Find its method, its address and its status code. Open the request headers and the response headers. Look for the content type, and for anything about caching. And if you can spot a request that didn't return two hundred, decide which family it belongs to.", tail: 1.4 },
    s21: { lead: 0.6, text: "What you should see is that every request has exactly the structure we just walked through. Most are gets, returning two hundred. Or three oh four, when the browser already has a cached copy.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design note, take each outside service our pipeline calls, the model provider and the sources, and write down what our pipeline should do on a four twenty-nine, and on a five hundred error. If the honest answer is “we don't know yet”, write that. It's a decision to make.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next: what's underneath HTTP. The connection itself, TCP, and its faster, rougher cousin, UDP.", tail: 1.4 }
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
