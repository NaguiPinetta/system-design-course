// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant to design an ingestion job, and you'll get a tidy happy path. Watch for changes, queue a message, chunk, embed, write to the index. It reads well.", tail: 1.4 },
    s02: { lead: 0.6, text: "What it usually doesn't say is what happens when the worker crashes halfway. Or when the same message arrives twice. Or when one document fails every single time. And those are exactly the cases this module was about.", tail: 1.4 },
    s03: { lead: 0.6, text: "So give it what starts the job, the numbers, meaning normal changes a day, the biggest burst and the embedding limit, and what the queue promises. If unsure, say at least once. Ask for the job template's lines back, every number traced or labelled.", tail: 1.4 },
    s04: { lead: 0.6, text: "And add one instruction that does more work than all the others. For each step, say what happens if the worker crashes right after it, and what happens if the same message is processed twice.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's a reply to that kind of prompt.", tail: 1.4 },
    s06: { lead: 0.6, text: "The steps: take the message, fetch, chunk, embed, insert the chunks, mark the document processed, acknowledge. And further down, the crash line: if it crashes after inserting, the message comes back and is processed again.", tail: 1.4 },
    s07: { lead: 0.6, text: "Put those two lines together. Insert, then process again. That's every chunk of that document in the index twice. The reply wrote its own bug down and didn't notice. What it needs is an upsert by document and chunk number, a fingerprint check, and the processed record written after the chunks. That crash instruction is what exposed it.", tail: 1.4 },
    s08: { lead: 0.6, text: "Next: retry immediately, on any error, up to ten times. Three problems. Immediately means hammering a service that's already saying “too many requests”. Any error means retrying a deleted document ten times. And after ten tries, then what? No dead-letter queue. So a poison document either vanishes, or loops.", tail: 1.4 },
    s09: { lead: 0.6, text: "Then: twenty workers, to clear a ten-thousand-document burst in about four minutes. Do the arithmetic. Twenty workers at two a second is forty a second. The service allows twenty-four. So it takes about seven minutes, and eight of those workers just collect refusals. And nothing is left for questions, which use the same service.", tail: 1.4 },
    s10: { lead: 0.6, text: "And the only alert is on queue length. The age of the oldest message says far more about how stale search is. And nobody owns the job.", tail: 1.4 },
    s11: { lead: 0.6, text: "When a design comes back, run a checklist.", tail: 1.4 },
    s12: { lead: 0.6, text: "For every step that writes, does a second run add, or replace? Look for words like insert, append, add. Each one needs a stable key or a check.", tail: 1.4 },
    s13: { lead: 0.6, text: "Is the “done” mark written after the work, never before?", tail: 1.4 },
    s14: { lead: 0.6, text: "What happens on a crash after each step? Does anything end half done, with nothing to finish it?", tail: 1.4 },
    s15: { lead: 0.6, text: "Do retries have a limit, a growing wait, some randomness, and a list of failures that shouldn't be retried?", tail: 1.4 },
    s16: { lead: 0.6, text: "Where do failed jobs go, who looks, and can they be replayed safely?", tail: 1.4 },
    s17: { lead: 0.6, text: "Recompute the throughput yourself, capped by the shared limit. Ask what catches an event that never arrives. And look for an oldest-message alert, a dead-letter alert, and an owner.", tail: 1.4 },
    s18: { lead: 0.6, text: "Here's a trick. Ask the assistant to play one document through three bad days. The worker crashes after embedding. The same message arrives twice, a second apart. The document crashes the cleaner every time. Then ask: at the end of each day, what's in the index, and what's in the processed record? Tidy designs show their gaps when someone has to say what's actually stored.", tail: 1.4 },
    s19: { lead: 0.6, text: "This module adds the job and queue template to the design kit. One card per job, from trigger to owner. Paste it into an assistant's instructions and ask for one card per job.", tail: 1.4 },
    s20: { lead: 0.6, text: "Now go and see it for yourself. In lab eleven, flood a queue with ten thousand documents and try four ways of pushing back. In lab twelve, crash a worker, run a batch twice, and watch duplicates appear, then disappear when the job is made idempotent.", tail: 1.4 }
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
