// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a busy café that takes orders on a notepad at the counter. The cashier says got it, the moment she writes the order down.", tail: 1.4 },
    s02: { lead: 0.6, text: "Every half hour, someone carries the notepad's pages to the office and types them into the accounts. Customers never wait for the typing.", tail: 1.4 },
    s03: { lead: 0.6, text: "But if the notepad is lost before it reaches the office, those orders vanish from the accounts. Even though every customer was told: got it.", tail: 1.4 },
    s04: { lead: 0.6, text: "That's write-behind, also called write-back. The application writes to the cache and gets its OK straight away. The cache saves the change to the database later, in the background, often in batches.", tail: 1.4 },
    s05: { lead: 0.6, text: "Compare it with write-through. There, the OK waited for both saves. Here, it waits for one. The fast one.", tail: 1.4 },
    s06: { lead: 0.6, text: "What does that buy? Writes are very fast, because the writer only waits for memory. Bursts are absorbed: a thousand changes in one second, passed on at a pace the database can handle. And batches are cheaper. A hundred changes in one go cost much less than a hundred separate saves. If the same value changes ten times before the batch goes out, only the last one needs saving.", tail: 1.4 },
    s07: { lead: 0.6, text: "Now the heart of this lesson. Between the OK and the save, the only copy of the change is in the cache, usually in memory. If that machine crashes, restarts, or is replaced in that window, the changes are gone. And everyone who wrote them was already told OK.", tail: 1.4 },
    s08: { lead: 0.6, text: "How much can be lost? It's simple arithmetic. Writes per second, times seconds between saves. Say fifty writes a second, saved every thirty seconds. That's up to one thousand five hundred confirmed writes sitting in the cache at any moment. A crash at the wrong second loses all of them.", tail: 1.4 },
    s09: { lead: 0.6, text: "Shorter intervals lower the risk, and give up some of the batching. Some products keep a log on disk, or a copy on a second machine. That shrinks the risk again. None of it makes the risk zero.", tail: 1.4 },
    s10: { lead: 0.6, text: "And the loss is silent. Nobody gets an error. The writes were confirmed, and then they weren't there.", tail: 1.4 },
    s11: { lead: 0.6, text: "There are other costs. The database is always a little behind, so anything that reads it directly sees old data. If one change in a batch is rejected, the writer is long gone and can't be told. And it's the most complex pattern in this module: background saving, retries, monitoring, and a plan for a crash.", tail: 1.4 },
    s12: { lead: 0.6, text: "In module seven you'll meet a safer tool for the same wish: a durable queue. Changes wait somewhere that stores them safely, and a worker saves them later. Most of the speed, most of the risk removed.", tail: 1.4 },
    s13: { lead: 0.6, text: "So in our pipeline, ask one question of every piece of data. If the last thirty seconds of changes vanished, would anyone be harmed?", tail: 1.4 },
    s14: { lead: 0.6, text: "Usage counters, like how often each document was cited? No real harm. A dashboard is off by a fraction of a percent.", tail: 1.4 },
    s15: { lead: 0.6, text: "Last used times, for tidying up? Harmless.", tail: 1.4 },
    s16: { lead: 0.6, text: "Thumbs up and down on answers? Usually fine, unless they feed something stricter.", tail: 1.4 },
    s17: { lead: 0.6, text: "But permission changes? If remove this person from Finance sits in a cache and is lost, the person keeps access, and nobody knows. Never write-behind.", tail: 1.4 },
    s18: { lead: 0.6, text: "Document deletions and takedowns? Never. Ingestion progress, which documents were collected at which version? Losing it means documents silently skipped, or embedded twice. Audit records? A log with silent gaps defeats its purpose.", tail: 1.4 },
    s19: { lead: 0.6, text: "Remember what OK means here. Not saved. Just: the cache has it. Everyone who relies on that OK has to be fine with the difference. If you can't name the data, the window, and why losing that window is acceptable, use write-through or a queue instead.", tail: 1.4 },
    s20: { lead: 0.6, text: "Here's the trap in the exercise on the page. Someone says: there are only twenty permission changes a day, so the risk is tiny. The chance is small. But risk is chance times harm. And here the harm is a security failure.", tail: 1.4 },
    s21: { lead: 0.6, text: "The arithmetic in the exercise is quick. Forty cited counts a second, saved every sixty seconds. That's two thousand four hundred writes a crash could lose. Shorten the interval to five seconds, and it's two hundred. For a counter, either is fine. For anything that controls access, even one is too many.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, list the data the pipeline writes at high volume. For each, write how much loss is acceptable. None, a few seconds, or a few minutes. And name at least one thing that must never be confirmed before it's saved.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next, the last pattern: refresh-ahead, where the cache reloads popular answers before they expire.", tail: 1.4 }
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
