// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A small clinic has one receptionist. When she's ill, the phone rings out, and nobody can book an appointment. So the clinic trains a second person.", tail: 1.4 },
    s02: { lead: 0.6, text: "There are two ways to use them.", tail: 1.4 },
    s03: { lead: 0.6, text: "In the first, one works and one waits. The second person sits in the back office, keeps a copy of the appointment book up to date, and checks every few minutes that the front desk is staffed. If the desk is empty for too long, they walk out and take over.", tail: 1.4 },
    s04: { lead: 0.6, text: "In the second, both work. Two people at the front desk, both taking calls. If one leaves, the other carries on alone. Busier, but still working. They just have to keep talking, so they never book the same slot twice.", tail: 1.4 },
    s05: { lead: 0.6, text: "That is failover. Switching work from a part that has failed, to another part that can do the same job.", tail: 1.4 },
    s06: { lead: 0.6, text: "First, how does a system notice that something failed? With a heartbeat. A small, regular signal that says “I'm alive”, every few seconds. If several heartbeats in a row go missing, the server is declared failed.", tail: 1.4 },
    s07: { lead: 0.6, text: "Even that is a trade-off. Declare failure too quickly, and a brief hiccup causes a needless switch. Wait too long, and the system stays down longer than it needs to.", tail: 1.4 },
    s08: { lead: 0.6, text: "Now, the two arrangements.", tail: 1.4 },
    s09: { lead: 0.6, text: "The first is active-passive. One server handles all the traffic. A second one is ready to take over. How ready? That varies.", tail: 1.4 },
    s10: { lead: 0.6, text: "A hot standby is running, with its data kept up to date all the time. It takes over in seconds. But you're paying for a whole second server that does nothing visible.", tail: 1.4 },
    s11: { lead: 0.6, text: "A warm standby is running, but its data is copied at intervals, or some parts need to start. It takes over in minutes.", tail: 1.4 },
    s12: { lead: 0.6, text: "A cold standby isn't running at all. It's started from backups when needed. It's the cheapest, and the slowest. Tens of minutes, or hours.", tail: 1.4 },
    s13: { lead: 0.6, text: "The second arrangement is active-active. Two or more servers all handle traffic at the same time, with a router spreading requests between them. If one fails, the router simply stops sending it work, and the others absorb its share. There's no switch-over moment, and no idle hardware.", tail: 1.4 },
    s14: { lead: 0.6, text: "But there's a price. The servers have to stay in sync while all of them accept work. That's hard when they all accept changes to the same data, as we'll see in the next lesson. And the survivors need room for the extra load. Two servers each running at seventy percent cannot absorb each other.", tail: 1.4 },
    s15: { lead: 0.6, text: "Every failover design carries some risks.", tail: 1.4 },
    s16: { lead: 0.6, text: "The first is losing recent changes. If data reaches the standby a little after it reaches the active server, the last few changes before a crash may never arrive. How much you can afford to lose is called the recovery point. For example, at most the last thirty seconds.", tail: 1.4 },
    s17: { lead: 0.6, text: "The second is the time to switch. Noticing the failure and taking over is downtime. How long you can afford is called the recovery time. For example, back within five minutes.", tail: 1.4 },
    s18: { lead: 0.6, text: "The third is split brain. Suppose the active server isn't dead, just cut off from the network. The standby takes over. But the original keeps working too. Now two servers both believe they're in charge, and both accept changes. That's the partition from lesson three point two, in a new costume. Designs prevent it with a tie-breaker, like a third voter, or a rule that a server may only act when it can reach a majority.", tail: 1.4 },
    s19: { lead: 0.6, text: "And the fourth risk? The failover itself fails. A standby that was never tested might have an old configuration, or not enough capacity. A failover that has never been practised is a hope, not a plan.", tail: 1.4 },
    s20: { lead: 0.6, text: "Let's look at our pipeline. Different parts need different answers.", tail: 1.4 },
    s21: { lead: 0.6, text: "The retrieval and answer services hold no data of their own. Active-active is easy. Run two copies behind a router, and if one fails, the other carries on.", tail: 1.4 },
    s22: { lead: 0.6, text: "The index can be rebuilt from the sources, so it never truly loses data. But a rebuild might take hours. So a second live copy, or at least a warm standby, keeps search working during a repair.", tail: 1.4 },
    s23: { lead: 0.6, text: "The metadata store holds things that may exist nowhere else. Processing status, access rules, settings. That needs a hot standby, with continuous copying.", tail: 1.4 },
    s24: { lead: 0.6, text: "And the language model, if it's an outside service, is beyond our control. The design question becomes: is there a fallback? And what does the chat say if nothing answers?", tail: 1.4 },
    s25: { lead: 0.6, text: "Notice the pattern. The answer depends on two things. Are people waiting? And does the data exist anywhere else?", tail: 1.4 },
    s26: { lead: 0.6, text: "Here's a question for your team. Has anyone ever tested a failover, for any part of our pipeline? If the answer is no, that belongs on the risk list.", tail: 1.4 },
    s27: { lead: 0.6, text: "Next, we look at how data actually gets copied from one server to another: replication, with one leader or several.", tail: 1.4 }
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
