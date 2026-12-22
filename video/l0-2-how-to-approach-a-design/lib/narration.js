// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Someone says: design a system that answers questions about our documents. What's the first thing you do?", tail: 0.9 },
    s02: { lead: 0.6, text: "Most people start naming tools. Experienced designers do the opposite. They slow down, and they go through the same five steps every time. The steps keep you from solving the wrong problem.", tail: 1.4 },
    s03: { lead: 0.6, text: "Step one: requirements. What must the system do, and how well? What it does, we call functional requirements. A person asks a question and gets an answer with links to the source documents. How well it does it, we call non-functional requirements. How fast. How reliable. How fresh. How secure. At what cost.", tail: 1.4 },
    s04: { lead: 0.6, text: "Those “how well” requirements drive most of the design. Two systems with exactly the same features can need completely different designs, if one must answer in half a second and the other can take a minute. And write down what's out of scope too. “English only, for now.” “No answers about payroll data.” Each line like that removes whole branches of work, and stops people assuming features nobody agreed to.", tail: 1.4 },
    s05: { lead: 0.6, text: "Step two: estimates. Rough numbers, on the back of an envelope. How many documents, and how big? How many questions a day? How many at the busiest minute? How much storage? You're not looking for precision. You want the right order of magnitude. Is it a thousand, or a million? That tells you whether one machine is enough, or whether you need many, and where the pressure will be.", tail: 1.4 },
    s06: { lead: 0.6, text: "Step three: a high-level design. A first diagram, five to ten boxes, with arrows between them. Then walk one question through it, from start to end. And one document, from arrival to being searchable. If you can't walk a path, a part or a flow is missing.", tail: 1.4 },
    s07: { lead: 0.6, text: "Step four: the deep dive. Pick the two or three parts that matter most for your requirements, and look closer. What data do they hold? What happens when they fail? You don't deep-dive everything. You go where the risk is.", tail: 1.4 },
    s08: { lead: 0.6, text: "And step five: trade-offs and bottlenecks. Say what the design gives up, and where it will break first as it grows. A bottleneck is the part that limits everything else. Like the single checkout in a busy shop. Name it, and say what you would do when you reach it.", tail: 1.4 },
    s09: { lead: 0.6, text: "Now, this isn't a straight line. It's a loop. The deep dive often uncovers a requirement nobody mentioned. What if a document is deleted? So you go back, add it, and adjust. And a design is finished when the team agrees the remaining risks are acceptable. Not when every question has an answer.", tail: 1.4 },
    s10: { lead: 0.6, text: "Here's a small example, with made-up numbers. A team wants an “ask the handbook” tool for the staff handbook. Their requirements: ask a question, get an answer that quotes the right section, within ten seconds. Handbook changes visible within a day. Staff only. Other documents are out of scope.", tail: 1.4 },
    s11: { lead: 0.6, text: "Their estimates: say three hundred pages, which is about fifteen hundred chunks of text. Say two hundred staff, each asking two questions a day. That's four hundred questions a day, and perhaps twenty in the busiest hour. That's tiny.", tail: 1.4 },
    s12: { lead: 0.6, text: "Their first diagram is a simple chain. The handbook files go to a nightly job that splits and indexes them. That fills a search index. A service picks the best chunks from the index, and asks a language model to write the answer. And a chat page shows it.", tail: 1.4 },
    s13: { lead: 0.6, text: "They deep-dive two parts. The nightly job, because they need to know what happens if it fails. And the answer step, because they want it to quote the handbook, not invent things.", tail: 1.4 },
    s14: { lead: 0.6, text: "And they name their trade-offs. A nightly refresh means an answer can be a day old. They accept that. One server is enough, but if it's down, nobody can ask. They accept that too, for now.", tail: 1.4 },
    s15: { lead: 0.6, text: "Notice how the numbers changed the design. At twenty questions an hour, there's no need for anything elaborate. At twenty questions a second, the same team would need to think about caching and several servers.", tail: 1.4 },
    s16: { lead: 0.6, text: "This is also why the method makes disagreements productive. “I think we need a cache” is an opinion. “The estimate says twenty questions an hour, so a cache doesn't pay for itself yet” is something people can check.", tail: 1.4 },
    s17: { lead: 0.6, text: "Now try changing one thing. Take the handbook example, and say the tool must now cover all company documents. Say fifty thousand documents instead of one handbook. And changes must show up within fifteen minutes, not a day. Walk the five steps again.", tail: 1.4 },
    s18: { lead: 0.6, text: "What you should find is that the nightly job no longer works. You need a way to notice changes as they happen, and process them continuously. The index is much bigger, so you may have to think about where it lives. And permissions suddenly matter, because not everyone may see every document. One requirement change touched almost every box.", tail: 1.4 },
    s19: { lead: 0.6, text: "For our pipeline, the hard part is step one. The users are varied: people asking in a chat, and tools calling it automatically. Sources change at different speeds. And “how fresh must answers be?” might have a different answer for each source. So a good first exercise is to agree on the requirements before anyone mentions a tool.", tail: 1.4 },
    s20: { lead: 0.6, text: "That's your design note for this lesson. Draft three functional requirements, three non-functional ones, and two things that are out of scope. Put a question mark next to any you're unsure of. Those are the questions to bring to the team.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: the pictures designers use to talk about all this. How to read an architecture diagram.", tail: 1.4 }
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
