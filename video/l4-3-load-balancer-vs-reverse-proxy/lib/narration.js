// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think of a hotel's front desk. Guests never walk straight into the kitchen, or the laundry, or the manager's office. They talk to the desk. The desk passes each request to the right place, checks that the guest is really staying there, and hands back the answer. The guest sees one desk. Behind it, the hotel can reorganise however it likes.", tail: 1.4 },
    s02: { lead: 0.6, text: "A reverse proxy is that front desk, for a set of servers.", tail: 1.4 },
    s03: { lead: 0.6, text: "Let's unpack the name. A proxy is someone acting on behalf of someone else. The word reverse tells you whose side it's on.", tail: 1.4 },
    s04: { lead: 0.6, text: "A forward proxy acts for the people sending requests. A company might send all its staff web traffic through one, to filter it. The websites see the proxy, not the person.", tail: 1.4 },
    s05: { lead: 0.6, text: "A reverse proxy is the opposite. It acts for the servers. The person sees the proxy, not the servers behind it.", tail: 1.4 },
    s06: { lead: 0.6, text: "So what does a reverse proxy actually do? Here's the interesting part. It's useful even in front of one single server, because it takes on chores that every service needs, and none should repeat.", tail: 1.4 },
    s07: { lead: 0.6, text: "It can end encryption. HTTPS has to be decrypted somewhere. The proxy can do it once, at the door, so the services behind it don't each need their own certificates. People call that TLS termination.", tail: 1.4 },
    s08: { lead: 0.6, text: "It can route by path. Requests for the app go to the app's files. Requests to ask a question go to the question service. Requests to an admin page go somewhere else, or get refused if they come from outside.", tail: 1.4 },
    s09: { lead: 0.6, text: "It can cache and compress. Keep copies of files that are the same for everyone, and shrink responses before sending them.", tail: 1.4 },
    s10: { lead: 0.6, text: "It can check requests at the door. Refuse anything without a valid access token. Limit how many requests one caller can send per minute. That's called a rate limit. All before anything reaches the services.", tail: 1.4 },
    s11: { lead: 0.6, text: "And it hides the inside. Outsiders see one address. How many services there are, what they're called, where they run, all of that stays private.", tail: 1.4 },
    s12: { lead: 0.6, text: "So where does the load balancer fit? A load balancer is a reverse proxy whose main job is spreading requests over several copies of the same service. Put the other way: the reverse proxy is the general idea, stand in front and act for the servers. Load balancing is one job it can do.", tail: 1.4 },
    s13: { lead: 0.6, text: "In real life, the line is blurry. The same software, or the same cloud service, often does both, and people use the words loosely. So here's a useful habit. Don't argue about the name of the box. Name the jobs. This is where encryption ends. This is where requests are routed by path. This is where rate limits apply. This is where traffic is spread over copies.", tail: 1.4 },
    s14: { lead: 0.6, text: "And remember the cost. Every box in the path is one more thing that can fail, one more hop, one more thing to configure. A reverse proxy is usually worth it. But it's now part of the front door. Just like the load balancer, it mustn't be a single point of failure.", tail: 1.4 },
    s15: { lead: 0.6, text: "In our pipeline, one front door can do a lot. End encryption. Send the app requests to the app's files, and question requests to the question service. Refuse anyone who isn't signed in. Spread questions over copies.", tail: 1.4 },
    s16: { lead: 0.6, text: "It's also the natural place for a rate limit. Remember, the model provider limits how many requests we may send. A limit per person, or per tool, at the door stops one runaway script from eating the whole allowance.", tail: 1.4 },
    s17: { lead: 0.6, text: "But be careful with one thing. The front door can check that someone is signed in. It cannot decide which chunks that person is allowed to see. That needs the document permissions, and those live in retrieval. Access control starts at the door. It doesn't end there.", tail: 1.4 },
    s18: { lead: 0.6, text: "And admin addresses, like a button that re-indexes a source, shouldn't be reachable from outside at all. The proxy is a good place to block them.", tail: 1.4 },
    s19: { lead: 0.6, text: "Here's a small exercise to try. Take five requests. Someone opens the app. Someone signed in asks a question. A request arrives with no access token. Someone outside the office tries the re-index page. A tool sends five hundred questions in a minute. For each one, decide what the front door does with it. You'll find that one box did five different jobs.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, list every job our front door does, and mark each one as decided or still open.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, we look at how a load balancer chooses where each request goes, and what it can see when it chooses: layer four and layer seven.", tail: 1.4 }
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
