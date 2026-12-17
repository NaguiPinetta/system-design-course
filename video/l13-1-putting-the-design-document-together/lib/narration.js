// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a house being renovated. Over a few months, the owners collect a folder of notes. The electrician's list of circuits. The plumber's drawings. Measurements of every room. Quotes. A few decisions scribbled on napkins.", tail: 1.4 },
    s02: { lead: 0.6, text: "All of it is useful. None of it is a plan a builder can read on Monday morning.", tail: 1.4 },
    s03: { lead: 0.6, text: "So someone sits down and turns the folder into a few pages. What the house is for. What has to change. The floor plan. The big choices, and why. What could go wrong. And the folder goes in the back, for anyone who needs the detail.", tail: 1.4 },
    s04: { lead: 0.6, text: "That's where you are now. Every lesson in this course ended with a design note. One question about our pipeline, answered in writing. Every module added a kit piece. A call map. An estimation sheet. A decision log. A monitoring plan.", tail: 1.4 },
    s05: { lead: 0.6, text: "The design document is the short, readable plan made from all of that. And here's the key idea. It's not a scrapbook of everything you wrote. It's an argument. Here's the job. Here's what it must do. Here's the design. Here's why. Here's what could go wrong.", tail: 1.4 },
    s06: { lead: 0.6, text: "The good news is that every section of the template already has material waiting for it.", tail: 1.4 },
    s07: { lead: 0.6, text: "Section one, job and users, is your very first note. Rewrite it. It's usually shorter the second time.", tail: 1.4 },
    s08: { lead: 0.6, text: "Section two, requirements, collects a lot. Your first draft from Module zero. The latency numbers from Module two, written as percentiles. And the freshness and availability targets from Module three. Give each requirement a short label, like R four, so the rest of the document can point to it.", tail: 1.4 },
    s09: { lead: 0.6, text: "Section three, current state, is what exists today. Section four, estimates, is your estimation sheet.", tail: 1.4 },
    s10: { lead: 0.6, text: "Section five, design, holds the diagrams, plus short notes about the front door, the stores and the queues. Section six, deep dives, takes the two or three riskiest parts, and summarises the data placement list, the caching policy and the job cards for them.", tail: 1.4 },
    s11: { lead: 0.6, text: "Section seven is one line per decision in the decision log, including which patterns you chose. Section eight, risks, draws on the antipattern checklist and the reliability checklist. Section nine is the monitoring plan in brief. And section ten gathers every question mark you wrote along the way, each with an owner.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now, the body and the appendix.", tail: 1.4 },
    s13: { lead: 0.6, text: "The body is for the reader who has fifteen minutes. The appendix is for the reviewer who wants to check a number. So the rule is simple. The body states the conclusion and points to the evidence. The appendix holds the evidence. All your filled kit pieces go there.", tail: 1.4 },
    s14: { lead: 0.6, text: "And to fit in fifteen minutes, you cut. Cut anything the reader doesn't need to agree or disagree with the design. Replace a table with its conclusion. Instead of a twenty-row call map, write one line. Every call has a timeout, and the question path fits inside the time budget. The table goes to the appendix. Keep only the riskiest deep dives. And say each number once.", tail: 1.4 },
    s15: { lead: 0.6, text: "Then, keep it alive. A design document starts going out of date the day it's agreed. Three habits help. A status at the top, like draft, in review or agreed, with a date. A named owner, for the document and for every open question. And a last updated date that someone actually changes. Decisions are never deleted. They're replaced by a new one, with a link back.", tail: 1.4 },
    s16: { lead: 0.6, text: "Finally, three ways design documents fail. Watch for them in your own.", tail: 1.4 },
    s17: { lead: 0.6, text: "One. Technologies, but no requirements. We use a vector database, a queue and a cache. Fine, but which requirement does the queue serve? Nobody can check it.", tail: 1.4 },
    s18: { lead: 0.6, text: "Two. Numbers without working. Storage, about four and a half gigabytes. Says who? Show the chain, in the appendix. Fifty thousand documents, four hundred thousand chunks, four and a half gigabytes, with every input marked as known or a guess.", tail: 1.4 },
    s19: { lead: 0.6, text: "Three. Patterns without the problem they solve. We use circuit breakers and pub sub. That's decoration, unless each pattern names the problem it fixes and what it costs. Good documents even list the patterns they decided not to use, and why.", tail: 1.4 },
    s20: { lead: 0.6, text: "To try it, take your notes and make ten headings. Sort every note and kit piece under one of them, and mark each one body or appendix. You'll probably find a requirement with no decision behind it. That's a review finding, before the review has even started.", tail: 1.4 },
    s21: { lead: 0.6, text: "There's a complete example design document with this lesson. It's a model answer for learning, built only from the course's example numbers. Yours will differ.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next, Lesson thirteen point two. Running a design review. Who's in the room, how to prepare, and how to turn what reviewers find into decisions and tasks.", tail: 1.4 }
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
