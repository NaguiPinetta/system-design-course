// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Back to the bank from the last lesson. The person at the entrance needs a rule for sending customers to windows.", tail: 1.4 },
    s02: { lead: 0.6, text: "“Next window in turn” is simple. “The window with the shortest line” is smarter. “Always the same window for the same customer, because that cashier knows your file” is something else again. Each rule works well sometimes, and badly other times. Load balancers use exactly these rules. They just have names.", tail: 1.4 },
    s03: { lead: 0.6, text: "The first is round robin. Send each request to the next copy in turn. One, two, three, four, then back to one. It's simple. It's fair by count. It needs no information at all.", tail: 1.4 },
    s04: { lead: 0.6, text: "Its weakness? It counts requests, not work. If some requests take ten times longer than others, one copy can draw a few slow ones in a row. It builds a queue, while its neighbours sit idle.", tail: 1.4 },
    s05: { lead: 0.6, text: "Weighted round robin is the same idea, but bigger copies get more turns. If one copy has twice the capacity, it gets two requests for every one the other gets.", tail: 1.4 },
    s06: { lead: 0.6, text: "Next, least connections. Send each request to the copy with the fewest requests in progress right now. This one adapts. A copy that's busy with a slow request gets fewer new ones. For traffic where some requests are much heavier than others, it usually does better than round robin.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then there's hashing. Take something about the request, like the user's ID, turn it into a number, and use that to pick a copy. Same user, same copy, every time.", tail: 1.4 },
    s08: { lead: 0.6, text: "Why would you want that? For sticky sessions. If a copy keeps something about a person in its own memory, like a half-finished conversation, then every request from that person has to go back to that copy. Load balancers often do this with a cookie that names the copy.", tail: 1.4 },
    s09: { lead: 0.6, text: "Sticky sessions have two costs.", tail: 1.4 },
    s10: { lead: 0.6, text: "The first is uneven load. Some people ask far more than others. If a heavy user, or a busy tool, is stuck to one copy, that copy is overloaded while others are quiet. And the load balancer isn't allowed to help.", tail: 1.4 },
    s11: { lead: 0.6, text: "The second is lost state. When a sticky copy dies, everything in its memory dies with it. Its people get moved to another copy, which knows nothing about them. They're signed out, or their conversation is gone.", tail: 1.4 },
    s12: { lead: 0.6, text: "So a rule of thumb. Least connections when the work varies a lot. Round robin when requests are similar. And avoid sticky sessions unless you really have no choice. Next lesson shows the usual way out.", tail: 1.4 },
    s13: { lead: 0.6, text: "One warning about least connections. A copy that has crashed, but still accepts connections and fails them instantly, has almost nothing in progress. So it looks like the least busy copy, and gets more and more traffic. Health checks are what stop that.", tail: 1.4 },
    s14: { lead: 0.6, text: "Now, layers. Network traffic is described in layers, and two matter here.", tail: 1.4 },
    s15: { lead: 0.6, text: "Layer four is the transport layer. TCP connections, described by addresses and port numbers. Layer seven is the application layer. The HTTP request itself, with its path, its headers, its cookies.", tail: 1.4 },
    s16: { lead: 0.6, text: "A layer four load balancer looks only at the outside, like reading the address on an envelope. It picks a copy for each connection and forwards the bytes without reading them. It's fast, simple, and works for any kind of traffic. But it can't route by path, can't read cookies, and can't see separate requests inside one long connection.", tail: 1.4 },
    s17: { lead: 0.6, text: "A layer seven load balancer opens the envelope and reads the letter. It can send app requests and question requests to different services. It can use cookies. It can retry a failed request on another copy, and limit each user. That's the reverse proxy from the last lesson, doing load balancing. The cost is more work per request.", tail: 1.4 },
    s18: { lead: 0.6, text: "Many systems use both. Layer four at the very front for speed, then a few layer seven proxies doing the clever routing.", tail: 1.4 },
    s19: { lead: 0.6, text: "In our pipeline, questions vary a lot in cost. A short question with a short answer might take a second or two. A question that pulls many chunks and asks for a long summary takes much longer. That's exactly where least connections beats round robin.", tail: 1.4 },
    s20: { lead: 0.6, text: "Also, if answers stream back word by word, each question holds a connection open for the whole answer. Least connections sees that. Round robin doesn't.", tail: 1.4 },
    s21: { lead: 0.6, text: "And conversation history will tempt someone towards sticky sessions. Resist. Keep the history in a shared store instead.", tail: 1.4 },
    s22: { lead: 0.6, text: "Try it in lab seven. Set heavy questions to twenty percent, and compare round robin, least connections and sticky by user on the same stream of questions.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next: how to grow a service by adding copies, and which parts of our pipeline refuse to be copied.", tail: 1.4 }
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
