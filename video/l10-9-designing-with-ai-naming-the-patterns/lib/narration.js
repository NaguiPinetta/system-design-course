// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Pattern names are useful. “The status endpoint follows asynchronous request-reply.” Five words that would otherwise take a paragraph. And anyone who knows the pattern also knows what it costs.", tail: 1.4 },
    s02: { lead: 0.6, text: "But ask an assistant which design patterns your pipeline should use, and you'll often get most of the catalogue, each with a sentence of praise. Names without a problem behind them do harm. They make a simple design sound complicated, and they invite work nobody needs.", tail: 1.4 },
    s03: { lead: 0.6, text: "So start with what you give it. The current design document. Above all the diagram, as parts and arrows, plus the job templates and the data placement list. Then the problems you actually have, with evidence. The dashboard takes twenty seconds to open. Big messages get rejected. If there's no problem, say so.", tail: 1.4 },
    s04: { lead: 0.6, text: "Attach the pattern catalog, so it uses the course's names. And ask for two lists. Patterns already present, each with the box or arrow where it appears. And suggestions, each tied to a problem, with its cost. One rule: no problem, no pattern.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's a reply to that kind of prompt.", tail: 1.4 },
    s06: { lead: 0.6, text: "Already present. Competing consumers, four workers share the queue. Claim check, messages carry the file's path. Good. Both point at real lines.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then pipes and filters, and choreography. Look at the design. Nothing says the worker is split into steps with queues between them. And one queue feeding workers isn't choreography. Wrong labels are worse than none, because readers expect behaviour the design doesn't have. Ask for the line that shows each one. Cross out the rest.", tail: 1.4 },
    s08: { lead: 0.6, text: "Suggested. A materialized view for the slow dashboard, at the cost of numbers a few minutes old. That's a good suggestion. Real problem, honest cost.", tail: 1.4 },
    s09: { lead: 0.6, text: "Then this. Event sourcing for next quarter's model switch. It's the modern best practice for data pipelines.", tail: 1.4 },
    s10: { lead: 0.6, text: "Stop. The model switch needs every live document embedded again. The current document list and the stored files already do that. Event sourcing would add a permanent log, versioned events, and harder deletion, for a need the design already meets. And “modern best practice” isn't a reason. It's a sign the reply stopped looking at your design.", tail: 1.4 },
    s11: { lead: 0.6, text: "Last, CQRS across the whole pipeline. No problem in the prompt is about reads and writes getting in each other's way. In fact the pipeline already separates them. The indexes are its read side. The useful remark would have been, you're already CQRS-shaped, so say how far behind the indexes may run.", tail: 1.4 },
    s12: { lead: 0.6, text: "So when the reply comes back, check it.", tail: 1.4 },
    s13: { lead: 0.6, text: "Does every pattern already present point at a box or an arrow? If you can't find the line, cross it out.", tail: 1.4 },
    s14: { lead: 0.6, text: "Does every suggestion name a problem from your list? Does it state its cost? Could something simpler do the job, like an index, a cache, or a scheduled job?", tail: 1.4 },
    s15: { lead: 0.6, text: "Be most suspicious of the big ones. Event sourcing, CQRS, choreography, sharding. They change how the whole system works, so they need a strong, written reason.", tail: 1.4 },
    s16: { lead: 0.6, text: "Check what each pattern does to permissions. Copies and links can carry, or bypass, access rules.", tail: 1.4 },
    s17: { lead: 0.6, text: "And here's a trick. Ask the assistant to argue the other side. For each suggestion, make the best case for not doing it, and name the simplest thing that would do instead. A suggestion that survives is worth discussing.", tail: 1.4 },
    s18: { lead: 0.6, text: "This module adds one piece to the design kit, the pattern catalog, part one. Every pattern, with its problem in one line, when to use it, when to avoid it, and where it could appear in our pipeline.", tail: 1.4 },
    s19: { lead: 0.6, text: "Next, module eleven, design and implementation patterns. Patterns for shaping the services themselves, and how to tell when each one is worth its cost.", tail: 1.4 }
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
