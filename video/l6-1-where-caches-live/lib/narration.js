// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a reference librarian who gets the same few questions all day long. Where is the holiday policy? How do I reset my password?", tail: 1.4 },
    s02: { lead: 0.6, text: "After the third time, she writes the answers on cards and keeps them on her desk. Now the common questions take a glance instead of a walk to the shelves. The rare ones still need the walk.", tail: 1.4 },
    s03: { lead: 0.6, text: "That desk of cards is a cache. A small, fast store that keeps copies of results that are slow or costly to make, so the next request for the same thing can reuse them. And notice: a cache never holds the only copy. The original is still on the shelves.", tail: 1.4 },
    s04: { lead: 0.6, text: "Three words come with every cache. A hit means the answer is on the desk, so it comes back at once. A miss means it isn't, so we do the slow work, and usually keep a copy for next time. And the hit rate is the share of requests that are hits. Forty out of a hundred is a forty percent hit rate.", tail: 1.4 },
    s05: { lead: 0.6, text: "The hit rate decides whether a cache is worth it. At two percent, it's mostly extra machinery. At sixty percent, more than half the slow work disappears.", tail: 1.4 },
    s06: { lead: 0.6, text: "Two limits shape every cache. First, it can't keep everything. Fast memory is expensive, so the cache has a size limit. When it's full, something has to go. The usual rule is least recently used: throw out the card nobody has looked at for the longest time. What was used recently tends to be used again.", tail: 1.4 },
    s07: { lead: 0.6, text: "Second, it can't keep anything forever. The original can change. If the holiday policy is updated, the card on the desk is now wrong. We call that stale. The simple protection is a time to live: after, say, an hour, the card is thrown away and the next request fetches a fresh one. The more precise protection is invalidation: throw the card away the moment the original changes. More precise, but harder, because something has to notice the change.", tail: 1.4 },
    s08: { lead: 0.6, text: "Now, where do caches live? One question can pass several of them.", tail: 1.4 },
    s09: { lead: 0.6, text: "The browser keeps files it has already downloaded. The server tells it how long, with the headers from lesson one point three.", tail: 1.4 },
    s10: { lead: 0.6, text: "A CDN keeps files that are the same for everyone, near the people. That was lesson four point one.", tail: 1.4 },
    s11: { lead: 0.6, text: "The web server at our front door can keep whole responses, but only ones that are identical for every caller.", tail: 1.4 },
    s12: { lead: 0.6, text: "The database keeps popular data in memory on its own. You tune that more than you design it.", tail: 1.4 },
    s13: { lead: 0.6, text: "And then there's the application: our own code, deciding what to keep. A search result, an answer, an embedding. Usually in a separate in-memory store that all copies of the service share. That's the cache this module is about.", tail: 1.4 },
    s14: { lead: 0.6, text: "Here's the pattern across all five. The closer a cache is to the person, the faster a hit, and the less it knows. A browser or a CDN can't check who is allowed to see what. The application can. So for our pipeline, anything that depends on who is asking can only be cached in the application.", tail: 1.4 },
    s15: { lead: 0.6, text: "What could our pipeline reuse? Three things, from safest to riskiest.", tail: 1.4 },
    s16: { lead: 0.6, text: "Embeddings of unchanged chunks. When a document is collected again, most of its chunks are often exactly the same. Embedding them again gives the same numbers and costs money. If the key is a fingerprint of the chunk's text, plus the model's name, an unchanged chunk is a hit. A changed chunk gets a new fingerprint. So this cache can't go stale.", tail: 1.4 },
    s17: { lead: 0.6, text: "Search results. Reusable when many people ask the same thing. But they go stale when documents change, and they differ by who is asking.", tail: 1.4 },
    s18: { lead: 0.6, text: "And whole answers. The biggest saving, and the biggest risk. Serve one to the wrong person and it's a leak. Serve it after the document changed, and it's wrong.", tail: 1.4 },
    s19: { lead: 0.6, text: "So here is the rule to remember. A cache key must include everything that changes the result. For an answer, that's the question, the permission scope of the person asking, and a version that changes when the documents change. The question text alone is never a safe key.", tail: 1.4 },
    s20: { lead: 0.6, text: "Try the exercise on the page: sixteen questions, once with an unlimited cache, then with room for only two answers, then three. You'll see the shape of real traffic: a few popular questions, and a long tail no cache can help.", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, list everything the pipeline could reuse. Embeddings, search results, answers, anything else. For each one, write the layer where it would live, and what its key must contain. Then mark every item whose key needs the permission scope. That list is the start of this module's kit piece.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next, we look at the most common way to fill a cache: cache-aside.", tail: 1.4 }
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
