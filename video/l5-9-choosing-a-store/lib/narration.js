// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think about a kitchen. There's a fridge, a freezer, a spice rack, a bread bin and a cupboard. Nobody argues about which one is the best. You ask questions about each food instead.", tail: 1.4 },
    s02: { lead: 0.6, text: "How often do I reach for it? How long must it keep? How much of it is there? How do I look for it?", tail: 1.4 },
    s03: { lead: 0.6, text: "Milk goes in the fridge door, because you grab it every day. Flour goes in the cupboard, because it keeps, and you take it in big scoops. The answer comes from the food, not from the furniture.", tail: 1.4 },
    s04: { lead: 0.6, text: "Choosing a data store works the same way. We've now seen all the furniture. Relational, key-value, document, wide-column, graph, vector and search. This lesson is the method for deciding what goes where. And it always starts from the data, never from the product.", tail: 1.4 },
    s05: { lead: 0.6, text: "For each kind of data, you answer four questions, in writing.", tail: 1.4 },
    s06: { lead: 0.6, text: "First, the access pattern. How is it written, and how is it read? Written once, or updated all the time? Read by its id? By a date range? By exact words? By meaning? Or “give me the next one”? This is usually the question that decides.", tail: 1.4 },
    s07: { lead: 0.6, text: "Second, the consistency need. What happens if someone reads old data, or a write gets lost? For permissions, old data can mean a leak, so it needs strong guarantees. For a usage dashboard, a minute of delay is fine.", tail: 1.4 },
    s08: { lead: 0.6, text: "Third, size and growth. Take the numbers from the estimation sheet. A few gigabytes fit almost anywhere. Hundreds of terabytes narrow the choice very fast.", tail: 1.4 },
    s09: { lead: 0.6, text: "Fourth, the query shape. Do you need joins? Counts? Nearest neighbours? The best match for some words? Or only fetch by key? Every store is fast at the shapes it was built for, and slow at the rest.", tail: 1.4 },
    s10: { lead: 0.6, text: "And then there's a fifth question, which people forget. What does one more store cost?", tail: 1.4 },
    s11: { lead: 0.6, text: "Every store you add is something the team has to run, learn, monitor, secure, back up and pay for. And it's one more place where permissions must be right. Using several kinds of store, each for what it does best, is normal. A knowledge pipeline needs a few. But when the fit is close, fewer is better. A relational database can be a small queue, or hold a log, and for modest sizes that can beat running another system.", tail: 1.4 },
    s12: { lead: 0.6, text: "Let's place our own data, using the example numbers.", tail: 1.4 },
    s13: { lead: 0.6, text: "Source files go in object storage. They're big, written once, read whole. Keep the versions, so you can clean them again without fetching them again.", tail: 1.4 },
    s14: { lead: 0.6, text: "Cleaned text goes there too. One file per document version, so you can re-chunk without re-cleaning.", tail: 1.4 },
    s15: { lead: 0.6, text: "Chunk text goes in the search index, because keyword search needs the words. And a copy sits next to the vectors, so the answer step can fetch it by id.", tail: 1.4 },
    s16: { lead: 0.6, text: "Embeddings go in the vector index. Nothing else searches by meaning at speed.", tail: 1.4 },
    s17: { lead: 0.6, text: "Document metadata and permissions go in a relational database. This is the row with the highest consistency need. Old permissions are a leak. We want transactions and strict rules.", tail: 1.4 },
    s18: { lead: 0.6, text: "Processing records go in the same database. One transaction can update a record and its metadata together.", tail: 1.4 },
    s19: { lead: 0.6, text: "Jobs go in a queue, which is built for handing out work. We'll see why in module seven.", tail: 1.4 },
    s20: { lead: 0.6, text: "Question and answer logs? About two million rows a year in our example. A relational table is fine for now. A wide-column store, if it grows a lot.", tail: 1.4 },
    s21: { lead: 0.6, text: "And cached answers go in a key-value store with an expiry. Module six covers the rules.", tail: 1.4 },
    s22: { lead: 0.6, text: "Now look at that list again, and ask: which of these can we rebuild if we lose it? The indexes, yes. The cache, yes. Even the cleaned text. But the permissions, the processing records, and possibly the source files, no. Those are our sources of truth. That tells you exactly where backups matter most.", tail: 1.4 },
    s23: { lead: 0.6, text: "In lab eight, you'll do this placement yourself, before looking at the answer. You'll find that several stores can be fine for the same data. The ones marked “rethink” almost always skipped one of the four questions. Usually consistency, or the query shape.", tail: 1.4 },
    s24: { lead: 0.6, text: "For your design document, fill in the data placement list, one row for each kind of data. Mark each row as a source of truth, or something we can rebuild. And for any store the team doesn't already run, add an entry to the decision log saying why.", tail: 1.4 },
    s25: { lead: 0.6, text: "Next, in the capsule, we ask an AI assistant to place the data for us, and see how to check what it says.", tail: 1.4 }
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
