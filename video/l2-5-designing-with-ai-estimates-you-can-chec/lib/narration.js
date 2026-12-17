// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant how much storage your knowledge pipeline will need, and you will get an answer. A confident one. Probably a single number.", tail: 1.4 },
    s02: { lead: 0.6, text: "The trouble is what sits underneath it. To get that number, the assistant had to pick a document count, a document length, an embedding size, and a lot more. It picked them for you, quietly. Some of those choices will be reasonable. Some won't. And the answer won't tell you which.", tail: 1.4 },
    s03: { lead: 0.6, text: "So in this capsule, we learn to get estimates you can actually check.", tail: 1.4 },
    s04: { lead: 0.6, text: "Start with what you give it. Use the same method from lesson two point three. Say what you are estimating, and why. For example: do we need more than one server for the index? Give it the inputs you know, with units. Name the inputs you don't know, as unknowns, so it has to give a range instead of inventing a number. Ask for one step per line, a unit on every number, every assumption labelled, and a sanity check at the end. And tell it not to add any input you didn't give without marking it.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here is what a good reply looks like. It goes step by step. Words per document: four pages times five hundred words, labelled as an assumption. Tokens per document. Chunks per document. Total chunks: about four hundred thousand. Vector storage: about one point six gigabytes. Text storage: a bit over half a gigabyte. Overhead: unknown, so it gives a range. And then a sanity check: a few gigabytes fits on one ordinary server.", tail: 1.4 },
    s06: { lead: 0.6, text: "Notice three things.", tail: 1.4 },
    s07: { lead: 0.6, text: "First, every assumption is visible. Five hundred words a page is a rule of thumb, and it says so. You can check it, or replace it with a real number.", tail: 1.4 },
    s08: { lead: 0.6, text: "Second, the arithmetic still needs checking. Assistants are good at setting up the chain, and they can still slip on a multiplication or a unit. Recompute two or three lines yourself. You only need the order of magnitude.", tail: 1.4 },
    s09: { lead: 0.6, text: "Third, units. The most common mistake in estimates, by people and by machines, is mixing units. Bits and bytes. Thousands and millions. Per day and per second. A unit on every line makes those slips easy to see.", tail: 1.4 },
    s10: { lead: 0.6, text: "When the estimate comes back, run a quick checklist.", tail: 1.4 },
    s11: { lead: 0.6, text: "Is every input either one you gave, or clearly labelled as an assumption? Any other number is invented until proven otherwise.", tail: 1.4 },
    s12: { lead: 0.6, text: "Do the units work out at every step?", tail: 1.4 },
    s13: { lead: 0.6, text: "Does the arithmetic hold up when you redo a couple of lines?", tail: 1.4 },
    s14: { lead: 0.6, text: "For load, did it use the busiest hour, or only the daily average?", tail: 1.4 },
    s15: { lead: 0.6, text: "Did it plan to run anything close to full? Remember, busy systems get slow long before they are full.", tail: 1.4 },
    s16: { lead: 0.6, text: "If latency shows up, is it a percentile, or just an average?", tail: 1.4 },
    s17: { lead: 0.6, text: "And finally, does the result make sense? If it says your wiki needs a terabyte, go and find the line where it went wrong.", tail: 1.4 },
    s18: { lead: 0.6, text: "Here is one more trick. Ask the assistant to estimate the same thing a second way. Storage per user, instead of per document, for example. If two different routes land close to each other, you can trust the order of magnitude. If they land far apart, one of them has a wrong assumption. And finding it will teach you something about your system.", tail: 1.4 },
    s19: { lead: 0.6, text: "This module adds one piece to the design kit: the estimation sheet. It covers the two chains every knowledge pipeline needs. Documents to storage, and questions to busy-hour load and model tokens. You can paste it into an assistant's instructions, and ask it to fill in the sheet instead of inventing its own method. Then check the result with the list.", tail: 1.4 },
    s20: { lead: 0.6, text: "That completes part one of the course. Next, in module three, we look at the trade-off at the heart of distributed systems: availability and consistency.", tail: 1.4 }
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
