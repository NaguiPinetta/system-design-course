// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "You phone a shop and get a busy tone. You don't give up on the shop forever. You wait a minute and call again, and usually you get through. But if the number has been disconnected, calling every minute for an hour is pointless. And if everyone who heard the busy tone calls back at exactly the same second, the line is busy again.", tail: 1.4 },
    s02: { lead: 0.6, text: "That's the whole retry pattern, in three sentences. Try again when the fault is brief. Don't try again when it's permanent. And don't all come back at once.", tail: 1.4 },
    s03: { lead: 0.6, text: "This module is about reliability patterns. Named answers to one question: what happens when a part fails? Same five questions as in module ten. The problem, the solution, when to use it, when not to, and how to spot it on a diagram.", tail: 1.4 },
    s04: { lead: 0.6, text: "The problem first. Calls between parts fail. And many failures are transient. That means brief, and likely to fix themselves. A dropped connection. A server restarting. A moment of overload. If the caller gives up at the first failure, a person sees an error for a fault that would have gone away a second later.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution has four parts.", tail: 1.4 },
    s06: { lead: 0.6, text: "One. Sort the faults. A time-out, a five hundred and three that means overloaded, a four hundred and twenty-nine that means too many requests. Those can succeed later. A four hundred, a four hundred and three, a four hundred and four. Those will fail every time. Retry the first kind. Never the second.", tail: 1.4 },
    s07: { lead: 0.6, text: "Two. Wait, and wait longer each time. That's exponential backoff. Up to two seconds, then four, then eight. And add jitter, which means the wait is picked at random inside that range. So callers who failed together don't return together. If the service tells you how long to wait, wait at least that long.", tail: 1.4 },
    s08: { lead: 0.6, text: "Three. Set a budget. Two or three retries at most. A total time limit, after which you stop and tell the person. And ideally a retry budget, a rule that retries may only be a small share of all calls. Say ten percent.", tail: 1.4 },
    s09: { lead: 0.6, text: "Four. Retry in one place only. Pick the layer closest to the failing service. Everyone else passes the error up.", tail: 1.4 },
    s10: { lead: 0.6, text: "There's a precondition. Only retry work that is safe to repeat. A time-out doesn't tell you whether the call failed, or only the reply got lost. Writing chunk forty-two dash three as an upsert, fine. Adding one to a usage counter, not fine. It counts twice. Make it safe first, with an idempotency key, from lesson seven point five.", tail: 1.4 },
    s11: { lead: 0.6, text: "When not to retry? Permanent faults. Work that isn't safe to repeat. A person who has already waited past the time budget. And long outages.", tail: 1.4 },
    s12: { lead: 0.6, text: "That last one deserves a moment, because it's the most misunderstood point in this lesson. Backoff spreads retries out. It doesn't remove them. If the provider is down for a whole minute, every question still makes its three retries. Just later, and more spread out. The load during that minute is still about four times normal. Backoff and jitter are for brief faults, and for breaking up waves of callers who return together. For long faults, you need a budget, or the next pattern: the circuit breaker.", tail: 1.4 },
    s13: { lead: 0.6, text: "On a diagram, look for a note on an arrow. Something like: retry three times on four twenty-nine, five oh three and time-outs, backoff two, four, eight seconds with jitter, twenty-second budget. If an arrow to an outside service has no such note, ask. If two arrows on the same path both say retry, that's the warning sign from module eight.", tail: 1.4 },
    s14: { lead: 0.6, text: "In our pipeline, the question service is the one layer that retries the model provider. The chat app doesn't. A starting policy might be: two retries, random waits up to two and then four seconds, respect the provider's retry-after, and after twenty seconds in total, show search results with a note that answers are slow right now. A four hundred and three is never retried. It's a permission, and trying again changes nothing.", tail: 1.4 },
    s15: { lead: 0.6, text: "On the document path, nobody is waiting, so the budget can be longer, and a message that keeps failing goes to the dead-letter queue. Chunk writes are upserts, so repeating them is harmless. A wiki answering five oh three during maintenance is transient. A document answering four oh four has been deleted. Remove it from the index. Don't retry it.", tail: 1.4 },
    s16: { lead: 0.6, text: "For your design document, write a retry policy for every call to an outside service. Which errors, how many times, what waits, what total budget, which layer, and why the work is safe to repeat.", tail: 1.4 },
    s17: { lead: 0.6, text: "Next: what to do when retrying stops making sense. The circuit breaker.", tail: 1.4 }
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
