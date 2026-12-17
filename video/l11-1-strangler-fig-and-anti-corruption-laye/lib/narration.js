// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A town needs a new bridge. But the old one carries traffic every single day. So nobody closes the river for a year. The engineers build the new bridge right next to the old one. They open one lane. Then another. Cars move over lane by lane. And when the last lane has moved, and nothing has gone wrong for a while, the old bridge comes down.", tail: 1.4 },
    s02: { lead: 0.6, text: "That's the first pattern of this lesson.", tail: 1.4 },
    s03: { lead: 0.6, text: "Welcome to module eleven. Module ten named patterns for passing work and data around. This module names patterns for building and changing systems. How to replace old parts. Where to put the chores every part needs. How to arrange the front door. We ask the same five questions as before. The problem, the solution, when to use it, when not to, and how to spot it on a diagram.", tail: 1.4 },
    s04: { lead: 0.6, text: "The first pattern is the strangler fig. The name comes from a tree that grows around an older tree, until it stands on its own and the old tree is gone.", tail: 1.4 },
    s05: { lead: 0.6, text: "The problem: an old system works, people depend on it, and it has to be replaced. The tempting plan is to rewrite everything and switch over in one weekend. That's months with nothing to show, then one risky night where every difference appears at once.", tail: 1.4 },
    s06: { lead: 0.6, text: "The solution: put a routing layer in front of the old system, at the address callers already use. Build the new system piece by piece. When one piece is ready, change one routing rule, so that piece's requests go to the new system. Callers notice nothing. Repeat, until the old system gets no traffic at all. Then switch it off.", tail: 1.4 },
    s07: { lead: 0.6, text: "What makes it work is that every step is small, and every step can be undone. If the new piece misbehaves, you change the rule back.", tail: 1.4 },
    s08: { lead: 0.6, text: "What does it cost? Two systems to run and pay for during the move. Data both of them need, kept in step. One more hop in the routing layer, which mustn't become a single point of failure. And the biggest risk of all: never finishing. The last few routes are always the hardest, and a half-moved system is worse than either end.", tail: 1.4 },
    s09: { lead: 0.6, text: "In our pipeline, picture the old keyword search, called at slash search. The new design uses hybrid retrieval, vector plus keyword. So we put a routing layer at slash search, sending everything to the old service at first. Then we index the wiki in the new system, send wiki searches to both, show people the old results, and compare quietly for a week. If the new one is as good, with the same permission filtering, we switch the wiki route. Then tickets. Then files. And when the old search has had no traffic for, say, a month, it goes. With the date written in the decision log.", tail: 1.4 },
    s10: { lead: 0.6, text: "The second pattern is the anti-corruption layer.", tail: 1.4 },
    s11: { lead: 0.6, text: "The problem: the new system has to read from an old one whose model is odd. Cryptic field names. Number codes. Dates that could mean August or December. If our code reads those fields directly, the oddness spreads into our system. And every change in the old system breaks ours.", tail: 1.4 },
    s12: { lead: 0.6, text: "The solution: a translator at the border. It's the only part that knows the old system's words. It turns every record into our own model, checks it, and sets aside what it can't translate.", tail: 1.4 },
    s13: { lead: 0.6, text: "Say our old document system exports a field called doc underscore T T L, an owner code that has to be looked up elsewhere, and a status that's a number from one to nine. The translator turns that into title, owner, status as draft, published or archived, and a proper date. And if it meets a status code it doesn't know, it doesn't guess. It holds the record and tells a person. Nothing after the translator ever sees status seven.", tail: 1.4 },
    s14: { lead: 0.6, text: "The cost: one more component to build, run and keep current as the old system changes. When the other system's model is already clean, or a one-off import will do, skip it.", tail: 1.4 },
    s15: { lead: 0.6, text: "On a diagram, look for a box between an old system and a new one, called adapter, translator or mapping, with arrows labelled in two different vocabularies.", tail: 1.4 },
    s16: { lead: 0.6, text: "The two often work together. The strangler fig moves the traffic. The anti-corruption layer lets the new pieces read the old system without catching its habits.", tail: 1.4 },
    s17: { lead: 0.6, text: "For your design document, pick one part you expect to replace. Write its routes, the order you'd move them, the check before each switch, and the condition for switching the old part off.", tail: 1.4 },
    s18: { lead: 0.6, text: "Next: helpers that sit right next to each worker, and one that handles every call to the outside world.", tail: 1.4 }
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
