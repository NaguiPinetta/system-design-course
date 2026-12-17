// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant which database you should use for your knowledge pipeline, and you'll get a shopping list. A vector database for embeddings. A relational database for metadata. A cache. Maybe a graph database, for relationships.", tail: 1.4 },
    s02: { lead: 0.6, text: "The products might be good ones. But the question was the wrong shape. It asks about the furniture before anyone has described the food.", tail: 1.4 },
    s03: { lead: 0.6, text: "So start with what you give it. The kinds of data, one per line. Source files, cleaned text, chunks, embeddings, metadata and permissions, processing records, jobs, logs, cached answers. The numbers from your estimation sheet, marked as known or guessed. How each kind is written and read, and how fresh it must be. Which data is sensitive. And what the team already runs.", tail: 1.4 },
    s04: { lead: 0.6, text: "Then ask for the data placement list back. One row per kind of data. And one rule: describe the access pattern, the consistency need and the size, before naming any store.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's a reply to that kind of prompt.", tail: 1.4 },
    s06: { lead: 0.6, text: "Embeddings, in a vector database, with the permission groups stored next to each vector so search can filter. Good. Metadata and permissions in the relational database we already run. Good.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then: chunk text stored with the vectors, and no search index needed, because vector search handles meaning. Stop there. Vector search blurs exact terms. Error codes, product names, ticket numbers. Dropping keyword search is a quality loss nobody will see.", tail: 1.4 },
    s08: { lead: 0.6, text: "Next: question logs in a wide-column store, for scalability. Which number needs that? Six thousand questions a day is about two million rows a year. A table in the database we already run is fine for years. “For scalability”, with no number, is a reason to push back.", tail: 1.4 },
    s09: { lead: 0.6, text: "Then: cached answers, keyed by the question text. But two people with different permissions can ask the same question, and must get different answers. That key could hand one person's answer to someone else.", tail: 1.4 },
    s10: { lead: 0.6, text: "And something's missing. Permissions now live in two places. Who updates the copy next to the vectors when someone changes team? And what happens when the embedding model changes?", tail: 1.4 },
    s11: { lead: 0.6, text: "The best line? Jobs in a table in the existing database, with its limit stated as an assumption. Reuse, with honesty about when to change.", tail: 1.4 },
    s12: { lead: 0.6, text: "When a placement comes back, check it. Does every row describe the data before naming a store? Do the sizes match your estimation sheet? Are permissions in a store with strong guarantees? Wherever data is copied, who updates the copy? Is keyword search still there? Does the permission filter run in both indexes, and in the cache? Is there a plan to re-embed? And can you point to the row that needs each new store?", tail: 1.4 },
    s13: { lead: 0.6, text: "Here's a trick. Ask the assistant to walk one permission change through its design. From “Ana leaves the support team” to the moment her next question can't see support documents any more. Every copy, and every delay, shows up in that walk.", tail: 1.4 },
    s14: { lead: 0.6, text: "This module adds the data placement list to the kit. One row per kind of data, from size and access pattern to the chosen store, backups and owner.", tail: 1.4 },
    s15: { lead: 0.6, text: "Now try it yourself. In lab eight, you'll place each piece of our data in a store, and compare with a worked answer. And in lab nine, you'll split a database by hand, and see what hot keys do.", tail: 1.4 }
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
