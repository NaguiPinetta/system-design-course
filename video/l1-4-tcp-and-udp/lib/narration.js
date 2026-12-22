// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "HTTP decides what a message says. But something has to carry that message across the network. And the network is messy. It's made of many links and routers, and any of them can drop a piece of data, delay it, or deliver it out of order.", tail: 1.4 },
    s02: { lead: 0.6, text: "Two protocols do most of the carrying. TCP, and UDP. Both break data into small packets and send them to an address, which is the machine, and a port, which is the program on that machine.", tail: 1.4 },
    s03: { lead: 0.6, text: "Think of TCP as a registered letter service. And UDP as shouting across a crowded room.", tail: 1.4 },
    s04: { lead: 0.6, text: "TCP first opens a connection. Client and server exchange three short messages. Can we talk? Yes, can we talk? Yes. That's called the handshake, and it costs one full round trip before any real data moves.", tail: 1.4 },
    s05: { lead: 0.6, text: "Then TCP numbers every piece it sends. The receiver confirms what it got. Anything not confirmed in time is sent again. And at the other end, the pieces are put back in order. What you sent is what arrives. Complete, and in order. Or you're told it failed.", tail: 1.4 },
    s06: { lead: 0.6, text: "TCP is also polite. It watches for lost packets, and when the network looks busy, it slows down. That way, many connections can share the same network without it collapsing.", tail: 1.4 },
    s07: { lead: 0.6, text: "UDP doesn't bother with any of that. No connection. No confirmation. No resending. Each packet is on its own. Some arrive late, some out of order, some never. In exchange, there's no handshake and no waiting for lost pieces, so it's lighter and faster.", tail: 1.4 },
    s08: { lead: 0.6, text: "So why would anyone choose the unreliable one? Because sometimes late is as bad as lost. In a video call, a piece of picture that arrives half a second late is useless. The moment's gone. Waiting for it would freeze the screen. So live voice, video and games often use UDP, and accept a little loss. So do the quick lookups that find a server's address, which we'll meet in a couple of lessons.", tail: 1.4 },
    s09: { lead: 0.6, text: "For an API answer, or a document, a missing piece is not acceptable. So web pages, APIs, file transfers, databases and email all use TCP. Its guarantees are worth their cost.", tail: 1.4 },
    s10: { lead: 0.6, text: "You may also see the name HTTP three, which runs over a newer protocol called QUIC. QUIC is built on UDP, but it adds its own reliability on top. The same trade-off explains it.", tail: 1.4 },
    s11: { lead: 0.6, text: "Here's the design lesson hiding in all this. Reliability has a price. Opening a connection costs time. One round trip for the handshake. Roughly another one to set up the encryption for HTTPS. If the server is a hundred milliseconds away, that's two hundred milliseconds gone before you've even asked your question. That's part of why far-away services feel slow.", tail: 1.4 },
    s12: { lead: 0.6, text: "That's why good programs reuse connections. They open one, keep it open, and send many requests through it. Most tools do this for you. But a design that opens a fresh connection for every small call can be slow, for reasons no diagram will show you. Many “the API is slow” problems are really “we open a new connection every time”. Module eight has a name for this mistake: improper instantiation.", tail: 1.4 },
    s13: { lead: 0.6, text: "One more thing. Because TCP keeps trying under the hood, a call to a server that has died can just hang. For a long time. And everything waiting on that call hangs with it. So every call needs a timeout. A point where the caller gives up and does something sensible instead.", tail: 1.4 },
    s14: { lead: 0.6, text: "What does this mean for our pipeline? Almost everything in it uses TCP. The HTTP APIs, the connections to the database and the index, and the calls to the model provider.", tail: 1.4 },
    s15: { lead: 0.6, text: "So connection reuse matters on the question path, especially to the model provider and the index, because every extra round trip adds to the person's wait. Timeouts belong on every hop. If the model provider stops answering, a person should see a clear message within seconds, not a spinner for minutes. And streaming answers, where text arrives as the model writes it, happens over one long-lived connection. Another reason to think of connections as things we keep open, not things we reopen.", tail: 1.4 },
    s16: { lead: 0.6, text: "You can measure the cost of a round trip yourself. Open a terminal, Terminal on a Mac or PowerShell on Windows, and ping a well-known site, like example dot com. Read the round-trip times it reports. That's the minimum cost of one exchange with that server. Now multiply by three. That's roughly the handshake, the encryption setup, and one request, before the server has done any work at all.", tail: 1.4 },
    s17: { lead: 0.6, text: "You'll probably see a few milliseconds to a nearby server, and tens or hundreds to a distant one. Three of those is already noticeable. And if you get no replies at all, don't worry. Some networks block ping. That's the network, not you.", tail: 1.4 },
    s18: { lead: 0.6, text: "For your design note, write a timeout for each hop on the question path, and a total budget for the whole question. For example: give up on the model call after twenty seconds, and answer or apologise within twenty-five. Those numbers are just examples. Yours are proposals for the team, not facts, so label them that way.", tail: 1.4 },
    s19: { lead: 0.6, text: "Next: how APIs are organised on top of all this. Four common styles: REST, RPC, gRPC and GraphQL.", tail: 1.4 }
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
