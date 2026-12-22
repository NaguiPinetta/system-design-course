// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think of the fuse box in a house. It doesn't wait for a faulty kettle to set the wiring on fire. When too much current flows, the switch trips, and that circuit goes dead. The rest of the house keeps working. Once the kettle is fixed, someone flips the switch back. And if the fault is still there, it trips again at once.", tail: 1.4 },
    s02: { lead: 0.6, text: "Software borrowed that idea. Michael Nygard's book, Release It, made it famous. It's called a circuit breaker.", tail: 1.4 },
    s03: { lead: 0.6, text: "Here's the problem it solves. Retries handle brief faults. But when a part is down for minutes, every call waits for its time-out, fails, and gets retried. People stare at a spinner for twenty seconds, then see an error. Every waiting call holds a worker. And all those extra calls land on the failing part right when it's trying to recover.", tail: 1.4 },
    s04: { lead: 0.6, text: "The solution is a small piece of logic in front of the call. It works like a switch with three states.", tail: 1.4 },
    s05: { lead: 0.6, text: "Closed is normal. Calls go through, and the breaker counts the results over a recent window. Say the last twenty seconds. When failures reach a threshold, say half of at least twenty calls, it trips.", tail: 1.4 },
    s06: { lead: 0.6, text: "Open means calls don't go through at all. Every attempt fails at once, without waiting, and the caller shows a fallback. A reduced, but useful, answer. No retries. After a set time, say ten seconds, it moves on.", tail: 1.4 },
    s07: { lead: 0.6, text: "Half-open means a few trial calls are let through. Everyone else still gets the fallback. If the trials succeed, the breaker closes. If one fails, it opens again.", tail: 1.4 },
    s08: { lead: 0.6, text: "What does that change? It turns a slow failure into a fast one. A person who would have waited twenty seconds for an error gets something useful in a fraction of a second. And the failing part gets quiet time to recover, because nobody's calling it.", tail: 1.4 },
    s09: { lead: 0.6, text: "When shouldn't you use one? For calls to something local and fast. When there's no sensible fallback. And never as a replacement for retries. Brief faults should still be retried, or the breaker trips on every blip.", tail: 1.4 },
    s10: { lead: 0.6, text: "It has costs. Settings to tune. Trip too easily and you throw away good answers. Trip too late and you protect nothing. The open period can last a little past the recovery. And the state has to be on the dashboard, because “the breaker is open” is something the team must know.", tail: 1.4 },
    s11: { lead: 0.6, text: "How do retries and a breaker work together? They ask different questions. The retry asks, was this one failure brief? The breaker asks, is this part failing right now? Every attempt, including each retry, passes through the breaker, so every failure is counted. While it's closed, brief faults get retried with backoff. Once it opens, retries stop. Retrying an open breaker is pointless. The retry code should treat “breaker open” like a permanent fault, and go straight to the fallback.", tail: 1.4 },
    s12: { lead: 0.6, text: "On a diagram, look for a little switch symbol, or a note on the arrow. Something like: opens at fifty percent failures over twenty seconds, open ten seconds, three trial calls. And look for a second, dashed path to a fallback.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, the question path needs two things. Retrieval, from our own index. And a written answer, from the model provider. Retrieval usually still works when the provider doesn't. So the fallback is natural. Show the search results, without a written answer, with an honest line. Something like: written answers are unavailable right now, here are the most relevant passages. Fast, honest, useful.", tail: 1.4 },
    s14: { lead: 0.6, text: "The same idea works elsewhere. If the vector store fails, fall back to keyword search. Weaker results, but results. On the document path nobody's waiting, so the fallback is to leave messages in the queue and pause the workers, instead of burning through retries and filling the dead-letter queue.", tail: 1.4 },
    s15: { lead: 0.6, text: "And put the breaker's state on the dashboard. “Open for more than five minutes” is a good alert, because it's a symptom. People are getting fallbacks.", tail: 1.4 },
    s16: { lead: 0.6, text: "One more thing to notice. A breaker reacts to results, and results arrive only when calls finish. If every call waits ten seconds for a time-out, the breaker sees nothing at all for those first ten seconds. Then failures pile up, and it opens a few seconds later. Shorter time-outs make a breaker react faster. And at the other end, if the provider recovers just after the breaker opened, people get fallbacks for up to one more open period. That's the price of the protection.", tail: 1.4 },
    s17: { lead: 0.6, text: "For your design document, for each outside service on the question path, write the breaker's settings, the exact words of the fallback, and how the team will know it opened.", tail: 1.4 },
    s18: { lead: 0.6, text: "Next: how to stop one kind of work from starving another. The bulkhead.", tail: 1.4 }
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
