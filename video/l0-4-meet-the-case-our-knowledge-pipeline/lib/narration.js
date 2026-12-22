// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Every module in this course comes back to one case: the knowledge pipeline our team is designing. Here it is, in the general form most knowledge pipelines take today. Where our real pipeline is different, the team's design notes will say so.", tail: 1.4 },
    s02: { lead: 0.6, text: "It has two paths, and they meet in the middle, at the index.", tail: 1.4 },
    s03: { lead: 0.6, text: "The first is the document path. People also call it ingestion, or indexing. Its job is to turn scattered company knowledge into something searchable.", tail: 1.4 },
    s04: { lead: 0.6, text: "It starts with the sources. Documentation sites, wikis, ticket systems, shared drives, chat archives. Then we collect: connectors fetch what's new or changed, either on a schedule, or when a source announces a change. Then we clean: strip out menus and clutter, turn every format, web pages, PDFs, slides, into plain text that keeps its structure. And we attach details like the title, the owner, the date, and who's allowed to see it.", tail: 1.4 },
    s05: { lead: 0.6, text: "Then we chunk. Long documents get split into passages small enough to search, and small enough to fit into what a language model can read at once. Where you cut really matters. A chunk that splits a table or a procedure in half gives bad answers.", tail: 1.4 },
    s06: { lead: 0.6, text: "Then we embed. Each chunk becomes an embedding: a list of numbers that captures its meaning, so passages with similar meaning end up close together. And finally, we store everything in the index. Usually a vector index, for meaning-based search, and often a keyword index too, for exact things like product names and error codes. Each one catches what the other misses.", tail: 1.4 },
    s07: { lead: 0.6, text: "The second is the question path. Sometimes called retrieval and answering. Someone asks a question, in a chat, or a tool sends one automatically. We retrieve the most relevant chunks, by meaning, by keyword, or both. But only from documents that person is allowed to see. That's where access control has to be checked: at retrieval time, so the model is never handed something the person shouldn't read. Then we give the question and those chunks to a language model, and ask it to answer from them, with references. And we send back the answer and its sources.", tail: 1.4 },
    s08: { lead: 0.6, text: "Around both paths sit the parts that keep things healthy. A metadata store, which is a record of what's been processed, when, and from where. A job queue, holding work waiting to be done. Monitoring: is it up, is it fast, are the answers good, and what does it cost? And access control: who may see what.", tail: 1.4 },
    s09: { lead: 0.6, text: "Each of these parts gets its own attention later. Collecting and cleaning raise the question of keeping up with changes, and what to do when a source is slow or down. Chunking and embedding raise the question of how much work there is, and how to redo it safely. The index raises the question of which store, how big, and how fresh. Retrieving and answering raise speed, reuse, and what to do when the model is slow. The table on this page shows which module covers which part, so you can always find your way back.", tail: 1.4 },
    s10: { lead: 0.6, text: "Here's why seeing both paths matters. They want different things. The document path cares about throughput and completeness: every change processed, exactly once, eventually. The question path cares about speed and quality: a good answer, now. Many design choices help one path and cost the other. Keeping both in view helps you notice.", tail: 1.4 },
    s11: { lead: 0.6, text: "A real case also makes the ideas stick. Take a phrase like “back pressure”. It sounds vague. Now picture ten thousand changed documents arriving at once, and the embedding step falling behind. Suddenly you know exactly what problem it's solving.", tail: 1.4 },
    s12: { lead: 0.6, text: "And one honest note. Knowledge pipelines are a young kind of system. The classic system design maps don't mention embeddings or vector indexes. But the classic ideas, queues, caching, consistency, monitoring, apply to them directly. This course connects the two.", tail: 1.4 },
    s13: { lead: 0.6, text: "Let's walk two stories through the pipeline. This is the exercise for this lesson, so feel free to pause and do it yourself first.", tail: 1.4 },
    s14: { lead: 0.6, text: "Story one. A wiki page is edited at ten in the morning. Follow it through every part until a question can find the new text. Collected, cleaned, chunked, embedded, indexed, and recorded as done. At each step, ask: what could go wrong here? What you'll notice is that the edit touches six or seven parts, and any one of them can fail silently. Nobody is watching a single document go through. That's why the pipeline needs a record of what was processed.", tail: 1.4 },
    s15: { lead: 0.6, text: "Story two. Someone asks: how do I reset my access token? Follow the question until the answer comes back. Ask, retrieve, answer, return. At each step, ask: what would make this slow? The question touches fewer parts. But each one adds waiting time, and the language model step is usually the slowest. Those two lists, what can fail and what can be slow, preview most of this course.", tail: 1.4 },
    s16: { lead: 0.6, text: "What this lesson doesn't have yet is our real details. Which sources come first, and roughly how many documents each holds. Which tools or services we use for each part. How people will ask: a chat page, an integration in another tool, or an interface for other systems. And anything already decided, and why. That's the team's first design note. Your version of it goes in the “Current state” section of your design document. Write what you know, and mark the unknowns clearly. It's the input for the first lab. Until it's filled in, every number in this course is labelled as an example.", tail: 1.4 },
    s17: { lead: 0.6, text: "Next: a short capsule. Using an AI assistant for your first design conversation, and how to check what it gives you.", tail: 1.4 }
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
