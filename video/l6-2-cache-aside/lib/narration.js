// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Back to our librarian and her desk of answer cards. She never fills the desk in advance.", tail: 1.4 },
    s02: { lead: 0.6, text: "When a question comes in, she glances at the desk first. If the card is there, she reads it out. If not, she walks to the shelves, finds the answer, gives it, and on the way back she writes a card and puts it on the desk. Next time, it's there.", tail: 1.4 },
    s03: { lead: 0.6, text: "That's the cache-aside pattern. The cache sits to one side. It never talks to the database or the model by itself. The application is in charge.", tail: 1.4 },
    s04: { lead: 0.6, text: "Three steps. Ask the cache, using a key. On a hit, use the copy, and you're done. On a miss, do the slow work, give the result to the person, and store a copy in the cache, with a time to live.", tail: 1.4 },
    s05: { lead: 0.6, text: "Because nothing goes in until someone asks, it's also called lazy loading.", tail: 1.4 },
    s06: { lead: 0.6, text: "What does it do well? Only things people actually ask for get cached, so a small cache goes a long way when a few questions are popular. And if the cache breaks, nothing is wrong. Every request is a miss, slower and more expensive, but still correct.", tail: 1.4 },
    s07: { lead: 0.6, text: "What does it do badly? Every miss costs a bit extra: a trip to the cache, the full work, then a write. With a low hit rate, it's slower than no cache at all. The first person to ask always waits. And nothing updates an entry when its original changes. It stays stale until its time to live runs out, unless something deletes it.", tail: 1.4 },
    s08: { lead: 0.6, text: "There's one more trap. After a restart, the cache is empty. If lots of people ask the same popular question in that moment, they all miss, and the application does the same slow work dozens of times at once. That's called a cache stampede. The usual fix: let the first request do the work, and have the others wait a moment for its result.", tail: 1.4 },
    s09: { lead: 0.6, text: "When the original changes, the safe move is to delete the entry, not to write a new value into it. If two changes arrive close together and their updates land in the wrong order, the old value can win. A delete avoids that. The next request misses and fetches a fresh copy.", tail: 1.4 },
    s10: { lead: 0.6, text: "And the time to live is your safety net for everything invalidation misses. Set it from the freshness number you agreed in module three. If changes must show within thirty minutes, nothing lives in the cache longer than that.", tail: 1.4 },
    s11: { lead: 0.6, text: "In our pipeline, cache-aside fits all three things we could reuse.", tail: 1.4 },
    s12: { lead: 0.6, text: "Embeddings: before sending a chunk to the embedding service, look up a fingerprint of its text plus the model's name. No time to live needed. A changed chunk has a new fingerprint.", tail: 1.4 },
    s13: { lead: 0.6, text: "Search results: the key is the tidied question, the asker's permission scope, and the index version. Every time the index changes, the version goes up, and old entries are simply never asked for again. Simple, at the price of throwing away entries that were still correct.", tail: 1.4 },
    s14: { lead: 0.6, text: "Whole answers: the same key, plus the model and the instructions used. Here, many teams keep a list of the documents each answer cited. When one changes, they delete the answers that cited it.", tail: 1.4 },
    s15: { lead: 0.6, text: "Now, the permission scope. It doesn't have to be the person. If access is decided by groups, the key can be the asker's list of groups. People with the same groups share entries. Nobody shares with someone who can see more, or less. The more varied the groups, the lower the hit rate. That's a real cost, and it's the right trade. A lower hit rate is a cost. A leak is an incident.", tail: 1.4 },
    s16: { lead: 0.6, text: "And when a document is deleted, or its permissions tighten, don't wait for the time to live. Delete at once, or check permissions again on every hit.", tail: 1.4 },
    s17: { lead: 0.6, text: "Try the trace on the page. Six events, a thirty-minute time to live, and one document change. You'll find exactly one stale answer, and see what it costs to remove it.", tail: 1.4 },
    s18: { lead: 0.6, text: "Here's how the trace goes. A thirty-minute time to live, answers keyed by question and group. At minute zero, Sales asks. That's a miss. At minute five, Sales asks again. A hit. At minute ten, Legal asks the same question. That's a miss, because a different group means a different key. At minute twelve, the document behind the answer changes. At minute twenty, Sales asks again, and gets a hit. But it's the answer from minute zero, written before the change. That's the stale one. Now add invalidation: the change at minute twelve deletes both entries. Minute twenty becomes a miss, and Sales gets the new answer. One extra miss, and nothing stale.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, write the full key for answers, every part of it, including the permission scope. Then the time to live, with the freshness number it comes from. And then how a changed or deleted document removes the answers that depend on it.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next: what if the cache is updated every time we write? That's write-through.", tail: 1.4 }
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
