// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant how to add caching to your knowledge pipeline, and you'll get a confident list. Cache the embeddings. Cache the search results. Cache the answers. Use an in-memory store. Set a time to live of an hour.", tail: 1.4 },
    s02: { lead: 0.6, text: "Most of it sounds right. What it usually leaves out is the part that makes caching safe. What goes into each key. And what removes an entry when the original changes. Without those, it's a plan for serving wrong answers quickly.", tail: 1.4 },
    s03: { lead: 0.6, text: "So start with what you give it. How often questions repeat, and how often documents change. How access works: how many permission groups, and the plain fact that answers differ by who is asking. The freshness number from module three. The cost of a model call. And the format you want back: one row per cached item, with the caching policy's columns, and every assumption labelled.", tail: 1.4 },
    s04: { lead: 0.6, text: "Plus one rule. No cache without saying what happens when the original changes. And no key for an answer without the permission scope.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's a reply to that kind of prompt.", tail: 1.4 },
    s06: { lead: 0.6, text: "Embeddings: the key is a fingerprint of the chunk text plus the model's name. No time to live, because a changed chunk gets a new key. That's the best row. It can't go stale, and it names its assumption.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then whole answers. The key is the question text. Time to live, twenty-four hours, to maximise the hit rate.", tail: 1.4 },
    s08: { lead: 0.6, text: "Stop there. Two problems. First, the key ignores permissions. An answer written for someone in Finance, citing a Finance-only document, gets served to the next person who types the same words. Whatever their access. With one document in five restricted, that's not rare. That's a leak built into the design.", tail: 1.4 },
    s09: { lead: 0.6, text: "And notice: the same reply put the permission groups into the key for search results. It got it right in one row and wrong in the next. So check every row.", tail: 1.4 },
    s10: { lead: 0.6, text: "Second, twenty-four hours breaks our freshness number, which was thirty minutes. And there's no invalidation at all. A changed document could stay wrong in answers for a whole day.", tail: 1.4 },
    s11: { lead: 0.6, text: "Then, permission lookups, with a write-behind cache, to keep writes fast. That's lesson six point four's warning. A lost permission change is silent, and leaves access in place. Speed is no reason here.", tail: 1.4 },
    s12: { lead: 0.6, text: "When a plan comes back, run a quick checklist.", tail: 1.4 },
    s13: { lead: 0.6, text: "Does every key include everything that changes the result? Is the permission scope in it, for anything filtered by access?", tail: 1.4 },
    s14: { lead: 0.6, text: "Is every time to live within the freshness number? Is there a trigger for changed, deleted, and newly restricted documents?", tail: 1.4 },
    s15: { lead: 0.6, text: "Do permission changes take effect at once, never through write-behind?", tail: 1.4 },
    s16: { lead: 0.6, text: "Does each pattern fit the data?", tail: 1.4 },
    s17: { lead: 0.6, text: "Is the hit rate argued from your numbers, and does it account for keys split by group?", tail: 1.4 },
    s18: { lead: 0.6, text: "What happens on a miss, and if the cache is down?", tail: 1.4 },
    s19: { lead: 0.6, text: "If anything is refreshed ahead, how many model calls a day does that cost?", tail: 1.4 },
    s20: { lead: 0.6, text: "And can every cache justify itself? If not, cross it out.", tail: 1.4 },
    s21: { lead: 0.6, text: "Here's a trick. Ask the assistant to play out one scenario. A Finance-only document changes at ten o'clock. At five past, someone in Support and someone in Finance ask the question it answers. What does each person see, from which cache, and why? Weak plans fall apart on that one walk-through.", tail: 1.4 },
    s22: { lead: 0.6, text: "This module adds one piece to the design kit: the caching policy. One row per cached item, with the key, the time to live, what removes it, and the risk if it's stale.", tail: 1.4 },
    s23: { lead: 0.6, text: "Now go and see the trade-offs move. In lab ten, you'll set the cache size and the time to live, change documents, and switch the permission group out of the key, and watch the leaks appear.", tail: 1.4 }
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
