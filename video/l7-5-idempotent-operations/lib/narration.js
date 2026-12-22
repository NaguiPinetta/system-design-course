// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A lift call button is idempotent. Press it once, the lift comes. Press it five more times, impatiently, and the lift still comes once.", tail: 1.4 },
    s02: { lead: 0.6, text: "A vending machine is not. Press “buy” twice, you get two cans, and you pay twice.", tail: 1.4 },
    s03: { lead: 0.6, text: "An operation is idempotent when doing it twice has the same effect as doing it once. “Set this document's status to indexed”: idempotent. “Add one to the count of indexed documents”: not. “Save chunk three of document forty-two under the name forty-two dash three”: idempotent. “Add chunk three as a new row”: not. Do it twice, and the index holds the same passage twice.", tail: 1.4 },
    s04: { lead: 0.6, text: "Why does this matter so much? Because of what a reliable queue can promise.", tail: 1.4 },
    s05: { lead: 0.6, text: "There are three possible promises. At most once: delivered once, or not at all. If something fails, the message is lost. At least once: delivered until somebody says done. Nothing is lost, but if a worker crashes after the work and before saying done, the message comes back. Some messages get processed twice. And exactly once: processed once, no more, no less. Across separate machines and networks, that can't be guaranteed in general. A worker that crashes at the wrong moment can't know whether its last write landed.", tail: 1.4 },
    s06: { lead: 0.6, text: "So most queues offer at least once. And the answer used almost everywhere is: at least once delivery, plus idempotent processing. The queue may deliver twice. The worker makes sure the second time changes nothing. From the outside, it looks like exactly once.", tail: 1.4 },
    s07: { lead: 0.6, text: "And duplicates don't only come from crashes. A producer times out and sends again. A source re-sends a webhook. Two scans overlap. Somebody clicks “re-index” twice. Somebody re-runs the whole batch, just to be safe. Treat duplicates as normal.", tail: 1.4 },
    s08: { lead: 0.6, text: "Four tools make repeated work harmless.", tail: 1.4 },
    s09: { lead: 0.6, text: "One: idempotency keys. Give each piece of work a unique name, and keep a list of names you've handled. Seen it? Skip it. New? Do it, and add the name. Payment systems do this, so a retried payment doesn't charge you twice.", tail: 1.4 },
    s10: { lead: 0.6, text: "Two: upserts. Short for update or insert. Write with a stable key, so writing again replaces instead of adding. For a chunk, the natural key is the document plus the chunk number. Write chunk forty-two dash three five times, and the index holds one. Store the version too, and refuse any write older than what's there. Then a delayed old message can't overwrite newer text.", tail: 1.4 },
    s11: { lead: 0.6, text: "Three: content hashes. A hash is a short fingerprint of some text. Same text, same fingerprint. Change one letter, and the fingerprint changes. Store the hash when you process a document. Next time a message says it changed, compute the hash again. Same as before? Nothing really changed. Skip the chunking and the embedding. That makes repeats cheap, not just harmless.", tail: 1.4 },
    s12: { lead: 0.6, text: "Four: write the “done” mark last. Keep a processed record: this document, with this hash, is fully done. Write it only after all the chunks are in. If the worker crashes before that, the next try sees no record and does the work again, safely, because of the upserts. Write it first, crash, and the next try sees “done” and skips a document that's only half in the index.", tail: 1.4 },
    s13: { lead: 0.6, text: "Why care? Because duplicate chunks hurt search directly. A passage that's in the index twice comes back twice, and pushes another useful passage out of the results. The model sees less variety.", tail: 1.4 },
    s14: { lead: 0.6, text: "And because idempotency is what makes every recovery tool safe. Redelivery, retries, re-running a batch, the nightly scan. They all repeat work. Idempotency is what lets the team say: just run it again.", tail: 1.4 },
    s15: { lead: 0.6, text: "In our pipeline, the worker can use all four at once. Fetch the document, compute its hash. Check the processed record. Same hash? Say done and stop. Otherwise chunk, embed, and upsert each chunk by document and chunk number. Remove any chunks the new version no longer has. Write the processed record. Then say done. Crash anywhere, and the retry overwrites instead of adding, or skips because it's already finished.", tail: 1.4 },
    s16: { lead: 0.6, text: "And one small bonus. Deleting is naturally idempotent. Deleting something that's already gone changes nothing. As long as “not found” counts as success, not as an error.", tail: 1.4 },
    s17: { lead: 0.6, text: "In lab twelve, try it both ways. With idempotency off, one crash leaves two duplicate chunks, and running the batch again doubles everything. Turn it on, and the index stays at exactly one copy of each chunk, no matter how often you run it.", tail: 1.4 },
    s18: { lead: 0.6, text: "Next, we put the whole module together: ingestion as a queue of jobs that can safely run twice, with retries, backoff, and a place for the jobs that never work.", tail: 1.4 }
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
