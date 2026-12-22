// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "You need every page of a nine-hundred-page manual that mentions refunds.", tail: 1.4 },
    s02: { lead: 0.6, text: "If the manual has no index at the back, you read all nine hundred pages. If it has one, you look up refunds, it says pages one hundred and twelve, three hundred and forty, and three hundred and forty-one, and you turn straight to them. Same book, same answer. One way takes an afternoon. The other takes a minute.", tail: 1.4 },
    s03: { lead: 0.6, text: "A database works exactly the same way.", tail: 1.4 },
    s04: { lead: 0.6, text: "When you ask a database something like, which documents from the wiki failed, it has to find the matching rows. Without help, it reads every row in the table and checks each one. That's called a full table scan. With a hundred rows, nobody cares. With ten million rows, asked thousands of times a day, it's the most common reason a database feels slow.", tail: 1.4 },
    s05: { lead: 0.6, text: "An index is a separate, sorted list the database keeps next to the table. The values of a column, each with a pointer to the rows that hold it. An index on the source column lets the database jump straight to the wiki's rows.", tail: 1.4 },
    s06: { lead: 0.6, text: "An index can also cover two columns in order, like source, then status. Think of a phone book sorted by surname and then first name. It finds Anna Smith instantly. But notice: it's useless for finding everyone called Anna. An index helps only the questions that match its order.", tail: 1.4 },
    s07: { lead: 0.6, text: "So why not index everything? Because indexes aren't free. Every time a row is written, every index on that table has to be updated too. Six indexes means seven pieces of work for every new row. On a table that's written all day, like job history, too many indexes make the writes slow. They take space as well.", tail: 1.4 },
    s08: { lead: 0.6, text: "The rule of thumb: index the columns your frequent questions filter or sort by. And not much else.", tail: 1.4 },
    s09: { lead: 0.6, text: "Here's a word you'll hear from developers: the query plan. With a SQL database, you say what you want, not how to get it. A part of the database called the planner decides how. Which index to use, which table to read first. That decision is the plan, and you can ask the database to show it.", tail: 1.4 },
    s10: { lead: 0.6, text: "You don't need to read one. But know what a developer looks for. A scan on a big table where an index was expected. Estimates that are way off, which means the database has an out-of-date picture of its data. Or a join that rereads one table for every row of another.", tail: 1.4 },
    s11: { lead: 0.6, text: "Tuning usually goes in this order. First, find the slow questions. Most databases can log every query slower than a set limit. Fix the ones that are slow and frequent, and ignore the rest. Add the missing index. Ask for less: only the columns you need, and a page of twenty results, not ten thousand. And avoid asking one at a time. Fetching a list of documents and then asking separately about each one is slow. Asking once is fast.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now the second half of the title. Denormalization.", tail: 1.4 },
    s13: { lead: 0.6, text: "A relational database is normally designed so every fact lives in exactly one place. The source's name lives only in the sources table. That's called normalized. Change the name once, and it's changed everywhere, and the data can never disagree with itself. The cost is joins. To show documents with their source names, the database combines two tables.", tail: 1.4 },
    s14: { lead: 0.6, text: "Denormalizing means copying a fact into more places, on purpose, so a frequent question needs no join. Reads get simpler and faster. But every copy must be kept in step. Rename a source, and every one of its documents must change too. Miss one, and your data disagrees with itself.", tail: 1.4 },
    s15: { lead: 0.6, text: "A middle way is a materialized view. A stored result of a question that gets refreshed on a schedule. The truth stays in one place, and you read from the prepared answer.", tail: 1.4 },
    s16: { lead: 0.6, text: "And the order matters. Tune first, denormalize second. Many we-need-to-denormalize problems disappear with one good index.", tail: 1.4 },
    s17: { lead: 0.6, text: "In our pipeline, here's a strong case for copying on purpose. When retrieval returns chunks, each one must be checked against what the person may read. If every chunk carries a copy of its access group, that check needs no join. But when a source's access changes, every chunk must be updated, fast. A stale copy here is a leak.", tail: 1.4 },
    s18: { lead: 0.6, text: "For your design document, list the three most frequent questions the metadata store answers, and the index for each. Then record any data you copy on purpose, where the truth lives, and how fast the copies must follow.", tail: 1.4 },
    s19: { lead: 0.6, text: "Next, we look at the simplest stores of all. Key-value and document stores, and what they're perfect for in our pipeline.", tail: 1.4 }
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
