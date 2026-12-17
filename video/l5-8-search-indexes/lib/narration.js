// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Open a thick cookbook at the back. There's an index. Words in alphabetical order, and next to each word, the pages where it appears. Saffron: pages forty-one, one hundred and twelve, two hundred and thirty.", tail: 1.4 },
    s02: { lead: 0.6, text: "If you want every recipe with saffron, you don't read the whole book. You look up one word, and you get the pages.", tail: 1.4 },
    s03: { lead: 0.6, text: "A search index does exactly that, for a whole collection of text.", tail: 1.4 },
    s04: { lead: 0.6, text: "It's called an inverted index, because it turns the documents inside out. Instead of “this document contains these words”, it stores “this word appears in these documents”. Building it happens when a chunk is added. Split the text into words. Tidy them up, so capital letters don't matter, and “sign”, “signed” and “signing” all match. Then add the chunk to each word's list.", tail: 1.4 },
    s05: { lead: 0.6, text: "At question time, the search looks up a few lists and combines them. That takes milliseconds, even over millions of chunks, because the hard work was done in advance.", tail: 1.4 },
    s06: { lead: 0.6, text: "But lots of chunks will match at least one word. Which come first? You don't need the formula. You need three ideas.", tail: 1.4 },
    s07: { lead: 0.6, text: "One. Rare words count more. “Sign” appears in thousands of chunks. “E four oh one two” appears in three. A match on the rare word is far more likely to be what you want.", tail: 1.4 },
    s08: { lead: 0.6, text: "Two. More mentions count more, but only up to a point. Four mentions probably means the chunk is about it. Forty mentions isn't ten times better.", tail: 1.4 },
    s09: { lead: 0.6, text: "Three. A match in a short chunk weighs a bit more than the same match buried in a very long one.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now, why do we need this at all, if we have vector search?", tail: 1.4 },
    s11: { lead: 0.6, text: "Because embeddings blur exact strings. To an embedding model, error E four oh one two and error E four oh two one look almost the same. Both are just “some error code”. The same goes for product names, version numbers, ticket numbers, people's names. Someone who types the code wants the runbook for that exact code. Keyword search gets it right, because the code is a rare, exact word.", tail: 1.4 },
    s12: { lead: 0.6, text: "And the reverse is true too. Someone who types “I can't get into my account” won't find a page called “Resetting your sign-in credentials” by keywords. Vector search will.", tail: 1.4 },
    s13: { lead: 0.6, text: "Each one misses what the other finds. And here's the nasty part. When retrieval misses the right chunk, the model still writes a fluent answer, from the wrong chunks. Nobody sees an error.", tail: 1.4 },
    s14: { lead: 0.6, text: "So many systems run both searches for every question, and merge the results. That's hybrid search.", tail: 1.4 },
    s15: { lead: 0.6, text: "The two searches score on different scales, so you can't just add the scores. The simple way is to merge by position. First place on a list earns the most points, second a bit less, and so on. Add up each chunk's points from both lists. A chunk that's near the top of both lists beats a chunk that's first on one list and missing from the other. This is called rank fusion, and it needs no tuning to get started.", tail: 1.4 },
    s16: { lead: 0.6, text: "Some systems add one more step, a re-ranker. A model reads the question next to each of the top twenty or so chunks, and puts them in a better order. It's slower and costs more, but it often helps.", tail: 1.4 },
    s17: { lead: 0.6, text: "What does hybrid search cost? Two indexes to build, keep fresh and keep secure. Two searches per question, though they run at the same time. And one more setting to tune.", tail: 1.4 },
    s18: { lead: 0.6, text: "And one rule that's easy to forget. Every rule that applies to the vector index applies to the keyword index too. Freshness. Deletion. And above all, the permission filter. A filter on one index and not the other is still a leak.", tail: 1.4 },
    s19: { lead: 0.6, text: "Try it on paper with five tiny chunks. One about error E four oh one two, one about E four oh two one, one about getting into your account, one about expired sign-in tokens, and one about the holiday calendar. Rank them for the question “E four oh one two, sign in”, first by keywords, then by meaning, then merge the two lists by position. You'll see the right chunk come out clearly on top, and the look-alike error code drop down the list. And you'll notice that the account chunk is only ever found by meaning.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, write down whether we run keyword search, which exact terms our users type, with real examples if you can find them, how we merge the two lists, and how we make sure permissions and deletions apply equally to both.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, we put everything together. We've now met every kind of store. So how do you choose one for each kind of data?", tail: 1.4 }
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
