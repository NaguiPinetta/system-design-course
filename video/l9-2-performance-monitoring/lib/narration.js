// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think about the dashboard of a car. You don't watch forty gauges while you drive. You watch about four. How fast am I going? How far have I come? Is any warning light on? How close is the needle to the red?", tail: 1.4 },
    s02: { lead: 0.6, text: "Speed, distance, faults, and strain. Almost every question about how the drive is going can be answered from those four.", tail: 1.4 },
    s03: { lead: 0.6, text: "Running services have the same four, and they have a name. Google's book on site reliability engineering calls them the four golden signals. If you can only measure four things about a service people use, measure these.", tail: 1.4 },
    s04: { lead: 0.6, text: "Latency. How long requests take. And we measure it as percentiles, never just the average. We saw why in module two. One more twist here. Measure the time of failed requests separately. An error that comes back in five milliseconds makes the average look wonderful, and tells you nothing about the people who got answers.", tail: 1.4 },
    s05: { lead: 0.6, text: "Traffic. How much is being asked of the system, in its own unit. Questions per minute. Documents per hour. Tokens per minute to the model.", tail: 1.4 },
    s06: { lead: 0.6, text: "Errors. The share of requests that fail. That includes the obvious ones, like an error message or a timeout. And the quiet ones. An answer that took forty seconds, when people give up after fifteen. An empty reply that looked like success.", tail: 1.4 },
    s07: { lead: 0.6, text: "And saturation. How full the system is. Every part has something that runs out first. Workers. Memory. Connections. The provider's allowance of tokens per minute. Saturation is how close you are to that limit. And here's why it matters. It warns you before latency and errors climb. A service using ninety-five percent of its workers is fine right now, and in trouble at the next small rise.", tail: 1.4 },
    s08: { lead: 0.6, text: "Two more ideas complete the picture.", tail: 1.4 },
    s09: { lead: 0.6, text: "Throughput is traffic that's been finished. Questions answered per minute. Documents processed per hour. On the question path, it should match traffic. On the document path, where work waits in a queue, the gap between them is the whole story.", tail: 1.4 },
    s10: { lead: 0.6, text: "And for queues, there are two numbers to watch. Queue length, which is how many jobs are waiting. And the age of the oldest job, which is how long the one at the front has been sitting there. The age is more telling, because it's close to what people feel. If the oldest job is three hours old, a document that changed three hours ago still isn't searchable.", tail: 1.4 },
    s11: { lead: 0.6, text: "That's freshness lag. The document path's version of latency.", tail: 1.4 },
    s12: { lead: 0.6, text: "Let's put it on our pipeline.", tail: 1.4 },
    s13: { lead: 0.6, text: "On the question path, measure the four signals for the service as a whole. Then time each step inside one question. The access check. Embedding the question. Search. Fetching chunk text. And the model, timed twice. Once until the first words appear, and once until the answer is complete.", tail: 1.4 },
    s14: { lead: 0.6, text: "Why twice? Because answers usually appear word by word, and people judge speed by when the words start, not when they stop.", tail: 1.4 },
    s15: { lead: 0.6, text: "The model is nearly always the slowest step. So put its tokens per minute next to the provider's allowance. That's the main saturation signal on the question path.", tail: 1.4 },
    s16: { lead: 0.6, text: "Now the document path. Here's an example. Monday, nine o'clock, a source publishes forty thousand changed pages. The queue jumps from fifty to forty thousand and fifty. Is that a problem? No. That's exactly what the queue is for.", tail: 1.4 },
    s17: { lead: 0.6, text: "Say the workers finish four hundred jobs a minute. Then the queue should be empty in about a hundred minutes, and the oldest job should never get much older than that.", tail: 1.4 },
    s18: { lead: 0.6, text: "But suppose at eleven o'clock the oldest job is two hours old and still growing. And jobs finished per minute have fallen to fifty. Now something's wrong with the workers, or the embedding service, and the freshness target is about to be missed.", tail: 1.4 },
    s19: { lead: 0.6, text: "Queue length said busy. Age and throughput said stuck.", tail: 1.4 },
    s20: { lead: 0.6, text: "One last signal. If a cache sits in front of search or embedding, its hit rate belongs on the list too. When it drops, the work behind it rises, and latency and cost follow.", tail: 1.4 },
    s21: { lead: 0.6, text: "Why does all this matter? Because slow is the new down. People rarely see a crash. They see it get slow, and they quietly stop using it. And because the document path fails silently. Without queue age and freshness, search can go stale for days before anyone says, it gave me last month's policy.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, write the steps you'll time, proposed targets for the whole answer and for first words, and what too old means for the oldest job.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next: who is signing in, who is being refused, and what looks like misuse.", tail: 1.4 }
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
