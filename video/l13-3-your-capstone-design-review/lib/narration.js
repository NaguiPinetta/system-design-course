// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A driving test isn't a quiz about road signs. You drive a real route, with an examiner beside you. And you're judged on one thing. Would you be safe on your own?", tail: 1.4 },
    s02: { lead: 0.6, text: "Mirrors checked. Speed right for the road. A sensible decision when a cyclist appears. Nobody expects a perfect drive. They expect you to notice what matters, and handle it.", tail: 1.4 },
    s03: { lead: 0.6, text: "Your capstone works the same way. You write a real design document for our knowledge pipeline, or one part of it. A small group reviews it, the way we saw in the last lesson. And you're judged on whether the design would hold up.", tail: 1.4 },
    s04: { lead: 0.6, text: "Requirements you can test. Numbers you can check. Choices with their costs written down. And a plan for when things go wrong.", tail: 1.4 },
    s05: { lead: 0.6, text: "Nobody expects a perfect design. A design with three honest open questions beats one that pretends to have none.", tail: 1.4 },
    s06: { lead: 0.6, text: "You choose one of three options.", tail: 1.4 },
    s07: { lead: 0.6, text: "Option A is the whole pipeline, at a scale you state at the top. Sources to answers, every part. The worked example from the estimation sheet is a good default. Say, fifty thousand documents, two thousand people, about six thousand questions a day. Or take ten times that and show what changes. It's the broadest option, so the deep dives can be shorter.", tail: 1.4 },
    s08: { lead: 0.6, text: "Option B is one path, end to end. Either the document path, from a change in a source all the way to both indexes, including deletions and permission changes. Or the question path, from a person's question, through the access check and retrieval, to a cited answer. Including what they see when something fails. It's narrower, so every box and arrow gets full detail.", tail: 1.4 },
    s09: { lead: 0.6, text: "Option C is one hard change. Switching to a new embedding model with zero downtime. Or adding a source with heavy permissions, like an HR system, where access changes often and a leak is serious. Smallest scope. Deepest risk.", tail: 1.4 },
    s10: { lead: 0.6, text: "All three are equally valid.", tail: 1.4 },
    s11: { lead: 0.6, text: "What do you hand in? Seven things, all in or linked from one design document.", tail: 1.4 },
    s12: { lead: 0.6, text: "The document itself, readable in fifteen minutes. Diagrams that follow the diagram standard. Your estimation working, with every input marked known or guess. A decision log with at least five records. A monitoring plan. A reliability checklist, with the failure walk-through for at least the model provider and the access check. And your pattern choices, including at least one pattern you considered and rejected.", tail: 1.4 },
    s13: { lead: 0.6, text: "The other kit pieces, you use where your option needs them.", tail: 1.4 },
    s14: { lead: 0.6, text: "The review runs like the last lesson. First, you run an AI first pass on your own document. Fix what's real. And attach it, with a line on what you kept and what you threw out, and why.", tail: 1.4 },
    s15: { lead: 0.6, text: "Then you send it to two reviewers and a decider, at least two working days ahead. One hour of review. A note-taker fills the findings table. You fix every blocker, answer every should-fix with a task or a decision, and send the revised version back. Then the decider scores it.", tail: 1.4 },
    s16: { lead: 0.6, text: "The rubric has nine areas. Requirements. Estimates. Design. Trade-offs. Data. Reliability. Monitoring. Security and access. And clarity.", tail: 1.4 },
    s17: { lead: 0.6, text: "For each one, there's “meets”, which is the bar to pass, and “strong”, which is what a design ready for real use looks like.", tail: 1.4 },
    s18: { lead: 0.6, text: "Take requirements. Meets means you've listed them, and said what's out of scope. Strong means every non-functional one has a number. Answer time. Freshness. Availability. Cost.", tail: 1.4 },
    s19: { lead: 0.6, text: "Or security and access. Meets means permissions are checked at retrieval. Strong means the permission scope is in every cache key, deletions take effect within a stated time, and there's a canary that would catch a leak.", tail: 1.4 },
    s20: { lead: 0.6, text: "And one rule over all of it. A blocker anywhere means you're not done yet, however strong the rest is.", tail: 1.4 },
    s21: { lead: 0.6, text: "So what does done look like? Every blocker fixed. Every should-fix with an owner. The decider has scored the revised document. And you've reviewed someone else's design too, because that teaches as much as writing your own.", tail: 1.4 },
    s22: { lead: 0.6, text: "And that's the course.", tail: 1.4 },
    s23: { lead: 0.6, text: "You started with boxes and arrows. Now you can estimate a busy hour, choose where data lives, decide what to cache, make work safe to run twice, watch the right signals, and plan for the day a part fails. And you can write all of it down so someone else can check it.", tail: 1.4 },
    s24: { lead: 0.6, text: "If you want to see where it all leads, open the example design document. It's a complete design, filled in from this course. Then keep the design kit close. Use it on the next change, and the one after that.", tail: 1.4 },
    s25: { lead: 0.6, text: "Thank you for building this with us.", tail: 1.4 }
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
