// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think of a laundry. A washer, a dryer, a folding table, and baskets in between. Washing takes forty minutes. Drying takes an hour. Folding takes ten.", tail: 1.4 },
    s02: { lead: 0.6, text: "When the dryer becomes the hold-up, the owner buys a second dryer. Not a second everything. When a dryer breaks, the wet baskets wait. Nothing already washed is lost. And if customers want shirts pressed, a pressing station slots in after drying, without touching the washers.", tail: 1.4 },
    s03: { lead: 0.6, text: "That's pipes and filters.", tail: 1.4 },
    s04: { lead: 0.6, text: "The problem: a job with several steps is written as one program. To speed up the slowest step, you have to copy the whole program. A crash in the last step means redoing the first ones. And changing one step means testing all of them.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution: split the job into filters. Each filter takes an input, does one thing, and passes on an output. Connect them with pipes, which are usually queues. Each filter runs as its own group of workers.", tail: 1.4 },
    s06: { lead: 0.6, text: "Notice how this stacks on last lessons. Every pipe is a small queue that levels the load. Every filter is its own pool of competing workers. So each step scales on its own. And if a step fails, its input just waits in the pipe.", tail: 1.4 },
    s07: { lead: 0.6, text: "One detail. The pipe usually carries a reference, like a document number and version. The text itself waits in shared storage. Queues are bad at carrying big things. We'll give that trick its own name in lesson ten point five.", tail: 1.4 },
    s08: { lead: 0.6, text: "When not to use it? When the steps are tiny, the queues cost more than the work. When a person is waiting, every pipe adds delay. And when the job must be all or nothing, splitting it makes that harder.", tail: 1.4 },
    s09: { lead: 0.6, text: "On a diagram, look for a row of boxes named with verbs. Fetch, clean, chunk. Arrows all pointing one way, with queues between them.", tail: 1.4 },
    s10: { lead: 0.6, text: "In our pipeline, ingestion is the perfect fit. Fetch gets the file. Clean turns it into plain text. Chunk splits it into passages. Embed turns each passage into numbers. Index writes them to the vector store and the keyword index.", tail: 1.4 },
    s11: { lead: 0.6, text: "Embed is usually the slowest and costliest step. So it gets the most copies. And if we change how we chunk, we re-run chunk, embed and index from the stored clean text. We don't fetch every source again.", tail: 1.4 },
    s12: { lead: 0.6, text: "And when the embedding service has a slow afternoon, fetch and clean keep going. The queue in front of embed grows, and drains again later. Nothing upstream notices. A new kind of source, say spreadsheets, only needs its own fetch and clean steps, and then joins the same line.", tail: 1.4 },
    s13: { lead: 0.6, text: "The price: four queues to watch, somewhere to keep the text between steps, and a document id carried all the way through, so someone can answer “where's my edit?”", tail: 1.4 },
    s14: { lead: 0.6, text: "Now the second pattern. Sequential convoy.", tail: 1.4 },
    s15: { lead: 0.6, text: "Here's the problem. Competing workers break order. Picture document forty-two. Created at nine o'clock. Edited a minute later. Deleted a minute after that. Three messages, three workers. If the delete finishes first and the create finishes last, the document is back in the index. Even though someone deleted it.", tail: 1.4 },
    s16: { lead: 0.6, text: "Making the whole queue strictly ordered would mean one worker. Far too slow. But order only matters within a group. All the messages about one document.", tail: 1.4 },
    s17: { lead: 0.6, text: "So the solution: give each message a group key, like the document id. The queue hands out one group's messages in order, to one worker at a time. Different groups run side by side. Picture several convoys of trucks. Each convoy stays in line. But many convoys drive at once.", tail: 1.4 },
    s18: { lead: 0.6, text: "The costs? Less parallel work. If one document gets a flood of edits, its messages still go one at a time. That's a hot key. And if one message keeps failing, its whole group is stuck behind it. So retry limits and the dead-letter queue matter even more.", tail: 1.4 },
    s19: { lead: 0.6, text: "And here's the honest part. Often you don't need a convoy at all. Put a version number on every message. Let the index refuse anything older than what it holds. And when a document is deleted, keep a short note saying so. Then a late “created” message is simply refused. Right answer, no ordering.", tail: 1.4 },
    s20: { lead: 0.6, text: "Use the convoy for steps where the sequence itself really matters. And on a diagram, if you see “in order” with no group named, ask: in order for what?", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, draw the document path as filters and pipes, with copies per filter, and write down what stops an old version from overwriting a new one.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next: who decides what happens next in a workflow. Everyone reacting on their own, or someone in charge.", tail: 1.4 }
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
