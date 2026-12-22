// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "HTTP lets programs send requests. But it doesn't say how to organise an API on top of it. What should the addresses look like? What should an operation be called? What comes back? Over the years, a few styles have become common. They're conventions more than technologies, and each one trades simplicity, flexibility and speed differently. Let's meet four.", tail: 1.4 },
    s02: { lead: 0.6, text: "The first is REST. REST organises everything around things. Nouns. Each thing gets an address, like “documents, forty-two”. And the HTTP methods are the verbs. Get it to read it. Put to replace it. Delete to remove it. Ask for “documents from the wiki”, and you get a list.", tail: 1.4 },
    s03: { lead: 0.6, text: "REST is the most common style for public APIs. It's easy to read, it works with ordinary web tools, and its answers to “get” can be cached. Its weak spot: not all work is a noun. “Re-index the whole wiki” is an action. So REST APIs end up inventing nouns like “re-index jobs” to express it.", tail: 1.4 },
    s04: { lead: 0.6, text: "The second style is RPC. Remote procedure call. Instead of nouns, it's organised around actions. Search documents. Re-index source. Get document. The caller asks the server to run a named operation, as if calling a function in its own program. It fits naturally when the work is action-shaped, and a lot of a pipeline's internal work is. The thing to watch: it can slowly grow into a long list of one-off operations.", tail: 1.4 },
    s05: { lead: 0.6, text: "The third is gRPC, a popular way of doing RPC fast. Both sides agree, in advance, on a precise description of every operation and every message. The messages travel in a compact binary form instead of readable text. So it's quick, it catches mismatches early, and it can stream data both ways. The trade-off: people can't read it, and browsers can't call it easily. So you mostly find it between services inside a system.", tail: 1.4 },
    s06: { lead: 0.6, text: "The fourth is GraphQL. One address, and a small query language. The client describes exactly which fields it wants. The title of document forty-two. Its owner's name. Its first three chunks. And it gets back exactly that, in one request.", tail: 1.4 },
    s07: { lead: 0.6, text: "That solves two everyday annoyances. The first is called over-fetching: getting a huge record when you only needed two fields. The second is under-fetching: needing five requests to gather things that belong together. The price is paid on the server. It has to handle any shape of question efficiently, guard against very expensive ones, and caching gets harder, because every query can be different.", tail: 1.4 },
    s08: { lead: 0.6, text: "So which one is best? None of them. Most real systems mix them. A public REST API for people and partners. gRPC between internal services. A queue for background work. The choice is made per boundary, not per company. And a good design says which style each boundary uses, and why, just like any other trade-off.", tail: 1.4 },
    s09: { lead: 0.6, text: "The style matters in practice, for two reasons. It shapes performance: many small REST calls where one GraphQL query would do, or readable text where a compact binary format would do, can cost real time on a busy path. And it shapes who can use your API. A browser or a partner can call REST easily. gRPC needs more setup.", tail: 1.4 },
    s10: { lead: 0.6, text: "When you read API documentation, and you'll read a lot of it, the style tells you how to read it. Resources and methods? REST. A list of operations? RPC. Files describing services and messages? gRPC. A schema and queries? GraphQL.", tail: 1.4 },
    s11: { lead: 0.6, text: "Here's a ten-minute exercise. Find the API documentation of a product you use. A vector database, a wiki, a ticket system, or a model provider. Most publish theirs. Decide which style it uses, from those clues. Then find two things: how it reports errors, and what its rate limits are. And finally, find one operation our pipeline would need, and write down its inputs and outputs.", tail: 1.4 },
    s12: { lead: 0.6, text: "What you'll usually find is that public APIs are REST-like, often with a few action-shaped addresses mixed in. Some also offer gRPC for speed. And the rate limits and error formats usually sit on a page of their own. Always read that page.", tail: 1.4 },
    s13: { lead: 0.6, text: "For our pipeline, here's a reasonable starting point. Something to discuss, not to adopt. For the question API, the one people and tools use, a simple HTTP API with JSON, because every tool can call it. And stream the answer as it's written.", tail: 1.4 },
    s14: { lead: 0.6, text: "For the internal calls on the question path, like retrieval to the index, or retrieval to the embedding service, use whatever the chosen products offer. Many vector databases and model providers offer both REST and gRPC.", tail: 1.4 },
    s15: { lead: 0.6, text: "The document path is action-shaped. “Process this changed document.” That's better served by a queue than by direct calls, and we'll design it properly in Module 7.", tail: 1.4 },
    s16: { lead: 0.6, text: "And for admin and reporting screens, if they need to pull together many related things, sources, documents, chunks and processing history, GraphQL can be convenient. If there are only a few screens, REST is simpler.", tail: 1.4 },
    s17: { lead: 0.6, text: "That's your design note. For each boundary in our pipeline, write the style you'd propose, and one reason. And mark the ones that depend on products we haven't chosen yet.", tail: 1.4 },
    s18: { lead: 0.6, text: "Next: before any of these calls can happen, a program has to find the server. That's DNS.", tail: 1.4 }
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
