// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A big hospital has one main entrance. At the desk, visitors show who they are, get a badge, and are told which ward to go to. Sometimes a visitor needs a summary from three departments. The desk phones all three and hands back one sheet. And the departments can move floors without anyone changing the address on the letters.", tail: 1.4 },
    s02: { lead: 0.6, text: "That desk is an API gateway.", tail: 1.4 },
    s03: { lead: 0.6, text: "You've met it before. In lesson four point three, we called it a reverse proxy. It ends encryption, routes by path, and checks requests at the door. An API gateway is a reverse proxy built for programs calling an API, with extras like sign-in checks and rate limits for each caller.", tail: 1.4 },
    s04: { lead: 0.6, text: "Today we don't re-teach those jobs. We name the three patterns a gateway carries out. Routing. Offloading. And aggregation.", tail: 1.4 },
    s05: { lead: 0.6, text: "Gateway routing. The problem: a client needs several services. If it calls each one at its own address, every client has to know them all. And moving a service breaks every client.", tail: 1.4 },
    s06: { lead: 0.6, text: "The solution: one address for all outside traffic. The gateway reads each request and forwards it. Slash ask goes to the question service. Slash upload goes to the upload service. Behind the door, services can move, split, or get a new version, and clients never notice. It's also the routing point a strangler fig needs, from the last lesson.", tail: 1.4 },
    s07: { lead: 0.6, text: "Gateway offloading. The problem: every service needs the same jobs at the edge. End the encryption. Check the sign-in token. Apply rate limits. Cap the size of uploads. Done in each service, they're done five different ways, and some of them wrong.", tail: 1.4 },
    s08: { lead: 0.6, text: "The solution: do them once, at the gateway.", tail: 1.4 },
    s09: { lead: 0.6, text: "But here's the line you must not cross. The gateway can check who you are. It can't decide what you may see inside the data. Whether this person may read this chunk is decided by the retrieval service, filtering by permission. And offloading only works if nothing can reach the services without going through the door.", tail: 1.4 },
    s10: { lead: 0.6, text: "Gateway aggregation. The problem: one screen needs data from several services. Our admin overview page wants documents per source, failed jobs, and questions per day. Three services. If the browser calls each one, that's three round trips over a slow network. Chatty input and output, from module eight.", tail: 1.4 },
    s11: { lead: 0.6, text: "The solution: the browser sends one request. The gateway calls the three services at the same time, inside the fast internal network, and sends back one answer.", tail: 1.4 },
    s12: { lead: 0.6, text: "Two catches. The answer is only as fast as the slowest call. And one failing service shouldn't break the whole page. So decide in advance. Say, after two seconds, show the two counts you have and mark usage as unavailable.", tail: 1.4 },
    s13: { lead: 0.6, text: "Now the honest part. What does a gateway cost?", tail: 1.4 },
    s14: { lead: 0.6, text: "It's one more hop on every request. It's a single point of failure. If it's down, everything is down. So it runs as at least two copies, behind a load balancer. It can become a bottleneck, for traffic, and for people, when every team's change waits for the gateway team. And it attracts work. A few lines of business logic added “just here”, and soon the front door is a second application. Keep it thin.", tail: 1.4 },
    s15: { lead: 0.6, text: "Here's a quick test. Ending encryption? Gateway. Checking the sign-in token? Gateway. A rate limit for each person? Gateway. Combining three admin counts? Gateway, as long as it only combines. But removing chunks a person may not read? That's the retrieval service. Choosing which chunks go to the model? A service again. If your gateway list grows beyond those first four, it's turning into an application.", tail: 1.4 },
    s16: { lead: 0.6, text: "When don't you need one? If there's one service behind one address, a plain reverse proxy is enough.", tail: 1.4 },
    s17: { lead: 0.6, text: "On a diagram, look for one box that every outside arrow enters, with many arrows leaving it, each labelled with a path. And an identity provider connected to that box, not to every service.", tail: 1.4 },
    s18: { lead: 0.6, text: "In our pipeline, the gateway gives one address to the question API, the upload API and the admin API, with admin reachable only from the office network. It ends encryption, checks sign-in with the company's identity provider, limits each person to, say, thirty questions a minute, and refuses huge uploads. Internal calls, like a worker writing to the index, don't go out and back through it.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, draw the front door. Each route, the jobs done at the gateway, any combined request with its time limit, and how many copies run.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next: when a chat app, a chat-tool bot and an admin console want such different things that each deserves a backend of its own.", tail: 1.4 }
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
