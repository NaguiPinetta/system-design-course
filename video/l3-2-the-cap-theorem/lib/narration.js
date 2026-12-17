// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Let's take the two replicas from the last lesson and put them in two different buildings.", tail: 1.4 },
    s02: { lead: 0.6, text: "A writer in building A updates a document. Replica A now has the new version. The change is on its way to replica B, through the network link between the buildings.", tail: 1.4 },
    s03: { lead: 0.6, text: "And then the link breaks. Maybe someone cuts a cable. Maybe a router fails. Maybe a configuration change goes wrong. Both buildings are fine. Both replicas are running. They just can't talk to each other.", tail: 1.4 },
    s04: { lead: 0.6, text: "Now a reader in building B asks a question that needs that document.", tail: 1.4 },
    s05: { lead: 0.6, text: "Replica B has exactly two options.", tail: 1.4 },
    s06: { lead: 0.6, text: "Option one: refuse. Or wait. “I can't confirm I have the latest version, so I won't answer.” The reader gets an error, or a spinner.", tail: 1.4 },
    s07: { lead: 0.6, text: "Option two: answer with what it has. The old version. The reader gets a reply, but it's stale.", tail: 1.4 },
    s08: { lead: 0.6, text: "There is no third option. Replica B can't know about a change it never received. And that is the whole of the CAP theorem, in one scene.", tail: 1.4 },
    s09: { lead: 0.6, text: "The theorem talks about three properties of a system that keeps data on several machines.", tail: 1.4 },
    s10: { lead: 0.6, text: "C is consistency. Every read returns the most recent write, or an error. All the copies behave as if there were only one. This is a strict meaning, stricter than how we use the word in everyday speech.", tail: 1.4 },
    s11: { lead: 0.6, text: "A is availability. Every request that reaches a working machine gets a proper reply, in reasonable time. Not most requests. Every one.", tail: 1.4 },
    s12: { lead: 0.6, text: "P is partition tolerance. The system keeps working even when the network between machines loses messages. A network partition is exactly the situation we just saw. The machines are up, but some can't reach others.", tail: 1.4 },
    s13: { lead: 0.6, text: "You will often hear CAP described as “pick any two of three”. That is misleading. In any system spread over a network, partitions will happen sooner or later. You don't get to decline them. So the accurate version is this.", tail: 1.4 },
    s14: { lead: 0.6, text: "When a network partition happens, a system must choose between consistency and availability.", tail: 1.4 },
    s15: { lead: 0.6, text: "And when there is no partition, nothing forces that choice. A well-built system can be both consistent and available.", tail: 1.4 },
    s16: { lead: 0.6, text: "Systems get labelled by what they keep during a partition.", tail: 1.4 },
    s17: { lead: 0.6, text: "A C P system keeps consistency. On the side that can't confirm it is current, usually the smaller group of machines, it refuses reads and writes, or makes them wait. It never returns stale data. But some people get errors until the link heals. You choose C P when a wrong answer is worse than no answer.", tail: 1.4 },
    s18: { lead: 0.6, text: "An A P system keeps availability. Every machine it can reach keeps answering. Some answers may be stale. Both sides might even accept changes, which then have to be merged back together once the link heals. You choose A P when no answer is worse than a slightly old one.", tail: 1.4 },
    s19: { lead: 0.6, text: "Three misreadings to watch out for.", tail: 1.4 },
    s20: { lead: 0.6, text: "First: “We'll just choose C A.” That only works if your data lives on one machine, or your network never fails. Neither is true once you have replicas.", tail: 1.4 },
    s21: { lead: 0.6, text: "Second: “A system is either C P or A P, full stop.” In practice, systems make the choice per operation, and often let you tune it. The same database can do a careful read for one request, and a fast, maybe stale read for another.", tail: 1.4 },
    s22: { lead: 0.6, text: "Third: “A P means inconsistent forever.” No. A P systems normally catch up once the link heals. That idea is called eventual consistency, and it is the next lesson.", tail: 1.4 },
    s23: { lead: 0.6, text: "One more name, briefly. PACELC. It says: if there is a partition, choose availability or consistency. Else, choose latency or consistency. Even on a healthy network, waiting for every copy to confirm a change makes things slower. So the trade-off never fully disappears. It just turns into a question of speed.", tail: 1.4 },
    s24: { lead: 0.6, text: "So what does this mean for our pipeline? Suppose our index runs as two copies, in two separate zones, and the link between them fails for ten minutes.", tail: 1.4 },
    s25: { lead: 0.6, text: "For content search, A P is the natural choice. A reader on the cut-off side might miss the last ten minutes of changes. Most people will never notice. When the link heals, the missing changes are applied.", tail: 1.4 },
    s26: { lead: 0.6, text: "For permissions, who may read what, C P is the safer choice. If the cut-off side can't confirm it has the latest access rules, it should refuse, rather than risk showing someone a document they just lost access to.", tail: 1.4 },
    s27: { lead: 0.6, text: "Same pipeline, same partition, two different choices. That is normal. The mistake is not choosing at all, and finding out what your system does on the day the link actually breaks.", tail: 1.4 },
    s28: { lead: 0.6, text: "Here is a question for your team. If the link between our copies failed for ten minutes, what would the chat do? If nobody knows, that is your first open question.", tail: 1.4 },
    s29: { lead: 0.6, text: "Next, we look at the space between strong consistency and no promises at all: weak, eventual and strong consistency.", tail: 1.4 }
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
