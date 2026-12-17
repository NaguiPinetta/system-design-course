// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "When one program needs something from another, it doesn't reach inside and help itself. It asks, in an agreed way. That agreed way is called an API, short for application programming interface.", tail: 1.4 },
    s02: { lead: 0.6, text: "Think of a restaurant menu. It tells you what you can order and what comes in each dish. You don't walk into the kitchen and tell the cook how to chop onions. And the kitchen can change its cooks, its ovens, its suppliers, and as long as the menu stays the same, you never notice.", tail: 1.4 },
    s03: { lead: 0.6, text: "An API is that menu. A contract between two programs.", tail: 1.4 },
    s04: { lead: 0.6, text: "Every contract has four parts. The operations: what can I ask for? The inputs: what must I send? The outputs: what comes back? And the errors: what can go wrong, and how will I know?", tail: 1.4 },
    s05: { lead: 0.6, text: "Take a search API. The operation is “search”. The inputs are the question, who is asking, and how many results you want. The output is a list of passages, each with its text, a link to its source, and a score. And the errors? “You're not allowed.” “The index is down, try later.” “The question is too long.”", tail: 1.4 },
    s06: { lead: 0.6, text: "That last part, the errors, is the one people forget. A good API says clearly how it fails, so the caller knows what to do next. Retry later. Show a message. Or give up. And that decision isn't something you bolt on at the end. Deciding what a caller does when the index is down is part of the design, and the error list is where it starts.", tail: 1.4 },
    s07: { lead: 0.6, text: "APIs are where designs draw lines. Each box in a container diagram usually offers one or more APIs, and each arrow is usually a call to one. If the chat window just sends a question and a user to the retrieval API, it doesn't need to know how the search works inside. Vector index, keyword index, or both. The team behind retrieval can switch indexes, add keyword search, change everything, and the chat window never breaks. That's the big benefit: parts can change independently.", tail: 1.4 },
    s08: { lead: 0.6, text: "APIs are also where requirements become concrete. “People only see documents they're allowed to see” sounds like a principle. In an API, it becomes: the search API requires the user's identity, and filters by it.", tail: 1.4 },
    s09: { lead: 0.6, text: "But once many programs depend on a contract, it's hard to change. Say ten tools call your search API, and you rename one input. All ten break. That's why APIs get version numbers, like “version two of the search API”. And it's why designers prefer changes that are backward compatible. Adding an optional input is safe, because existing callers simply ignore it. Removing or renaming one is not. There's an old rule of thumb for this: be strict about what you send, and tolerant about what you accept.", tail: 1.4 },
    s10: { lead: 0.6, text: "One more distinction. Some calls are synchronous: you ask, and you wait for the answer. A search works like that. It's simple, but the caller is stuck until the answer arrives. Others are asynchronous: you hand over the work, you get a receipt straight away, and the result comes later. Through another call, a notification, or by checking back. “Re-index ten thousand documents” should work like that. Nobody wants to wait an hour on an open line. Module seven is all about that second kind. For now, just remember that choosing between them is part of designing the API.", tail: 1.4 },
    s11: { lead: 0.6, text: "Our pipeline is full of APIs. Let's name them. There's the question API, which we offer to people and tools: a question and an identity go in, an answer with sources comes out. Inside the pipeline, there's the search API: question and identity in, ranked passages out. On the document path, there's an indexing API: “this document changed” goes in, and a receipt comes back. That one is asynchronous.", tail: 1.4 },
    s12: { lead: 0.6, text: "Then there are the ones we depend on. The source APIs: export or change feeds from the wiki, the docs site and the ticket system. And the model APIs, for embeddings and for writing answers, probably from an outside provider.", tail: 1.4 },
    s13: { lead: 0.6, text: "The outside ones come with their own contracts, their own limits and their own outages, and our design has to live with them. For example, if a model provider allows only a certain number of calls per minute, that number caps our pipeline's busiest moment, whatever else we build. So for each outside API, the team should know three things. Its limits. How it reports errors. And what happens to our pipeline when it's slow or down.", tail: 1.4 },
    s14: { lead: 0.6, text: "Here's an exercise. Pick one of those APIs, say the search API, and write its contract on half a page, in the four parts. Then ask yourself two things. Which input would be hardest to remove later, once many tools depend on it? And which error must every caller handle, and what should they do?", tail: 1.4 },
    s15: { lead: 0.6, text: "What you'll find is that writing the error list forces real decisions. For example: if the user's identity is missing, refuse. Don't search everything. That is the value of thinking in contracts.", tail: 1.4 },
    s16: { lead: 0.6, text: "For your design note, write the contract of our question API, the one people and tools use, in those four parts. Mark every input or output you're unsure of. The places where you hesitate are the decisions the team still has to make.", tail: 1.4 },
    s17: { lead: 0.6, text: "Next: the language most of these APIs speak on the web. HTTP.", tail: 1.4 }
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
