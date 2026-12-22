// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Let's start with a quick recap. An embedding model reads a piece of text and gives back a list of numbers. Say, a thousand and twenty-four of them. And that list captures what the text means.", tail: 1.4 },
    s02: { lead: 0.6, text: "“How do I reset my password?” and “I forgot my login details” share almost no words. But their lists of numbers come out very similar.", tail: 1.4 },
    s03: { lead: 0.6, text: "Think of each list as a point on a map. A normal map has two directions. This map has a thousand and twenty-four, which nobody can picture. But the rule is simple. Nearby points mean similar meaning. Each list is called a vector, and that's why we talk about vector databases.", tail: 1.4 },
    s04: { lead: 0.6, text: "So how does search work? On the document path, every chunk gets embedded once, and its vector is stored. On the question path, the question gets embedded too, with the same model. Now it's one more point on the map. And the search is: find the stored points nearest to the question. That's similarity search.", tail: 1.4 },
    s05: { lead: 0.6, text: "The simplest way is to compare the question with every stored vector. That always finds the true nearest. But take our example from the estimation sheet. Four hundred thousand chunks. Every question means four hundred thousand comparisons, of a thousand numbers each. With many questions a second, or tens of millions of chunks, that gets too slow and too expensive.", tail: 1.4 },
    s06: { lead: 0.6, text: "So vector databases build an approximate index, prepared ahead of time. It lets a search look at only a small part of the vectors, and still usually find the nearest ones.", tail: 1.4 },
    s07: { lead: 0.6, text: "Two common ideas. The first is neighbourhoods. Group the points into districts, each with a centre. To search, find the closest few districts, then look only inside them. Like finding a café by first picking the right part of town.", tail: 1.4 },
    s08: { lead: 0.6, text: "The second is a network of shortcuts. Link every point to a few of its near neighbours, and add some long links on top, like motorways above local roads. A search takes the motorways towards the question, then walks the local roads to the closest points. The best-known version of this is called H N S W.", tail: 1.4 },
    s09: { lead: 0.6, text: "But approximate has a price. Sometimes the true nearest chunk sits in a district the search didn't open. You get a near chunk, but not the nearest.", tail: 1.4 },
    s10: { lead: 0.6, text: "The measure for this is called recall. Of the true top ten, how many did the search find? Every index has settings that trade recall for speed. Look in more districts, and recall goes up, but every search gets slower. There's no free setting. The team picks a point, by testing on its own questions, not by trusting a default.", tail: 1.4 },
    s11: { lead: 0.6, text: "Next, filtering. Next to each vector, we store details. Which document it came from, the date, and, most important, who may see it.", tail: 1.4 },
    s12: { lead: 0.6, text: "And where the filter runs really matters. If you search first and filter afterwards, you might find the fifty nearest chunks, then drop every one the person can't see. For someone who can see very little, that can leave no sources at all. If the index filters during the search, it keeps looking until it has enough allowed chunks. Either way, the rule from module zero holds. The permission filter runs before anything reaches the model. Every time. A missing filter isn't a quality problem. It's a leak.", tail: 1.4 },
    s13: { lead: 0.6, text: "Last idea, and a big one. Vectors from different embedding models can't be compared. Each model draws its own map. Search old chunks with a question from a new model, and you get nonsense, delivered with full confidence.", tail: 1.4 },
    s14: { lead: 0.6, text: "So changing the model means re-embedding every chunk, and building a new index. The safe way is to build the new index next to the old one, fill it in the background, test it with real questions, then switch over in one step. And store the model name and version on every vector, so you always know which map it belongs to.", tail: 1.4 },
    s15: { lead: 0.6, text: "You can feel all of this with a pencil. Draw twenty dots in four clumps, and circle each clump as a neighbourhood. Put a question right at the edge of one clump. Search only inside the nearest circle, and you may miss a dot just across the border that's actually closer. That's recall, on paper.", tail: 1.4 },
    s16: { lead: 0.6, text: "For your design document, write down the embedding model and version, how many vectors we'll hold, where the permission filter runs, the recall we're aiming for, and how we'll re-embed when the model changes.", tail: 1.4 },
    s17: { lead: 0.6, text: "Next lesson: the older cousin of vector search, the keyword search index, and why we usually want both.", tail: 1.4 }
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
