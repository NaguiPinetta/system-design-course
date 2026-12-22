// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Back at the librarian's desk. Her cards expire after an hour, so that a changed policy never stays wrong for long.", tail: 1.4 },
    s02: { lead: 0.6, text: "But the holiday policy card is read every few minutes, all day. Every hour, the moment it expires, the next person waits for a walk to the shelves. Then everyone after them gets the card again.", tail: 1.4 },
    s03: { lead: 0.6, text: "So she changes her habit. For the handful of cards she uses all the time, she watches the clock. When a card is in its last ten minutes and someone reads it, she reads it out as usual. Then, in a quiet moment, she fetches a fresh copy and replaces the card. It never expires while people are using it. Nobody waits.", tail: 1.4 },
    s04: { lead: 0.6, text: "That's refresh-ahead. The cache reloads popular entries before their time to live runs out, in the background, so the people asking never hit a miss.", tail: 1.4 },
    s05: { lead: 0.6, text: "A common rule: if an entry is read in the last fifth of its life, answer from the cache, and fetch a fresh copy behind the scenes. Entries nobody reads near the end just expire. Some designs use a fixed list instead: the fifty most popular items, refreshed on a timer.", tail: 1.4 },
    s06: { lead: 0.6, text: "What does it buy? Popular items never miss. You can keep a short time to live, so data stays fresh, without paying for it in waiting on the items that matter most. And no stampede at expiry, because the entry is replaced before that moment, with one request.", tail: 1.4 },
    s07: { lead: 0.6, text: "What does it cost? Wrong guesses waste work. Every refresh does the full work at the source. If nobody asks for the item again, that work was for nothing. Reading a database row? Nobody cares. A model call? That adds up.", tail: 1.4 },
    s08: { lead: 0.6, text: "Refreshes also load the source at times you don't choose, maybe in the middle of the busy hour.", tail: 1.4 },
    s09: { lead: 0.6, text: "And it's still not perfectly fresh. A refresh at minute fifty can miss a change at minute fifty-one. Refresh-ahead reduces waiting. It doesn't replace invalidation.", tail: 1.4 },
    s10: { lead: 0.6, text: "A close relative is warming: filling the cache on purpose before people arrive. After a restart, a deployment, or an index rebuild, run the most popular requests yourself, before opening the doors. No first wave of misses.", tail: 1.4 },
    s11: { lead: 0.6, text: "In our pipeline, ask two things. What does one refresh cost? And how often will the item be used?", tail: 1.4 },
    s12: { lead: 0.6, text: "Cheap and used constantly? Refresh ahead. The groups of the most active people. The list of sources. The records for documents cited in the most common answers.", tail: 1.4 },
    s13: { lead: 0.6, text: "Search results for the top questions? Worth considering. Some index work, no model call.", tail: 1.4 },
    s14: { lead: 0.6, text: "Whole answers? Only with numbers. Say the top fifty questions, for five common groups, refreshed every hour over a ten-hour day. That's two thousand five hundred model calls a day, used or not. If those questions are asked thousands of times a day, it pays. If they're asked a few times each, it doesn't.", tail: 1.4 },
    s15: { lead: 0.6, text: "There's a sharper version for answers: refresh on change. When a document cited by a top answer changes, delete that answer and make a fresh one straight away. Nobody sees the stale answer, and nobody waits for the new one.", tail: 1.4 },
    s16: { lead: 0.6, text: "And after an index rebuild, every cached result depends on the old index. Clear them, warm the cache with the top questions, then switch people over.", tail: 1.4 },
    s17: { lead: 0.6, text: "The long tail isn't worth refreshing. Refresh-ahead for a short, measured list. Cache-aside for everything else.", tail: 1.4 },
    s18: { lead: 0.6, text: "The exercise on the page compares a question asked a hundred and twenty times a day with one asked three times. Same rule, opposite answers.", tail: 1.4 },
    s19: { lead: 0.6, text: "Here's how it works out. The popular question is asked about twelve times an hour, and its answer expires every hour. With cache-aside, that's about ten misses a day: ten model calls, and ten people who wait. Refresh it every hour instead, and it's still about ten model calls, but nobody waits. Same cost, better experience. The rare question is asked three times a day, hours apart. Cache-aside costs three model calls. Refreshing it every hour would cost ten, to save three short waits. Refresh-ahead pays when an item is asked much more often than it expires.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, name what's worth refreshing ahead, with the cost of one refresh and how often it's used. And write down what happens to cached results when the index is rebuilt.", tail: 1.4 },
    s21: { lead: 0.6, text: "That completes the four patterns. Next, the capsule: deciding what to cache with an AI assistant, and catching the flaw it is most likely to make.", tail: 1.4 }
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
