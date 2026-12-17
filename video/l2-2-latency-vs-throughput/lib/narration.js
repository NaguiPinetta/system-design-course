// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "There are two ways to say a system is fast. They are not the same thing, and it helps to keep them apart.", tail: 1.4 },
    s02: { lead: 0.6, text: "The first is latency. Latency is how long one piece of work takes, from start to finish, as the person waiting experiences it. “The answer came back in four seconds.” Latency is a time.", tail: 1.4 },
    s03: { lead: 0.6, text: "The second is throughput. Throughput is how much work gets done in a period of time. “The pipeline processes fifty documents a second.” Throughput is work per time.", tail: 1.4 },
    s04: { lead: 0.6, text: "Think of a motorway. Latency is how long your drive takes. Throughput is how many cars pass a point every hour. Adding lanes raises throughput a lot, but no single car gets there faster. Raising the speed limit lowers latency for everyone. And a traffic jam is when both get worse at once.", tail: 1.4 },
    s05: { lead: 0.6, text: "Now let's look inside latency. Most systems have a queue somewhere, even if nobody drew it. Requests line up for a free worker, a free database connection, a free slot on the model. So the latency a person feels has two parts. Working time: how long the work takes once someone starts on it. And waiting time: how long the request sat in line before anyone started.", tail: 1.4 },
    s06: { lead: 0.6, text: "When the system is quiet, there is almost no waiting, and latency is just the working time. When the system is busy, waiting grows. It can easily become most of the latency.", tail: 1.4 },
    s07: { lead: 0.6, text: "Here is the most surprising idea in this lesson. Busy systems get slow long before they are full.", tail: 1.4 },
    s08: { lead: 0.6, text: "Say one worker can handle ten requests a second. You might expect it to stay fast right up to ten a second, and then fall over. It doesn't. Requests arrive unevenly. Three at once, then nothing for a moment. Whenever a few arrive together, a small queue forms. The closer the average load gets to the limit, the longer those queues get, and they grow faster and faster.", tail: 1.4 },
    s09: { lead: 0.6, text: "In the simplest textbook model, a worker that is half busy makes requests wait about as long as the work itself. At eighty percent busy, they wait about four times as long. At ninety percent, about nine times. At ninety-five percent, about nineteen times.", tail: 1.4 },
    s10: { lead: 0.6, text: "So the lesson is: leave headroom. A system planned to run at ninety percent at the busiest hour will feel slow at the busiest hour. Many teams aim for half to two thirds of capacity at peak. That spare capacity is not waste. It is what keeps the waiting short.", tail: 1.4 },
    s11: { lead: 0.6, text: "There is one simple rule that links latency and throughput. It is called Little's law. Work in progress equals throughput times latency.", tail: 1.4 },
    s12: { lead: 0.6, text: "If a service handles twenty requests a second, and each takes three seconds, then on average sixty requests are in progress at any moment. That number matters. It is how many connections, workers or model slots you need open at once.", tail: 1.4 },
    s13: { lead: 0.6, text: "Turn it around. If the model you use allows at most ten answers in progress, and each answer takes five seconds, your answer step can deliver at most two answers a second. It does not matter how many machines you put in front of it.", tail: 1.4 },
    s14: { lead: 0.6, text: "Finally, a few approximate numbers every designer should know. Exact values change with hardware. What matters is how many times bigger each step is than the one before.", tail: 1.4 },
    s15: { lead: 0.6, text: "Reading from a computer's memory takes about a tenth of a microsecond. A random read from a fast solid-state disk takes about a tenth of a millisecond. A round trip between two machines in the same data centre takes about half a millisecond. A round trip between continents takes about a hundred to a hundred and fifty milliseconds. And a language model writing a paragraph-long answer typically takes several seconds.", tail: 1.4 },
    s16: { lead: 0.6, text: "Think of them as distances. Memory is next door. The disk is down the street. Another machine in the data centre is across town. Another continent is a flight away. And the model writing an answer is the slowest thing on the list, by far.", tail: 1.4 },
    s17: { lead: 0.6, text: "That is why, in our pipeline, the question path is mostly about latency, and the answer step usually takes the biggest share. A requirement like “most answers within five seconds” is really a requirement on that step.", tail: 1.4 },
    s18: { lead: 0.6, text: "The document path is mostly about throughput. Nobody watches one document being embedded. What matters is whether ingestion keeps up with the changes, and how long a full rebuild takes.", tail: 1.4 },
    s19: { lead: 0.6, text: "And watch for shared limits. Both paths may call the same outside services, like an embedding service or a model with a rate limit. A big ingestion run can eat the capacity that questions need.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next, we learn to put rough numbers on all of this, with back-of-the-envelope estimates.", tail: 1.4 }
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
