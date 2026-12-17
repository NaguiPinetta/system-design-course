// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think of the coat check at a theatre. You hand over your coat, and you get a ticket. Number two hundred and fourteen. At the end of the evening, you hand back the ticket and get your coat.", tail: 1.4 },
    s02: { lead: 0.6, text: "The attendant never asks what colour it is. Never searches the racks. Doesn't need to know a thing about coats. Ticket in, coat out, in seconds.", tail: 1.4 },
    s03: { lead: 0.6, text: "But ask the attendant, which coats are red? And the only way to answer is to walk every single rack.", tail: 1.4 },
    s04: { lead: 0.6, text: "That's a key-value store. Every item is a key, the ticket, and a value, the coat. It does three things. Put: store this value under this key. Get: give me the value for this key. Delete: remove this key.", tail: 1.4 },
    s05: { lead: 0.6, text: "The store never looks inside the value. It could be a word, a page of text, a list of numbers. To the store, it's just a parcel. And because it only ever finds things by key, it can be extremely fast, often well under a millisecond. It also spreads easily over many machines, because the key itself decides which machine holds the item. That's the hashing from the last lesson but one.", tail: 1.4 },
    s06: { lead: 0.6, text: "What it can't do comes from the same simplicity. No questions about what's inside. No joins. Usually no transactions across several keys.", tail: 1.4 },
    s07: { lead: 0.6, text: "So with a key-value store, the keys are the design. A common habit is to build keys from parts, separated by colons. Chunk, colon, the chunk id. Doc, colon, the document id, colon, status.", tail: 1.4 },
    s08: { lead: 0.6, text: "A good key can be built from what you already know at the moment you need the value. It's unique. And it spreads well, so no single key gets all the traffic.", tail: 1.4 },
    s09: { lead: 0.6, text: "Two more things to know. Many key-value stores let you give a key a time to live. After, say, twenty-four hours, it disappears on its own. Perfect for locks, sessions and temporary results.", tail: 1.4 },
    s10: { lead: 0.6, text: "And some key-value stores keep everything in memory. That's why they're so fast. But a crash can lose the latest changes. Before you trust one with data you can't rebuild, find out how it's set up.", tail: 1.4 },
    s11: { lead: 0.6, text: "A document store is the next step up. It still keeps each item under a key, but the value is a document. A self-contained record with named fields, which can hold lists and nested parts. And here's the difference: a document store can look inside. Find the documents where the source is the wiki and the status is failed. That works.", tail: 1.4 },
    s12: { lead: 0.6, text: "Document stores are attractive for three reasons. Flexible shape: a ticket and a wiki page can have different fields, in the same collection. One read gets the whole record, no joins. And the records look like what programs already work with.", tail: 1.4 },
    s13: { lead: 0.6, text: "But there are costs. Links between records are weak, so you end up doing joins in your own code, or copying data. Big documents that keep growing get slow. And flexible means unchecked. One writer saves status with a small s, another with a capital S, a third forgets it. The structure still exists. It just lives in every program that reads the data now.", tail: 1.4 },
    s14: { lead: 0.6, text: "Here's a neat way to remember them. A key-value store is a document store that never looks inside. A document store is a key-value store that does.", tail: 1.4 },
    s15: { lead: 0.6, text: "In our pipeline, there are several perfect key-value jobs.", tail: 1.4 },
    s16: { lead: 0.6, text: "The seen-before check. The key is a fingerprint of the cleaned text. Before chunking and embedding a document, ingestion asks: is this fingerprint already here? If yes, it skips the expensive steps.", tail: 1.4 },
    s17: { lead: 0.6, text: "Chunk text. When retrieval returns chunk ids, the question service fetches their text in one batch of gets.", tail: 1.4 },
    s18: { lead: 0.6, text: "Work locks. A worker taking a document sets a lock with a time to live of, say, fifteen minutes. If the worker crashes, the lock expires on its own, and someone else picks the document up.", tail: 1.4 },
    s19: { lead: 0.6, text: "And processed-document records fit a document store. Each one holds the cleaned text, the common fields, and whatever extra fields its source provides.", tail: 1.4 },
    s20: { lead: 0.6, text: "But keep the metadata store relational. Sources, teams, permissions and jobs have lots of links, and need transactions.", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, list every lookup that always uses one key. Write the key pattern, the value, whether it needs a time to live, and whether losing it in a crash is acceptable. And write down the fields every processed-document record must have, flexible store or not.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next, two more families of databases. Wide-column stores, built for enormous volumes of writes, and graph databases, built for following links. Wide-column and graph databases.", tail: 1.4 }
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
