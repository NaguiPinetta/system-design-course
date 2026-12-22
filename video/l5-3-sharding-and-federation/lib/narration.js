// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A school library outgrows its one room. The librarian has two choices.", tail: 1.4 },
    s02: { lead: 0.6, text: "Choice one. Split by subject. The science books move to a second room. Fiction stays. Each room is smaller, each gets its own librarian, and someone looking for a novel never queues behind someone looking for chemistry.", tail: 1.4 },
    s03: { lead: 0.6, text: "Choice two comes later, when even fiction overflows. Split the alphabet. Authors A to M stay. N to Z go to a third room. Same kind of books in each room, and a sign at the door says which room has which authors.", tail: 1.4 },
    s04: { lead: 0.6, text: "Splitting by subject is called federation. Splitting one collection by a rule is called sharding. Both answer the same problem: one machine isn't enough anymore.", tail: 1.4 },
    s05: { lead: 0.6, text: "Read replicas, from the last lesson, help when there are too many reads. They don't help when there are too many writes, or simply too much data. For that, you have to divide the data itself.", tail: 1.4 },
    s06: { lead: 0.6, text: "Federation is the gentler step. Each kind of data gets its own database. Documents in one, job history in another, users and permissions in a third. A burst of job-history writes no longer slows down the permission check. The cost: a question that needs two databases must ask both and combine the answers, and one transaction can't cover both anymore.", tail: 1.4 },
    s07: { lead: 0.6, text: "Sharding goes further. You take one kind of data, say the processed-document records, and divide the rows across several databases, called shards. Same tables on every shard, different rows. A small router decides where each row goes, using one field called the shard key.", tail: 1.4 },
    s08: { lead: 0.6, text: "There are three common ways to use that key.", tail: 1.4 },
    s09: { lead: 0.6, text: "By range. Each shard takes a range of values, like source names A to H. Easy to understand, and records that belong together stay together. But ranges rarely hold equal amounts. One big source fills its shard.", tail: 1.4 },
    s10: { lead: 0.6, text: "By hash. You run the key through a calculation that turns any value into a number that looks random, but is always the same for the same value. That number picks the shard. Hashing the document id spreads records beautifully evenly. The price: all the documents of one source are scattered everywhere.", tail: 1.4 },
    s11: { lead: 0.6, text: "Or by directory. A lookup table that says which key lives on which shard. Most flexible, but it's one more thing that must be fast and must never fail.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now, the classic trap. A hot key. Say the shard key is the owning team, and one team asks half of all questions. That team's shard gets half the traffic while the others sit idle. And adding more shards doesn't help, because one key always lands on one shard.", tail: 1.4 },
    s13: { lead: 0.6, text: "The fixes: choose a key with many more different values, or add a second part to the key so one team's records spread out, or give the hot key a shard of its own.", tail: 1.4 },
    s14: { lead: 0.6, text: "There's another cost. Any question that doesn't include the shard key has to go to every shard, and the answers get merged. That's called scatter-gather. It works, but it's as slow as the slowest shard.", tail: 1.4 },
    s15: { lead: 0.6, text: "And then the data grows, and you add a shard. Which records have to move?", tail: 1.4 },
    s16: { lead: 0.6, text: "With the simplest rule, take the hash, divide by the number of shards, and keep the remainder, changing the number of shards changes the remainder for most keys. Go from four shards to five, and about four records in five move. That's most of your data, moving while the system runs.", tail: 1.4 },
    s17: { lead: 0.6, text: "Consistent hashing fixes that. Picture a ring. Each shard sits at many points around it, and each key goes to the next shard point after it. A new shard only takes over the stretches just before its own points. Four shards to five now moves about one record in five. Just the new shard's fair share.", tail: 1.4 },
    s18: { lead: 0.6, text: "One honest warning. Sharding makes everything more complex. Queries, backups, changes, operations. Most teams first tune their queries, buy a bigger machine, add replicas, add a cache, and try federation. Shard when you truly must.", tail: 1.4 },
    s19: { lead: 0.6, text: "In our pipeline, federation comes first. Job history grows fastest, so it moves to its own database. If the document records outgrow one machine, hash the document id, and keep each document's chunks on the same shard as the document. Avoid team or source as the only key. Both are uneven.", tail: 1.4 },
    s20: { lead: 0.6, text: "In lab nine, you'll see this by hand. Watch a hot shard appear, then add a shard and count the records that move.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, before splitting anything, we make one database much faster. Indexes, query plans, and when to copy data on purpose.", tail: 1.4 }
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
