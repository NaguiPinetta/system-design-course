// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Back to the librarian's desk. But now the library has an editor who changes the answers.", tail: 1.4 },
    s02: { lead: 0.6, text: "With cache-aside, the editor updates the shelves, and the cards on the desk stay wrong until they expire, or until someone throws them away. The librarian only finds out about changes by accident.", tail: 1.4 },
    s03: { lead: 0.6, text: "So the library makes a new rule. Every change goes through the desk. The editor hands the new answer to the librarian. She updates her card, walks it to the shelves, and only then says: done.", tail: 1.4 },
    s04: { lead: 0.6, text: "The desk is never behind the shelves, because the desk is how changes reach the shelves.", tail: 1.4 },
    s05: { lead: 0.6, text: "That's write-through. Every write goes to the cache and to the database together, and it's confirmed only when both have it.", tail: 1.4 },
    s06: { lead: 0.6, text: "In some products the cache passes the write on by itself. In others, the application writes to both. For a designer, what matters is the promise: after a confirmed write, the cache and the database agree.", tail: 1.4 },
    s07: { lead: 0.6, text: "What does that buy you? Reads after a write are fresh. The next read is a hit, with the new value. Nothing is lost if the cache dies, because the database already has every confirmed write. And it's easy to reason about. One path for changes, one promise.", tail: 1.4 },
    s08: { lead: 0.6, text: "What does it cost? Every write is slower. The writer waits for two saves instead of one. For things written rarely and read often, that doesn't matter. For things written constantly, it adds up.", tail: 1.4 },
    s09: { lead: 0.6, text: "The cache also fills with things nobody reads. Every write lands in it, whether or not anyone will ask. The usual fix: give these entries a time to live too, so unread ones fall out.", tail: 1.4 },
    s10: { lead: 0.6, text: "A restarted cache starts empty, because write-through only fills it on writes. So it's almost always paired with cache-aside for reads. On a miss, fetch and fill, as before.", tail: 1.4 },
    s11: { lead: 0.6, text: "And the promise only holds if every change goes through the path. If someone edits the database directly with a script, the cache never hears about it.", tail: 1.4 },
    s12: { lead: 0.6, text: "One more trap. The two saves can disagree. If the cache save works and the database save fails, the cache now holds something the database doesn't. A simple rule helps: save to the database first, then update the cache.", tail: 1.4 },
    s13: { lead: 0.6, text: "Where does this fit in our pipeline? Most of what we cache is produced by reading. Answers, search results. Nobody writes them. So write-through doesn't fit answers. What changes there is the documents behind them, and the right response to that is invalidation.", tail: 1.4 },
    s14: { lead: 0.6, text: "Write-through fits where the pipeline writes something that is then read many times.", tail: 1.4 },
    s15: { lead: 0.6, text: "Document records. Each document has a version, a title, a link, and who may read it. The question service reads these constantly. The workers write them when something changes. Write through, and every read after an update sees the new version.", tail: 1.4 },
    s16: { lead: 0.6, text: "Permission data. Who belongs to which group, and which groups may read each document. Read on every question. A person removed from a group must lose access now, not in an hour. Write-through keeps the cached copy in step with every change that goes through the pipeline.", tail: 1.4 },
    s17: { lead: 0.6, text: "Two honest cautions there. Changes made outside the pipeline, in the company directory say, don't go through this path. They still need a short time to live, or a notification. And for the most sensitive checks, many teams don't cache permissions at all. They read them fresh every time.", tail: 1.4 },
    s18: { lead: 0.6, text: "And the embedding cache. When a worker embeds a chunk, it writes the result to the index and to the cache together. Next time the same text shows up, it's a hit.", tail: 1.4 },
    s19: { lead: 0.6, text: "Try the exercise on the page. Five pieces of data, three choices. Notice that more than one answer can be defensible, as long as you can say how long a change may take to show.", tail: 1.4 },
    s20: { lead: 0.6, text: "Let's walk through two of them. The record for each document, read on every answer to show sources, and updated when the document changes. That's write-through plus cache-aside. It's read far more often than it's written, and readers must see the new version at once. A log of every question, written once and read in a monthly report? Don't cache it at all. It would only take space.", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, list the data the pipeline writes and then reads on every question. For each, choose write-through, cache-aside, or no cache. And write down how long a change may take to show.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next, the risky cousin: write-behind, where the OK comes before the save.", tail: 1.4 }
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
