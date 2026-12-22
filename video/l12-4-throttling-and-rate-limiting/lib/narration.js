// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A popular bakery puts a sign on the door. Two loaves per customer. Nobody's turned away. One customer just can't buy the whole morning's batch. Down the road, the same bakery orders flour from a mill that delivers at most ten sacks a day. The baker doesn't phone the mill fifty times on Monday. She spreads her orders across the week, so every one is accepted.", tail: 1.4 },
    s02: { lead: 0.6, text: "The sign on the door is throttling. Limiting what callers may ask of us. The careful ordering is rate limiting. Limiting what we ask of someone else. Same arithmetic. Opposite direction.", tail: 1.4 },
    s03: { lead: 0.6, text: "Throttling first. Our service has a capacity, and callers don't coordinate. One person runs a script that asks a question every second. A team connects a tool that sends five thousand questions in one batch. The whole company opens the chat at nine. Without limits, one caller can use up what everyone else needs. Or a sudden rush can overload the service before more capacity arrives.", tail: 1.4 },
    s04: { lead: 0.6, text: "The solution: measure what each caller uses, and when a caller goes past its share, do something deliberate. Instead of letting the service fall over.", tail: 1.4 },
    s05: { lead: 0.6, text: "That starts with a quota per caller. Say thirty questions a minute per person. A common way to count is a token bucket. Each caller has a bucket that refills at a steady rate, with a few spare tokens for short bursts. Each request takes a token. An empty bucket means wait.", tail: 1.4 },
    s06: { lead: 0.6, text: "When the quota's used up, answer clearly. A four hundred and twenty-nine, too many requests, with a retry-after that says when to come back. A good caller waits exactly that long. A person sees a plain message: you're asking very fast, try again in twenty seconds.", tail: 1.4 },
    s07: { lead: 0.6, text: "And when the whole service is busy, refusal isn't the only option. You can reduce the service instead. Search results without a written answer. Or people first, batch tools second. That's called graceful degradation.", tail: 1.4 },
    s08: { lead: 0.6, text: "The costs? Some real requests get refused or reduced. Quotas have to be chosen, and explained. And callers need a way to ask for more. A quota so low that normal use hits it is just a daily annoyance.", tail: 1.4 },
    s09: { lead: 0.6, text: "Now rate limiting, the other direction. We call a model provider with a limit. Say six hundred requests a minute for our whole account. Our calls come from many workers that don't know about each other. Each one sends as fast as it can. Together they go over the limit, collect four twenty-nines, retry, and waste part of the allowance on refused calls. And the question path, sharing that allowance, starts failing too.", tail: 1.4 },
    s10: { lead: 0.6, text: "The solution: pace our own calls. All workers draw from one shared counter, sized just below the provider's limit. A worker that finds no token waits instead of calling. Bursts wait in a queue in front of the workers, like in lesson ten point one, instead of piling up as refused calls. Reserve a share for the question path. That's the bulkhead again. And still handle the odd four twenty-nine with a retry that respects retry-after.", tail: 1.4 },
    s11: { lead: 0.6, text: "Why a shared counter? Because each worker on its own stays under the limit. Only the total goes over. And only a shared counter knows the total.", tail: 1.4 },
    s12: { lead: 0.6, text: "On a diagram, throttling shows up as a note at the entrance, often on a gateway. Thirty a minute per person, four twenty-nine plus retry-after. Rate limiting shows up between our workers and the provider. Pace, five hundred and forty a minute, shared.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, each signed-in person gets a quota, and each connected tool gets its own key and a bigger one. Access control already knows who's asking, so the quota follows the person. When the provider is the bottleneck, batch tools get search results only, and people keep their written answers. The embedding workers and the re-index share one paced allowance, with a slice kept for questions. And if the provider still answers four twenty-nine, our pacing is wrong, or the limit changed. That belongs on the dashboard.", tail: 1.4 },
    s14: { lead: 0.6, text: "For your design document, write the quotas, what callers see when they hit them, how to raise them, and the shared pace for every outside service with a limit.", tail: 1.4 },
    s15: { lead: 0.6, text: "That completes the first four reliability patterns: retry, circuit breaker, bulkhead, and throttling. Now is a good moment to open Lab fifteen, the retry storm and circuit breaker simulator, and watch them work together. Then, in lesson twelve point five, we turn to a different kind of failure. When a job with several steps fails halfway, how do you undo the steps that already happened? Compensating transactions, and the saga.", tail: 1.4 }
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
