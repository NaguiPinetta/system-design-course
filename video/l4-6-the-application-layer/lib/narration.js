// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A small restaurant has one kitchen, where everyone does everything. A big restaurant splits into stations. A grill. A pastry corner. A cold kitchen. Each with its own cooks, its own tools, its own fridge.", tail: 1.4 },
    s02: { lead: 0.6, text: "Stations let the restaurant grow the busy station without growing the rest. And a broken oven in pastry doesn't stop the grill. But now orders have to be passed between stations, timed, and tracked. And a dish that needs three stations can go wrong in three places.", tail: 1.4 },
    s03: { lead: 0.6, text: "That's the trade-off in this lesson.", tail: 1.4 },
    s04: { lead: 0.6, text: "So far in this module we've looked at the front door. The CDN, the reverse proxy, the load balancer. Behind the door sits the application layer. That's the code that does the actual work. Checking access, finding chunks, asking the model.", tail: 1.4 },
    s05: { lead: 0.6, text: "Keeping the front door separate from that work is already a useful split. The door can be scaled and configured on its own, and the work behind it can change without anyone outside noticing.", tail: 1.4 },
    s06: { lead: 0.6, text: "The bigger question is how to divide the work behind the door.", tail: 1.4 },
    s07: { lead: 0.6, text: "One answer is microservices. Split the application into many small services. Each does one job, is run and released on its own, usually owns its own data, and talks to the others over the network. Our pipeline might become an ingestion service, a chunking service, an embedding service, a retrieval service, an answer service and an access service.", tail: 1.4 },
    s08: { lead: 0.6, text: "What does that buy? You can scale each part on its own. Twenty ingestion workers overnight, four copies of the answer service by day. You can release each part on its own. A failure in one part doesn't have to stop the others. And different teams can own different services.", tail: 1.4 },
    s09: { lead: 0.6, text: "What does it cost? This part is often underestimated.", tail: 1.4 },
    s10: { lead: 0.6, text: "Every call between parts is now a network call. Something that took microseconds inside one program now takes milliseconds, can time out, and can fail. A question passing through five services has five chances to be slow.", tail: 1.4 },
    s11: { lead: 0.6, text: "Data gets spread out, and keeping it in agreement is hard. There's much more to run. Each service needs its own deployment, monitoring, alerts and health checks. And when something breaks, you have to follow one request across many services to find out where.", tail: 1.4 },
    s12: { lead: 0.6, text: "The alternative is a modular monolith. One program, released as one unit, but divided inside into clear modules with firm boundaries. Ingestion, chunking, retrieval, answering, access. Each with its own code, each calling the others only through defined entry points.", tail: 1.4 },
    s13: { lead: 0.6, text: "And it can still scale out. You run identical copies of the whole program behind a load balancer. What you can't do is scale or release one module on its own.", tail: 1.4 },
    s14: { lead: 0.6, text: "So here's the honest summary. Microservices solve problems of big scale and many teams. A small team with modest traffic usually gets more from a modular monolith, plus a separate piece for any part whose needs are clearly different. Splitting later, along boundaries that already exist, is much easier than merging services that were split too early.", tail: 1.4 },
    s15: { lead: 0.6, text: "For our pipeline, there's one split that follows a real difference. The question path is about latency. A person is waiting. The document path is about throughput. It runs in bursts, and work can wait in a queue. So two separately scaled parts make sense. A question service, and document workers. That's one split, not six. Inside each, modules.", tail: 1.4 },
    s16: { lead: 0.6, text: "Last idea: service discovery. Once there's more than one part, each needs to find the others. And with copies being added and removed all the time, addresses keep changing.", tail: 1.4 },
    s17: { lead: 0.6, text: "There are three common ways. DNS, where each service gets an internal name, and DNS returns the current addresses. Simple, but remember caching. A caller may keep using an old address until the time to live runs out. A service registry, where each copy signs in when it starts, the registry checks its health, and callers ask the registry for a healthy copy. Or discovery built into the platform, where you call a service by name and the platform finds a healthy copy. For most teams, that's the answer, and the real design work is picking good names.", tail: 1.4 },
    s18: { lead: 0.6, text: "Whatever you choose, every part should reach the others by a stable name, never by a machine's address. Machines come and go. Names stay. And those names go straight into your call map.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, draw the parts behind the front door, give one reason for each boundary, and write down the name each part is reached by.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next, in the capsule, we put this whole module to work, by planning for traffic together with an AI assistant.", tail: 1.4 }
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
