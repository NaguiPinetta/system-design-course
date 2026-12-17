// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A big library keeps its books on shelves in order of a catalogue number. That's perfect when you know the number. But readers ask other things. What do you have by this author? How many books did we add this month, per subject?", tail: 1.4 },
    s02: { lead: 0.6, text: "So the library keeps a card file sorted by author, each card pointing to a catalogue number. It keeps a noticeboard with this month's totals, updated every evening. And when one building fills up, books move to a second building, split by number.", tail: 1.4 },
    s03: { lead: 0.6, text: "Split the shelves. Keep a prepared summary. Keep a second way to look things up. Those are today's three patterns.", tail: 1.4 },
    s04: { lead: 0.6, text: "The first is sharding. We met it in lesson five point three, so just a recap.", tail: 1.4 },
    s05: { lead: 0.6, text: "The problem: one store can't hold all the data, or keep up, on one machine. The solution: split the records over several stores, called shards, using one field, the shard key, to decide where each lives.", tail: 1.4 },
    s06: { lead: 0.6, text: "Use it only when one machine truly isn't enough, after tuning, caching and read copies. Because here's the catch. Sharding makes the shard key fast, and almost everything else slower. Any question without the shard key has to ask every shard. Joins get hard. And the key is very hard to change later.", tail: 1.4 },
    s07: { lead: 0.6, text: "On a diagram, look for a stack of identical store boxes with a router in front.", tail: 1.4 },
    s08: { lead: 0.6, text: "The next two patterns are the usual answers to what sharding breaks.", tail: 1.4 },
    s09: { lead: 0.6, text: "The second is the materialized view.", tail: 1.4 },
    s10: { lead: 0.6, text: "The problem: some questions are asked often, but answering them means counting, grouping or combining a lot of data. Do that fresh on every request, and it's slow, and it loads the store for everyone.", tail: 1.4 },
    s11: { lead: 0.6, text: "The solution: work out the answer in advance and store it, shaped exactly like the question. That's the view. The view isn't the truth. The original records are. The view is a copy, kept up to date by a rule. Either a job rebuilds it on a schedule, or every change also updates the view, through a message.", tail: 1.4 },
    s12: { lead: 0.6, text: "Use it for frequent, expensive questions where an answer a few minutes old is fine.", tail: 1.4 },
    s13: { lead: 0.6, text: "Don't use it when the answer must be exactly current. A permission check, for example. And know the costs. More storage. A refresh job to run and watch. And the view can be stale. If the refresh fails quietly, the view goes on looking fine while it drifts away from the truth. So show people how old it is.", tail: 1.4 },
    s14: { lead: 0.6, text: "The good news: a view can always be rebuilt from the original data. Mistakes are recoverable.", tail: 1.4 },
    s15: { lead: 0.6, text: "On a diagram, it's a box labelled view or summary, fed by a refresh job, read by a dashboard. Nobody writes to it except the refresh.", tail: 1.4 },
    s16: { lead: 0.6, text: "The third is the index table.", tail: 1.4 },
    s17: { lead: 0.6, text: "The problem: records are stored by one key, but people need to find them by another field. Many stores can only look up fast by the main key. So finding everything one team owns means reading everything, on every shard.", tail: 1.4 },
    s18: { lead: 0.6, text: "The solution: a second table, keyed by that other field, pointing to the main keys. Look up the owner, get a list of document ids, fetch those documents. It can even carry a few copied fields, like the title, so a list screen needs only one read.", tail: 1.4 },
    s19: { lead: 0.6, text: "Don't build one if your database can just index the field. A relational database usually can. And know the cost. Every write now updates two places. If one fails, they drift apart. So keep a check that compares them.", tail: 1.4 },
    s20: { lead: 0.6, text: "On a diagram, look for a small table labelled “by owner” or “lookup”, read first, before the main store.", tail: 1.4 },
    s21: { lead: 0.6, text: "In our pipeline, say we've sharded document records by document id, over four shards. Looking up one document is fast. But the admin screen “show me everything the support team owns” now asks all four shards. So we add an index table keyed by owner. One read gives the list. The document record stays the truth, the index is updated with each write, and a nightly check fixes any differences. And one firm rule. What a person may read is still decided at retrieval time, from the truth, never from a copy.", tail: 1.4 },
    s22: { lead: 0.6, text: "Then the operations dashboard. For each source, how many documents, how many failed, and how stale is the oldest. Counting that on every visit means reading every record on every shard. So a job runs every five minutes and writes one row per source into a small view. The dashboard reads it and shows “updated two minutes ago”. If the job stops, the dashboard says “updated three hours ago”, and monitoring raises an alert.", tail: 1.4 },
    s23: { lead: 0.6, text: "For your design document, list every copy of data you keep. What it copies, how it's refreshed, how stale it may be, and what checks it.", tail: 1.4 },
    s24: { lead: 0.6, text: "Next: the two biggest patterns in the module, and the most expensive. Event sourcing and CQRS.", tail: 1.4 }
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
