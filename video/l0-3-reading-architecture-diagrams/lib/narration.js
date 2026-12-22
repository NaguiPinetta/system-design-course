// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Open almost any product page for a database or a cloud service, and you'll find a picture of boxes and arrows. An architecture diagram. Engineers put them in design documents. And soon, you'll draw your own.", tail: 1.4 },
    s02: { lead: 0.6, text: "There's no official notation. But most diagrams use the same small vocabulary, so let's learn it. And if a diagram has its own key, always check that first.", tail: 1.4 },
    s03: { lead: 0.6, text: "A box is a part. One component, with one job. A service, an application, or a job that runs on a schedule. A good label says what it does, like “Indexer”, not just what it is, like “Server three”.", tail: 1.4 },
    s04: { lead: 0.6, text: "A cylinder is a store. Data that stays when the power goes off. A database, a file store, a search index.", tail: 1.4 },
    s05: { lead: 0.6, text: "An arrow is a flow. Something is sent, or someone is called. On every arrow, check two things. Which way does it point? That's who starts the conversation. And what travels along it? A question, a document, an event. A good diagram labels the important arrows.", tail: 1.4 },
    s06: { lead: 0.6, text: "Solid lines usually mean “this happens on every request”. Dashed lines mean “sometimes”, or “in the background”. A dashed arrow from the ingestion job into the index might mean “every night”, not “every time someone asks”.", tail: 1.4 },
    s07: { lead: 0.6, text: "A long box with slots, or a pipe, is a queue. Work waits there until someone picks it up. We'll spend a whole module on those.", tail: 1.4 },
    s08: { lead: 0.6, text: "A big dashed box around other boxes is a boundary. “Our cloud account”. “Runs on the user's laptop”. “A third-party service”. It shows who owns what, and where data leaves our control.", tail: 1.4 },
    s09: { lead: 0.6, text: "And at the edges, you'll find people, often a stick figure, and the outside systems we depend on but don't run.", tail: 1.4 },
    s10: { lead: 0.6, text: "There are three common kinds of diagram. A context diagram shows our system as one box, with users and outside systems around it. It answers: who uses this, and what does it depend on? A container diagram opens that box and shows the main parts, and the stores they use. It answers: what are the parts, and how do they connect? And a flow diagram, sometimes called a sequence diagram, follows one request, or one piece of data, step by step. It answers: what happens, in what order, when something occurs?", tail: 1.4 },
    s11: { lead: 0.6, text: "Those names come from a widely used approach called the C4 model. You don't need to learn it. You only need to recognise which kind of picture you're looking at. A good design document often has one of each.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now, a five-minute routine for reading any diagram. First, read the title and the key. What does the author claim this picture shows? Second, find the edges. Who uses it? Which outside systems appear? Third, follow one request in. Start at a user, follow the arrows, and say out loud what happens at each box. Fourth, follow one piece of data in. Start at a source, and keep going until it's stored, or used. And then, the most important step: look for what's missing.", tail: 1.4 },
    s13: { lead: 0.6, text: "Diagrams show the happy path. What happens if a box fails? Where is the data backed up? Where are permissions checked? Who owns the data? The real questions are in what the picture leaves out.", tail: 1.4 },
    s14: { lead: 0.6, text: "That's especially true for vendor diagrams. A product page diagram is there to sell. It shows the parts the vendor wants you to notice. The routine helps you see what it doesn't show, such as where your data is stored, or what happens when their service is slow.", tail: 1.4 },
    s15: { lead: 0.6, text: "Diagrams matter because they're how designs get discussed. A design review is usually a group of people looking at one picture and asking questions about it. Drawing your own forces clarity too. You can't draw an arrow without deciding who calls whom. Many gaps are found while drawing, not while talking. And when the whole team follows the same few conventions, everyone can read each other's work. That's why the course has a diagram standard in the design kit.", tail: 1.4 },
    s16: { lead: 0.6, text: "Our pipeline needs at least a container diagram, showing the parts: sources, ingestion, chunking, embedding, the index, retrieval and answering. And it needs one flow diagram for each of its two paths: a document arriving, and a question being asked.", tail: 1.4 },
    s17: { lead: 0.6, text: "Those two paths stress different parts. The document path is about throughput and correctness. Did every change get processed, and only once? The question path is about speed and quality. Was the answer fast, and was it right? So when you read a vendor's diagram for a search product, ask yourself: where would this box sit in our container diagram, and which of our arrows would go through it?", tail: 1.4 },
    s18: { lead: 0.6, text: "Here's a short exercise. Find any architecture diagram from a product you know. A vendor's documentation, a blog post, or a diagram from work. Spend five minutes on the routine. Then write down what kind of diagram it is. Describe the path of one request, in your own words. And write two questions the diagram doesn't answer.", tail: 1.4 },
    s19: { lead: 0.6, text: "What you'll probably find is that it answers “what are the parts” quite well, and says very little about failure, data ownership or permissions. Those gaps are normal. Spotting them is the skill.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design note, write the two paths through our pipeline as numbered steps, one line each. A document arriving. A question being asked. You'll turn them into flow diagrams in the first lab.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: let's meet that pipeline properly. The case we'll design together for the rest of the course.", tail: 1.4 }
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
