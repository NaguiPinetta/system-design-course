// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Programs find servers by address. A long number, called an IP address. People, and configuration files, use names. Search dot example dot com. Something has to turn the name into the number. That's DNS, the Domain Name System. The internet's directory. Every request we've talked about in this module begins, invisibly, with a DNS lookup.", tail: 1.4 },
    s02: { lead: 0.6, text: "It works a lot like finding a phone number in a big organisation. You ask reception. Reception doesn't know, but tells you which department to ask. The department sends you to the right team. The team gives you the number. And next time, you remember it for a while instead of asking again.", tail: 1.4 },
    s03: { lead: 0.6, text: "Here's a lookup step by step. A program wants search dot example dot com. First it asks the operating system, which checks its own memory. Not there? The question goes to a resolver, usually run by your company network or your internet provider. The resolver does the legwork.", tail: 1.4 },
    s04: { lead: 0.6, text: "It asks a root server: who handles dot com? It gets pointed to the dot com servers. It asks them: who handles example dot com? It gets pointed to the authoritative servers, the ones that hold that domain's records. And it asks those: what's the address for search? Answer. Done.", tail: 1.4 },
    s05: { lead: 0.6, text: "Everyone along the way keeps a copy. So in practice, almost every step is answered from memory, and a lookup takes a few milliseconds, or nothing at all.", tail: 1.4 },
    s06: { lead: 0.6, text: "Those authoritative servers hold records, and there are a few kinds worth recognising. The most common one simply holds the address. Another kind says “this name is just another name for that one”, which is how a company's docs site can point at a hosting provider. Another says where to deliver email for the domain. A free-text kind is often used to prove to a vendor that you own the domain. And one kind says which servers are in charge of the domain in the first place.", tail: 1.4 },
    s07: { lead: 0.6, text: "Each answer comes with a time to live. How many seconds it may be remembered. That's a real trade-off.", tail: 1.4 },
    s08: { lead: 0.6, text: "A long time to live, say a day, means fewer lookups and faster answers. But if you change the address, it can take a day to reach everyone.", tail: 1.4 },
    s09: { lead: 0.6, text: "A short one, say a minute, means changes spread fast. But more lookups, and more dependence on the DNS servers being there.", tail: 1.4 },
    s10: { lead: 0.6, text: "So teams who plan to move a service shorten the time to live a few days ahead. Then, when they make the change, it reaches everyone quickly.", tail: 1.4 },
    s11: { lead: 0.6, text: "Because DNS decides where a name points, it's also a traffic tool. One name can return several addresses, to spread clients across servers. That's a crude form of load balancing. It can give different answers in different places, to send people to the nearest copy of a service. Content delivery networks rely on that, and we'll meet them in Module 4. And it can switch the answer when a site goes down. The time to live then decides how fast clients notice.", tail: 1.4 },
    s12: { lead: 0.6, text: "And here's the warning. When DNS breaks, everything looks broken. Every server can be perfectly fine, but if the name can't be found, no request can even start. A wrong record, an expired domain, a careless change. Some of the most widespread outages on the internet have been DNS mistakes, and other parts often get the blame. So changes to DNS deserve the same care as changes to code.", tail: 1.4 },
    s13: { lead: 0.6, text: "For our pipeline, the rule is simple. Every part calls the others by name, never by a fixed address. That way, a part can be moved or replaced by updating DNS, without reconfiguring everyone who calls it. Inside cloud platforms and container systems, an internal DNS often does this for you. That's called service discovery, and it's in Module 4 too.", tail: 1.4 },
    s14: { lead: 0.6, text: "There are two more consequences. The outside services we depend on, the model provider and the sources, are reached through their DNS names. If their DNS has a problem, our pipeline fails in a way that looks just like their service being down. Our monitoring should be able to tell the difference. And if the question API ever needs to move, or run in two places, the time to live on its name decides how quickly people get switched over.", tail: 1.4 },
    s15: { lead: 0.6, text: "You can watch DNS work from a terminal. Type “nslookup example dot com”. That works on a Mac and on Windows. On a Mac, “dig example dot com” shows a bit more. Find the address that comes back. Then look up a large site you use every day, and see whether it returns more than one address. With dig, there's a number in the answer just before the record type. That's the remaining time to live, in seconds. Run it again a minute later, and watch it count down. That tells you the answer is coming from a cache.", tail: 1.4 },
    s16: { lead: 0.6, text: "For your design note, list the names our pipeline depends on. Its own names, for the question API and the internal services. And the outside ones, for the model provider and each source. For every outside name, write who owns it. That list is the start of the call map, the piece of the design kit this module adds.", tail: 1.4 },
    s17: { lead: 0.6, text: "And that's the end of the lessons in this module. Next, a short capsule: using an AI assistant to map who calls whom in our pipeline.", tail: 1.4 }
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
