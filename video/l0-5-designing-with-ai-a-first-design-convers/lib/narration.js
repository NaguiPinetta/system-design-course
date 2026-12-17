// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Let's use an AI assistant for what this module taught: requirements, and a first diagram.", tail: 1.4 },
    s02: { lead: 0.6, text: "Start with a warning. If you just type “design a knowledge pipeline”, you'll get a confident, generic answer. Tools picked for you. Requirements you never agreed to. The assistant designs from what it's told, so tell it what a human designer would ask for.", tail: 1.4 },
    s03: { lead: 0.6, text: "Give it the job and the users, in two or three sentences. That's your design note from the first lesson. The requirements you know, and the ones you're unsure about, marked as unsure. Your constraints: what's decided, what must not change, what data must not leave the company. Say what you want back: questions first, or a draft? A diagram as a list of boxes and arrows? And say what it must not do: don't invent numbers, don't pick products, don't assume requirements without saying so.", tail: 1.4 },
    s04: { lead: 0.6, text: "Here's a trick that works very well. Ask it to start with questions. “Before you design anything, ask me the five questions that would change the design most.”", tail: 1.4 },
    s05: { lead: 0.6, text: "In our example, the prompt says we're a small team, the job is answers with links to sources, the sources are a docs site and a wiki of unknown size, and people must only see documents they're allowed to see. Freshness and speed are marked as unsure.", tail: 1.4 },
    s06: { lead: 0.6, text: "The questions that come back are the most valuable part of the whole answer. How many documents, and how often do they change? How fresh must answers be: minutes, hours, or a day? How many people will ask? Is it all right for the chat to say “I don't know”? And this one: do permissions in the sources change often, and must the pipeline follow them exactly? That's easy to miss, and it affects the whole design. Take those questions to the team before you accept any diagram.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then look at the draft. It says “assumption: a nightly refresh is acceptable”. Good. That's exactly what you asked for. Without that instruction, the same choice would have been made silently.", tail: 1.4 },
    s08: { lead: 0.6, text: "Now use the reading routine from Lesson 0.3. What's missing? No keyword index. No record of what was processed. Nothing about failures. That's normal for a first draft. Your job is to ask.", tail: 1.4 },
    s09: { lead: 0.6, text: "So here's a checklist for every AI-drafted design. Did it invent requirements? Every one should trace back to you, or be marked as an assumption. Is there any number you didn't give it? Treat it as made up until it's checked. Can you walk both paths through the diagram, a document from source to index, and a question from user to answer? Does it show the edges and boundaries, and where data leaves your control? What's missing: failures, permissions, monitoring? Ask for each one by name. And does it say what the design gives up? If it claims there are no downsides, ask again.", tail: 1.4 },
    s10: { lead: 0.6, text: "The way to think about it: an assistant is a fast, tireless junior designer who sounds senior. It's great at listing options, spotting gaps you point it at, and producing a clean first draft. It's unreliable about your real requirements and numbers, and it rarely tells you what it doesn't know. This course is what lets you check it.", tail: 1.4 },
    s11: { lead: 0.6, text: "This module adds two pieces to your design kit. A design document template, where your design notes from every lesson go. And a diagram standard, so every diagram in the team reads the same way. You can even paste it into the assistant's instructions, so its diagrams follow it too.", tail: 1.4 },
    s12: { lead: 0.6, text: "Next: the first lab. Draw our pipeline, as it is today.", tail: 1.4 }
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
