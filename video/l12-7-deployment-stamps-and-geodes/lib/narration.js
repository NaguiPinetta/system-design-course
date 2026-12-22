// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a bakery that gets popular. One option is to make the one bakery bigger. More ovens, more staff, a bigger shop. But a fire in that kitchen closes everything. Every customer waits in the same line. And one building can only get so big.", tail: 1.4 },
    s02: { lead: 0.6, text: "The other option is a chain. Open a second shop. Then a third. Each built from the same plan, with its own ovens, serving its own neighbourhood. A fire closes one shop. And growing means opening another.", tail: 1.4 },
    s03: { lead: 0.6, text: "That chain is the first pattern in this lesson.", tail: 1.4 },
    s04: { lead: 0.6, text: "It's called deployment stamps. Here's the problem. One shared deployment has limits that money doesn't remove. Every store, every account, has a ceiling. And everything shares one blast radius. That's the set of people a single failure can reach. One bad release, one overloaded store, one regional outage, and everyone's hit. On top of that, some data has to stay in a particular region.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution is to package the whole stack, every service and store, as one unit. A stamp. Then deploy several identical stamps. Each serves its own group of tenants, or its own region. A thin layer in front looks up which stamp each tenant lives in, using a stamp catalog, and sends the request there.", tail: 1.4 },
    s06: { lead: 0.6, text: "To grow, add a stamp. To release safely, update one stamp, watch it, then the next.", tail: 1.4 },
    s07: { lead: 0.6, text: "Now, honestly, this is one of the most expensive patterns in the course. Every stamp pays the fixed cost. Three stamps cost close to three times as much, even when they're half empty. You must automate everything, because nobody can keep identical copies identical by hand. Questions across stamps get hard. Search all tenants now means ask every stamp and combine. Moving a tenant between stamps is a migration. And the router and catalog in front are new shared parts that must never fail.", tail: 1.4 },
    s08: { lead: 0.6, text: "So when not to? One team, one region, a few hundred people. Don't.", tail: 1.4 },
    s09: { lead: 0.6, text: "The second pattern is geodes. The problem: people all over the world. Far from your one site, every answer is slow. And if that region fails, everyone waits for failover.", tail: 1.4 },
    s10: { lead: 0.6, text: "So you deploy identical nodes in several regions, and any node can serve any request. A global load balancer sends each person to the nearest healthy one. If a region fails, its traffic just goes to the next nearest. No switch-over moment.", tail: 1.4 },
    s11: { lead: 0.6, text: "But every geode needs the data. So the data is copied to every region.", tail: 1.4 },
    s12: { lead: 0.6, text: "Here's the difference in one line. Stamps split the users. Each tenant lives in one stamp. Geodes share the users. Any node can serve anyone.", tail: 1.4 },
    s13: { lead: 0.6, text: "Geodes fit work that's mostly reading. They fit badly when data must stay in one region, because it's copied everywhere. Or when a change must be seen everywhere at once. Copying takes time.", tail: 1.4 },
    s14: { lead: 0.6, text: "So what about our pipeline? The honest default is one deployment. One company, one region, one small team. A bulkhead between the document path and the question path, plus a warm standby, gives most of the protection for a fraction of the cost.", tail: 1.4 },
    s15: { lead: 0.6, text: "But suppose the pipeline grows to serve several business units, and one must keep its documents in the EU. Then two stamps start to make sense. EU one and US one, each a full copy. Plus a small test stamp, where every release goes first. A bad release breaks indexing in the US? Nobody in the EU notices.", tail: 1.4 },
    s16: { lead: 0.6, text: "Check the catch, though. A feature that searches all business units now has to ask both stamps, and respect the EU rules while it does. That alone might be a reason to say no.", tail: 1.4 },
    s17: { lead: 0.6, text: "And if people in Asia find answers slow? Put a copy of the question service and read copies of the indexes there. Keep ingestion in one place, because it writes. A geode for reading only. Much cheaper.", tail: 1.4 },
    s18: { lead: 0.6, text: "How do you spot them on a diagram? Stamps look like two or more identical groups of boxes, each labelled with a region or a tenant group, with a router and a catalog above them, and no arrows between the groups. Geodes look like identical region boxes under a global load balancer marked nearest healthy, with two-way copying arrows between all their data stores.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, write today's blast radius. The largest group one failure can reach, and the failure that would do it. Then record a decision on stamps, even if it's not now, and what would make you look again.", tail: 1.4 },
    s20: { lead: 0.6, text: "That's the last pattern in this module. Next, the capsule. How to use an AI assistant to review a design for reliability, and how to catch it when it adds too much.", tail: 1.4 }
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
