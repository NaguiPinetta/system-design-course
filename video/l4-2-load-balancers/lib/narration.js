// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Imagine a bank with one cashier. On a quiet morning, that's fine. On payday, the line goes out the door.", tail: 1.4 },
    s02: { lead: 0.6, text: "So the bank opens four more windows. And now somebody has to stand at the entrance and say: window three is free, please go there. That person is the load balancer.", tail: 1.4 },
    s03: { lead: 0.6, text: "In a computer system, when one copy of a service can't keep up, you run several identical copies. The load balancer sits in front of them. It receives every request, and passes each one to one of the copies. The people sending requests see one address. They don't know, and don't care, how many copies sit behind it.", tail: 1.4 },
    s04: { lead: 0.6, text: "A load balancer does three jobs.", tail: 1.4 },
    s05: { lead: 0.6, text: "First, it spreads the work. Each request goes to one copy, picked by a rule. We look at those rules in lesson four point four. The point is that no copy drowns while the others sit idle.", tail: 1.4 },
    s06: { lead: 0.6, text: "Second, it watches the copies. Every few seconds, it sends each copy a small test request. Are you there? Are you healthy? That's called a health check. If a copy fails a few checks in a row, the load balancer takes it off its list and stops sending it anything. When the copy passes again, it goes back on the list.", tail: 1.4 },
    s07: { lead: 0.6, text: "Third, it gives everyone one stable address. The team can add copies, remove them, restart them or replace them, and nobody outside has to change a thing.", tail: 1.4 },
    s08: { lead: 0.6, text: "Health checks are what make copies useful when something breaks. Without them, the load balancer keeps sending requests to a copy that has crashed. Those requests fail. Forever.", tail: 1.4 },
    s09: { lead: 0.6, text: "With health checks, there's still a short gap. Between the moment a copy dies and the moment it fails enough checks, some requests still go to it, and fail. How long is the gap? It depends on two settings. How often the checks run, and how many failures in a row count as down. Check every two seconds, require two failures, and the gap is roughly two to four seconds.", tail: 1.4 },
    s10: { lead: 0.6, text: "You could make it shorter. But then a copy that's just briefly slow might get thrown out by mistake. Like most things in this course, it's a trade-off.", tail: 1.4 },
    s11: { lead: 0.6, text: "And here's a subtle one. What should a health check actually test? “The program is running” is a weak check. “The program is running and can reach the index” sounds better. But think about what happens if the index goes down. Every copy fails its check at the same moment, and the load balancer removes all of them. Choosing what a health check tests is a real design decision.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now, notice something. Every request goes through the load balancer. So what happens if the load balancer fails? Everything stops. It has become a single point of failure.", tail: 1.4 },
    s13: { lead: 0.6, text: "The usual answer is a pair. Two load balancers. One working and one ready to take over, or both working at once. Module three covers how those pairs hand over. Cloud providers sell load balancers already built this way, which is one reason most teams use one instead of running their own.", tail: 1.4 },
    s14: { lead: 0.6, text: "There's a bonus, too. With several copies behind a load balancer, you can release a new version one copy at a time. Take a copy off the list, update it, check it, put it back, move to the next. People keep getting answers the whole time. That's called a rolling update.", tail: 1.4 },
    s15: { lead: 0.6, text: "So where does this fit in our pipeline?", tail: 1.4 },
    s16: { lead: 0.6, text: "The question service is the obvious place. That's the part that takes a question, finds the chunks, and calls the model. When the whole company asks at once, several copies share the work. And if one crashes, people should barely notice.", tail: 1.4 },
    s17: { lead: 0.6, text: "The document path usually doesn't need a load balancer. Workers there typically take jobs from a queue. Each free worker grabs the next job, and that spreads the work on its own. We'll see queues in module seven.", tail: 1.4 },
    s18: { lead: 0.6, text: "And one warning. All copies of the question service read the same index, and call the same model. A load balancer spreads work over our copies. It does not add any capacity to those shared parts. We'll come back to that.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, draw the load balancer in front of the question service. Then write down what its health check tests, how long a dead copy might still get traffic, and what takes over if the load balancer itself fails.", tail: 1.4 },
    s20: { lead: 0.6, text: "Try it in lab seven. Stop a copy with health checks on, and watch the failures stop after a few seconds. Then turn health checks off, and watch them never stop.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, we clear up a common confusion: what's the difference between a load balancer and a reverse proxy?", tail: 1.4 }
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
