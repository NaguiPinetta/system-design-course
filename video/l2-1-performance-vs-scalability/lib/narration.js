// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Two words come up in almost every design discussion. Performance, and scalability. They sound alike. Both seem to mean “fast enough”. But they ask different questions, and mixing them up leads to the wrong fix.", tail: 1.4 },
    s02: { lead: 0.6, text: "Performance asks how well the system handles one piece of work. How long does one question take to answer? How long does one document take to process?", tail: 1.4 },
    s03: { lead: 0.6, text: "Scalability asks what happens when the work grows. If ten times as many people ask questions, does the system keep up? And what does it cost to make it keep up?", tail: 1.4 },
    s04: { lead: 0.6, text: "Here is a simple test. If the system is slow for one person, with nothing else going on, that is a performance problem. If it is fast for one person, but slow when many people use it at once, that is a scalability problem.", tail: 1.4 },
    s05: { lead: 0.6, text: "Picture a small bakery with one very good baker. A loaf takes forty minutes, from dough to shelf. That is its performance. On a quiet Tuesday, everyone gets bread. On a holiday morning, the queue reaches the street. The baker is not any slower than on Tuesday. There is simply more work than one baker can do in a morning. That is a scalability problem.", tail: 1.4 },
    s06: { lead: 0.6, text: "Notice what helps. A better oven makes every loaf a little faster, on both days. A second baker helps a lot on the holiday, and not at all on Tuesday. Different problems, different fixes.", tail: 1.4 },
    s07: { lead: 0.6, text: "When a system needs to handle more work, there are two broad moves.", tail: 1.4 },
    s08: { lead: 0.6, text: "The first is to scale up. Use a bigger machine, with more processors, more memory, faster disks. It is simple, because the design does not change. But machines only get so big. The biggest ones are expensive. And one machine is still one machine. If it fails, everything stops.", tail: 1.4 },
    s09: { lead: 0.6, text: "The second is to scale out. Use more machines of the same size, and share the work between them. In principle there is no ceiling, and losing one machine is survivable. But the design has to allow it. The work must be splittable, and something has to decide which machine does what. We will see how in module four.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now, an important point. Fast does not mean scalable.", tail: 1.4 },
    s11: { lead: 0.6, text: "Imagine a design where every new document is compared with every existing document, to find duplicates. With a thousand documents, that is about half a million comparisons. Instant. With a million documents, it is about half a trillion. Same code. Now hopeless. The design was fine for performance, and wrong for scalability, because its work grows much faster than its data.", tail: 1.4 },
    s12: { lead: 0.6, text: "Some work does not split at all. If one step must happen in strict order, one item after another, adding machines will not speed it up. Designs that scale well keep those strictly ordered steps small and rare.", tail: 1.4 },
    s13: { lead: 0.6, text: "And scalability includes cost. “Can it handle ten times the load?” is only half the question. The other half is: for how much? If ten times the questions means roughly ten times the bill, that is usually fine. If the bill grows much faster than the load, that is a warning sign, even if the system technically keeps up.", tail: 1.4 },
    s14: { lead: 0.6, text: "So why does this matter for us?", tail: 1.4 },
    s15: { lead: 0.6, text: "First, it points you at the right fix. If one answer takes thirty seconds because one step is slow, ten machines give you ten slow answers at once. And making a slow step faster rarely solves a problem that only appears under load.", tail: 1.4 },
    s16: { lead: 0.6, text: "Second, it changes what you ask a vendor. “How fast is it?” is a performance question. “How fast is it with our data and our busiest hour, and what does that cost?” is the scalability question. That is the one that matters.", tail: 1.4 },
    s17: { lead: 0.6, text: "Third, scaling up is a respectable first answer. For many internal systems, one bigger machine is cheaper and simpler than a scaled-out design, for years.", tail: 1.4 },
    s18: { lead: 0.6, text: "Let's look at our pipeline. The question path is mostly about performance: how long one person waits for one answer. The usual suspect is the answer step, because a language model writing a reply often takes several seconds.", tail: 1.4 },
    s19: { lead: 0.6, text: "The document path is mostly about scalability. Can ingestion keep up with new and changed documents? How long does a full rebuild take as the collection grows? The good news is that each document can be cleaned, chunked and embedded on its own. That work splits naturally, so it can scale out.", tail: 1.4 },
    s20: { lead: 0.6, text: "Here is a question to take to your team. When someone says the pipeline is slow, is it slow for one person, or slow when many use it? The answer tells you which kind of problem you have.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, we look at two ways to measure speed: latency and throughput.", tail: 1.4 }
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
