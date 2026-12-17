// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Every lesson in this module added one piece. Now let's put them together, and follow one document through a path that keeps working when things go wrong. Because they will.", tail: 1.4 },
    s02: { lead: 0.6, text: "Step one. A change is detected. Maybe the wiki sends a notification that the holiday policy page was edited. Maybe the nightly scan notices its fingerprint no longer matches. Either way, the detector does one thing. It puts a message in the job queue.", tail: 1.4 },
    s03: { lead: 0.6, text: "Step two. The message is small. The document's id, the source, and, if it knows them, the version or the fingerprint. Not the document itself. And because duplicates are normal, the detector doesn't need to worry whether it already sent this one. Sending twice is harmless.", tail: 1.4 },
    s04: { lead: 0.6, text: "Step three. One of several workers takes the job. The queue hides it until the worker says done.", tail: 1.4 },
    s05: { lead: 0.6, text: "Step four. Check, then work. The worker fetches the document and computes its fingerprint. Already done with this exact text? Say done, stop. Otherwise chunk it, embed it, and upsert each chunk under its document and number. Remove chunks the new version doesn't have. Write the processed record last. Then say done.", tail: 1.4 },
    s06: { lead: 0.6, text: "Step five. That processed record, one row per document, is what the check reads, what the nightly scan compares against, and what a person reads to answer: is my edit in search yet?", tail: 1.4 },
    s07: { lead: 0.6, text: "That's the happy path. Now the failures.", tail: 1.4 },
    s08: { lead: 0.6, text: "Most failures are temporary. The embedding service says “too many requests”. The source blinks. So the job goes back to be tried again. But not straight away. If a service is overloaded, retrying at once makes it worse. And if every worker does that, a wobble becomes a pile-up.", tail: 1.4 },
    s09: { lead: 0.6, text: "So each retry waits longer than the last. Thirty seconds, then a minute, two, four, eight. That doubling is called exponential backoff. And we add a little randomness to each wait, called jitter, so that a hundred jobs that failed together don't all come back together. If the service says how long to wait, listen to it.", tail: 1.4 },
    s10: { lead: 0.6, text: "But not every failure deserves a retry. A document deleted at the source won't come back by waiting. That's a “remove this document” job. A document we're not allowed to read needs a person, not a loop. Retry what can heal. Route the rest.", tail: 1.4 },
    s11: { lead: 0.6, text: "After a set number of tries, say five, the job stops retrying. It moves to a separate queue, the dead-letter queue. Nothing processes it automatically. It's a holding area for a person. Why did this fail five times? Once the cause is fixed, the jobs go back to the main queue. And because every step is idempotent, that's safe.", tail: 1.4 },
    s12: { lead: 0.6, text: "Without a dead-letter queue, a job that never works either retries forever, or quietly disappears.", tail: 1.4 },
    s13: { lead: 0.6, text: "Some jobs fail because of what they are. A nine-hundred-page scanned file that runs out of memory. A format the cleaner can't read. That's a poison message. Every worker that takes it, fails. Left alone, it crashes a worker, comes back, crashes the next one, and so on, while healthy jobs wait. The defences are the same: a timeout per task, a retry limit per message, and the dead-letter queue to take it out of circulation. And log the reason each time, so “it keeps crashing” becomes “big scanned files crash the cleaner”.", tail: 1.4 },
    s14: { lead: 0.6, text: "How do you know it's healthy? Watch a few numbers. The age of the oldest message in the queue: that's how stale search is right now. Jobs finished, against changes arriving. Retries per minute: a sudden jump usually means a shared service is struggling. And the dead-letter queue. Anything above zero needs a person.", tail: 1.4 },
    s15: { lead: 0.6, text: "And think about who looks. A dead-letter queue nobody checks is just a slower way of losing work. Name a person, and how often they look.", tail: 1.4 },
    s16: { lead: 0.6, text: "Put together, this design gives the people who run it one big gift. “Just run it again” becomes true. Re-send a batch, replay the dead letters, run an extra scan. Nothing doubles, nothing breaks.", tail: 1.4 },
    s17: { lead: 0.6, text: "In lab twelve, turn idempotency on but retry off, and crash the worker. Document four stays half indexed. Idempotency alone doesn't finish the work. It only makes repeating it safe. Turn retry on, and it's complete, with no duplicates. You need both.", tail: 1.4 },
    s18: { lead: 0.6, text: "For your design document, fill in the job template for the main job, and write down what happens to a document that fails five times, and who finds out.", tail: 1.4 },
    s19: { lead: 0.6, text: "Writing all that down is a lot of detail, and an AI assistant can help. Next, in the capsule, we describe a background job with an assistant, and check what comes back for the gaps this module taught us to look for.", tail: 1.4 }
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
