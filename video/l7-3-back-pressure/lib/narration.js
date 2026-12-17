// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A queue is a buffer. And a buffer only helps with a burst. A short time when work arrives faster than it gets done.", tail: 1.4 },
    s02: { lead: 0.6, text: "If work arrives faster than it gets done on average, no buffer is big enough. The queue grows, minute after minute, until something gives. It runs out of space. Or the work inside gets too old to be useful.", tail: 1.4 },
    s03: { lead: 0.6, text: "So two numbers decide everything. How fast work arrives, and how fast workers finish it. If arrivals are below that, any queue drains again. If they're above it, the queue grows by the difference, every second, forever.", tail: 1.4 },
    s04: { lead: 0.6, text: "How long does work wait? Here's a rule of thumb. Wait is roughly the queue length divided by how fast the workers finish. Six thousand documents waiting, workers finishing eight a second: the last one waits about seven hundred and fifty seconds. Twelve or thirteen minutes. And that wait is the freshness of search. A page edited now shows up in answers only after it.", tail: 1.4 },
    s05: { lead: 0.6, text: "Back pressure is the name for the ways a busy part tells the parts upstream: slow down, or not now. Instead of silently piling up work. The word comes from pipes. When water can't flow out fast enough, pressure builds back towards the source.", tail: 1.4 },
    s06: { lead: 0.6, text: "There are four main answers.", tail: 1.4 },
    s07: { lead: 0.6, text: "One: do nothing. Accept everything, let the queue grow. Nothing is lost, and for a short burst that's often fine. But nobody is told anything. Search quietly gets staler. And if arrivals stay too high, the backlog never clears.", tail: 1.4 },
    s08: { lead: 0.6, text: "Two: a bounded queue that refuses. Give the queue a maximum length. When it's full, new work gets a clear answer: try later. A four twenty-nine, too many requests. The queue stays capped, and so does the wait. But the cost moves to the producer. It has to keep that work and send it again. Or the change is lost.", tail: 1.4 },
    s09: { lead: 0.6, text: "Three: slow the producers. Don't refuse, make them wait for room. The scanner pauses. The sync job sleeps. Nothing is lost, the queue stays bounded. But look closely at what happened. The waiting didn't disappear. It moved upstream. A change still takes just as long to reach search. It just waits at the source instead of in the queue.", tail: 1.4 },
    s10: { lead: 0.6, text: "Four: add workers. Raise the speed instead of limiting the arrivals. Start workers when the queue is long, stop them when it's empty. This is the only answer that actually shortens the wait. But workers take time to start. They cost money. And they only help until a shared part becomes the bottleneck. If the embedding service accepts twenty-four documents a second, and each worker does two, then the thirteenth worker just collects “too many requests” answers.", tail: 1.4 },
    s11: { lead: 0.6, text: "And there's a fifth idea: choose what matters. Do the important work first. Fast and bulk lanes do that. Or merge: if document forty-two changes five times while it's waiting, only the last version needs embedding.", tail: 1.4 },
    s12: { lead: 0.6, text: "Every one of these moves a cost somewhere. Refusing moves it to the producer. Slowing moves it upstream. Adding workers moves it to the bill, and to the shared limits. Picking which cost you prefer is the design decision.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, bursts happen on the document path. A source gets reorganised, a rebuild runs, and suddenly ten thousand changes arrive at once. The embedding service is usually the ceiling.", tail: 1.4 },
    s14: { lead: 0.6, text: "And watch the question path. Questions get embedded too, to search the vector index. If both paths share the same service, a flood of document work can slow every question. Keeping a share of the limit for questions is a back pressure decision.", tail: 1.4 },
    s15: { lead: 0.6, text: "Also, know your producers. A nightly scanner you run can be paused safely. A notification from an outside wiki might be sent once and never again. If you refuse it, it may be gone.", tail: 1.4 },
    s16: { lead: 0.6, text: "And whichever you choose, watch one number above all: the age of the oldest change still waiting. A queue can look calm while that number quietly climbs for days.", tail: 1.4 },
    s17: { lead: 0.6, text: "In lab eleven, press the burst button under each strategy and compare. Doing nothing keeps every document, and makes them wait nearly an hour to clear. The bounded queue stays short, but refuses about nine thousand. Slowing the producers loses nothing, but the oldest change waits just as long. Adding workers clears it in about ten minutes, until the embedding limit stops it going faster.", tail: 1.4 },
    s18: { lead: 0.6, text: "For your design document, write the back pressure policy: the biggest burst you plan for, what happens when the queue gets long, the most workers you allow, and who gets told when changes get too old.", tail: 1.4 },
    s19: { lead: 0.6, text: "Next: background jobs. What starts them, and how does anyone find out they're done?", tail: 1.4 }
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
