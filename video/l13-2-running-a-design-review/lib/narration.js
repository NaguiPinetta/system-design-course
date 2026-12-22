// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Before a house is built, the drawings go to people who didn't draw them. A structural engineer. A fire inspector. The future owner.", tail: 1.4 },
    s02: { lead: 0.6, text: "Each one looks for something different. The engineer asks where the weight goes. The inspector asks how people get out. The owner asks where the morning sun falls. Nobody redraws the house in that meeting. They ask questions. They mark what has to change before building starts. And the architect goes away and revises.", tail: 1.4 },
    s03: { lead: 0.6, text: "A problem found on paper costs an eraser. A problem found in concrete costs a wall.", tail: 1.4 },
    s04: { lead: 0.6, text: "A design review is the same thing for a system. People who didn't write the design read it, on purpose, to find problems while they're still cheap. It's not an exam. It's not a vote. What comes out is a short list of findings. Each with a severity, an owner and a next step.", tail: 1.4 },
    s05: { lead: 0.6, text: "There are four roles. The author wrote the design. They share it, answer questions, and own the revision. They explain. They don't defend.", tail: 1.4 },
    s06: { lead: 0.6, text: "The reviewers, two to four people, read it in advance. Ideally each has a focus. Data. Reliability. Security and access. Cost.", tail: 1.4 },
    s07: { lead: 0.6, text: "The note-taker writes down every finding, in the words agreed in the room. Not the author. The author should be thinking, not typing.", tail: 1.4 },
    s08: { lead: 0.6, text: "And the decider settles disagreements, and says at the end whether the design can go ahead.", tail: 1.4 },
    s09: { lead: 0.6, text: "Most of the work happens outside the meeting. The author sends the document at least two working days ahead, and says what kind of feedback they want. Reviewers read alone, with the design review checklist open, and write their questions down. Reading during the meeting wastes the meeting.", tail: 1.4 },
    s10: { lead: 0.6, text: "The meeting itself is about an hour. Five minutes for the goal. Ten for the author to walk the requirements and one diagram per path. Thirty for questions, section by section. Ten to agree severities and owners. And five for the decider's outcome. Go ahead. Go ahead once the blockers are fixed. Or review again.", tail: 1.4 },
    s11: { lead: 0.6, text: "Here's the habit that matters most. Ask, don't prescribe.", tail: 1.4 },
    s12: { lead: 0.6, text: "What happens to a question when the model provider is slow for two minutes? That opens a conversation. Maybe the author has an answer that just isn't written down. Then the finding is small. Write it in the document.", tail: 1.4 },
    s13: { lead: 0.6, text: "You need a circuit breaker. That closes the conversation. And it might be wrong.", tail: 1.4 },
    s14: { lead: 0.6, text: "And always talk about the design, never the person. The cache key has no permission scope. Not, you forgot permissions.", tail: 1.4 },
    s15: { lead: 0.6, text: "Findings get one of three severities. A blocker means the design can't go ahead until it's fixed. It would break a requirement, leak data, lose data, or blow the budget. Should fix means a real problem, but work can start while it's fixed, with an owner and a date. And a note is a suggestion. The author decides.", tail: 1.4 },
    s16: { lead: 0.6, text: "Severity is about consequence. Not about how strongly someone feels.", tail: 1.4 },
    s17: { lead: 0.6, text: "After the meeting, every finding ends one of three ways. A record in the decision log, if it changes a choice. A task with an owner and a date, if it's work. Or an open question, if nobody knows yet.", tail: 1.4 },
    s18: { lead: 0.6, text: "You can also ask an AI assistant for a first pass before anyone spends their time. Ask it to walk the checklist, one row per line, each marked fine, at risk, or not enough information. With the quoted line from the document.", tail: 1.4 },
    s19: { lead: 0.6, text: "Then treat it like notes from a well-read newcomer. Good at spotting what's missing. A call with no timeout. A requirement with no number. Weak on judgement, and on facts it was never given. Remove anything that can't point to a line. Read its fine rows hardest, because that's where misses hide. And never copy its severities. People set severity.", tail: 1.4 },
    s20: { lead: 0.6, text: "If you're reviewing someone else's design, read it twice. Once as a future user. Can you say what it does, and for whom, in two sentences? Then again with the checklist, following one document and one question through the diagrams. Wherever you have to guess, that's a finding. And start your notes with what's good, so the author knows what not to change.", tail: 1.4 },
    s21: { lead: 0.6, text: "Last thing. People have to be able to say, I don't understand this part, without paying for it later. Thank people for the uncomfortable findings. Keep them about the document. And if you're the author, go first in naming the weaknesses you already know.", tail: 1.4 },
    s22: { lead: 0.6, text: "A review where nobody speaks up finds nothing.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next, your own capstone review. Choosing a brief, what to hand in, and how it'll be judged.", tail: 1.4 }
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
