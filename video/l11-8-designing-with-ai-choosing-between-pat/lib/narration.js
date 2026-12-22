// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "The patterns in this module are about the shape of services. Who stands in front of them. What runs beside them. How an old system gets replaced. How settings, machines and once-only tasks are handled.", tail: 1.4 },
    s02: { lead: 0.6, text: "Every one of them solves a real problem. And every one of them is one more thing to build, deploy, watch and repair.", tail: 1.4 },
    s03: { lead: 0.6, text: "Ask an assistant which patterns your pipeline should use, and it'll often answer for a company with fifty engineers and six apps. Because that's where these patterns get written about most.", tail: 1.4 },
    s04: { lead: 0.6, text: "So the most important things you give it aren't technical. The size of the team. Two people, part-time, nobody on call at night. That one line changes most answers. And the list of clients. One chat app in the browser. One internal tool. Gateways and backends for frontends only make sense against that list.", tail: 1.4 },
    s05: { lead: 0.6, text: "Then the current design, and your real problems, with evidence. Settings in four places that disagreed last month. A re-index that ran three times. Attach the pattern catalog. And ask, for each suggestion, what it costs to run, not just to build, and what simpler option it beats.", tail: 1.4 },
    s06: { lead: 0.6, text: "Here's a reply to that kind of prompt.", tail: 1.4 },
    s07: { lead: 0.6, text: "First, an external configuration store for the scattered settings. With a running cost, and a cheaper option, one shared file. That's a good row. Real problem, honest cost, a real choice.", tail: 1.4 },
    s08: { lead: 0.6, text: "Second, leader election for the triple re-index. Leases, renewal, fencing tokens. Right family, too big a member. The problem is one start each night. A lock per run does it. The first copy to create tonight's run record wins. The others skip. Ask, what does the leader do between runs? If the answer is nothing, the lock wins.", tail: 1.4 },
    s09: { lead: 0.6, text: "Third, a gateway in front of everything, plus a backend for frontends for the chat app. But a backend for frontends gives each kind of client its own back end. There's one client. The BFF would just be a second copy of the question service. And a gateway doing routing, authentication, rate limiting and aggregation, for two services, is a product to run, not a fix.", tail: 1.4 },
    s10: { lead: 0.6, text: "Fourth, a sidecar next to every service. The industry-standard way to build cloud-native systems. No problem in the prompt mentions any of it. And it doubles the number of running parts, for a team with nobody on call. “Industry standard” describes fashion, not your design.", tail: 1.4 },
    s11: { lead: 0.6, text: "All three flaws have the same root. The reply answered a bigger, generic system. Not the two-person team in the prompt.", tail: 1.4 },
    s12: { lead: 0.6, text: "So check what comes back. Does every suggestion quote a problem from your list? Count the clients before accepting a gateway or a BFF. Count the new running parts, and compare them with the team. Ask for the smaller sibling. A lock before an election. A shared file before a config store. And ask what would make you adopt it later. Add a BFF when a mobile app ships. Write that trigger in the decision log.", tail: 1.4 },
    s13: { lead: 0.6, text: "Here's a trick. Tell the assistant who will run the result. Then ask, for each suggestion, what's the first incident it could cause, and who handles it.", tail: 1.4 },
    s14: { lead: 0.6, text: "This module adds part two of the pattern catalog. Eleven design and implementation patterns, each with its problem, when to use it, and when not to.", tail: 1.4 },
    s15: { lead: 0.6, text: "Next, module twelve, reliability patterns. What to do when parts fail, as they will, starting with the simplest and most misused of all. Retry.", tail: 1.4 }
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
