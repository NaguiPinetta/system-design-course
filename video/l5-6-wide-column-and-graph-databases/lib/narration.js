// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a notebook with millions of pages. The pages are kept in strict alphabetical order, by the title at the top of each one. And each page can hold a different number of lines.", tail: 1.4 },
    s02: { lead: 0.6, text: "To find something, you go straight to the right title, and read down. And because the pages are sorted, asking for every page from “Alice, first of December” to “Alice, seventh of December” is one quick read. Those pages sit right next to each other.", tail: 1.4 },
    s03: { lead: 0.6, text: "That notebook is a wide-column store.", tail: 1.4 },
    s04: { lead: 0.6, text: "Each row has a row key, which is the page title. A row can hold many columns, and different rows can hold different columns. That's where the name comes from. The rows are kept sorted by key, and spread over many machines in ranges of keys. So the store can grow just by adding machines.", tail: 1.4 },
    s05: { lead: 0.6, text: "What is it good at? Three things. Writing a lot, very fast. Millions of small events an hour. Reading a range of rows by key, like all events for one person this week. And growing really big, over many machines, with copies.", tail: 1.4 },
    s06: { lead: 0.6, text: "What does it give up? Mostly, flexibility. You can ask by row key, or by a range of row keys. Ask by anything else, like “every thumbs down, from anyone”, and the store has to read everything. Many of these stores also let you trade freshness for speed, by choosing how many copies must agree on each read.", tail: 1.4 },
    s07: { lead: 0.6, text: "Here's the habit change. In a relational database, you design tables from the data, and then you can ask almost any question. In a wide-column store, you design tables from the questions.", tail: 1.4 },
    s08: { lead: 0.6, text: "You write down the questions first. Then, for each one, you choose a row key that makes the answer one sorted read. And if two questions need two different sort orders, you keep two tables with the same data. That duplication is on purpose. It's the same idea as denormalization from lesson five point four.", tail: 1.4 },
    s09: { lead: 0.6, text: "Now a different picture. A wall map with pins and strings. People, teams and documents are the pins. “Is a member of”, “is shared with”, “links to”, those are the strings.", tail: 1.4 },
    s10: { lead: 0.6, text: "Some questions are about the strings, not the pins. Start at this person, follow the strings, and tell me every document you can reach.", tail: 1.4 },
    s11: { lead: 0.6, text: "That's a graph database. The things are called nodes. The links between them are called edges. And its strength is following edges, several steps deep, quickly, without knowing ahead of time how many steps there will be.", tail: 1.4 },
    s12: { lead: 0.6, text: "Could a relational database do the same? Yes. It joins a table to itself once for every step. For one or two steps, that's fine. For “as many steps as it takes”, it gets slow, and the queries get hard to read.", tail: 1.4 },
    s13: { lead: 0.6, text: "What does a graph database give up? Fewer people know how to run it. Spreading one big graph over many machines is hard, because the links cross between machines. And it's clumsy at plain everyday work, like fetching one record, or counting things per month.", tail: 1.4 },
    s14: { lead: 0.6, text: "So where could these show up in our pipeline?", tail: 1.4 },
    s15: { lead: 0.6, text: "The question and answer log looks like a wide-column case. Every question, answer and rating is written once, and read by person and time, or by day. At large scale, that's textbook. But check the size first. With the example from the estimation sheet, six thousand questions a day, a whole year is about two million rows. A normal relational table handles that easily. A wide-column store earns its place at hundreds of millions of rows.", tail: 1.4 },
    s16: { lead: 0.6, text: "And the graph case? Permissions. Ana is in the support team. Support is part of customer operations. A document is shared with customer operations. So may Ana see it? You follow the member-of links upward until you hit a group the document is shared with. That's a traversal.", tail: 1.4 },
    s17: { lead: 0.6, text: "Most teams don't buy a graph database for this, though. They flatten the groups ahead of time. Whenever groups change, they work out every group each person belongs to and store that list. Then the check at question time is just a lookup.", tail: 1.4 },
    s18: { lead: 0.6, text: "And that's the lesson in one line. These two stores solve real problems, but narrow ones. Every extra store is something the team must learn, run, back up and secure. Add one when a clear question needs it.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, estimate how many log rows we'll write per day and how long we keep them. Then describe how our permission groups nest, and whether we follow the links at question time or flatten them ahead of time.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next, the store that's newest to most teams, and central to ours: the vector database.", tail: 1.4 }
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
