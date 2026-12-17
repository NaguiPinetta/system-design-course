// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture two ways of keeping records about the documents in a library.", tail: 1.4 },
    s02: { lead: 0.6, text: "The first is a ledger. Big books with ruled columns. One book lists every document: its id, where it came from, its title, its status. A second book lists every piece of every document: the piece, which document it belongs to, its position, its text. Every line has the same columns. To see one document with all its pieces, you find it in the first book, note its id, and look up the lines with that id in the second.", tail: 1.4 },
    s03: { lead: 0.6, text: "The second way is folders. One folder per document. A cover sheet on top, the pieces clipped behind it. And different folders can hold different kinds of sheets. To see a document with its pieces, you pull one folder.", tail: 1.4 },
    s04: { lead: 0.6, text: "The ledger is a relational database. People usually call it a SQL database, after the language you use to ask it questions. The folders are one kind of NoSQL database: a document store.", tail: 1.4 },
    s05: { lead: 0.6, text: "Let's take the ledger first. A relational database keeps data in tables. Each row is one thing, like one document. Each column is one fact about it, like its title. The list of tables and columns is called the schema, and the database is strict about it. A row that doesn't fit is refused.", tail: 1.4 },
    s06: { lead: 0.6, text: "Every row has a primary key, a value that identifies it, like the document id. And tables are linked by pointing at each other's keys. Each chunk says which document it belongs to. When you ask for rows from two tables at once, matched on that key, that's called a join.", tail: 1.4 },
    s07: { lead: 0.6, text: "The relational database's strongest feature is the transaction. A transaction groups several changes so that they all happen, or none of them do. Say the pipeline marks a document as indexed and saves its forty chunks. If the machine dies halfway, the database undoes the partial work. Nobody ever sees a document marked indexed with half its chunks missing.", tail: 1.4 },
    s08: { lead: 0.6, text: "These guarantees have a name you'll meet in product pages: ACID. All or nothing. The data stays within its rules. Changes running at the same time don't trip over each other. And once a change is confirmed, it survives a crash.", tail: 1.4 },
    s09: { lead: 0.6, text: "Now the folders. NoSQL is a loose label for databases that don't use tables and joins. There are four main families.", tail: 1.4 },
    s10: { lead: 0.6, text: "Key-value stores are a giant lookup table. Give a key, get a value. Very fast, very simple.", tail: 1.4 },
    s11: { lead: 0.6, text: "Document stores keep each record as a self-contained document, which can hold lists and nested parts.", tail: 1.4 },
    s12: { lead: 0.6, text: "Wide-column stores handle huge numbers of writes, with rows that can have very many columns.", tail: 1.4 },
    s13: { lead: 0.6, text: "And graph databases store things and the links between them.", tail: 1.4 },
    s14: { lead: 0.6, text: "Many of these were built to spread across many machines from day one, and some relax the strict guarantees to do it. Copies agree after a while, rather than instantly. That's the eventual consistency we met in module three.", tail: 1.4 },
    s15: { lead: 0.6, text: "Honestly, though, the line is blurry today. Plenty of relational databases spread over machines, and plenty of NoSQL databases offer transactions. So ask what a product guarantees, not which label it wears.", tail: 1.4 },
    s16: { lead: 0.6, text: "How do you choose? Lean towards tables when the data has a clear structure with lots of links, when changes must happen together, and when people will ask questions you can't predict. Lean towards NoSQL when the data has no fixed shape, when you always read it the same way, often by one key, or when it's simply too big for one machine.", tail: 1.4 },
    s17: { lead: 0.6, text: "And remember, most systems use both. The real question isn't SQL or NoSQL for everything. It's which store for this piece of data.", tail: 1.4 },
    s18: { lead: 0.6, text: "In our pipeline, the metadata store is a natural fit for tables. Sources, documents, statuses, owners, access rules. A stable structure, lots of links, and people asking things like: which wiki documents failed last night? Transactions help too.", tail: 1.4 },
    s19: { lead: 0.6, text: "Processed-document records vary in shape. A ticket has a requester. A wiki page has a parent page. A document store holds that comfortably, though a table with one flexible column can too.", tail: 1.4 },
    s20: { lead: 0.6, text: "Chunk text is written once and then read by id when someone asks a question. That's a key-value pattern.", tail: 1.4 },
    s21: { lead: 0.6, text: "A sensible default for a small team is one relational database to start, and a specialised store only when a clear need appears. Every extra store is one more thing to run and back up.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, list each kind of data the pipeline keeps, the kind of store you'd choose, and one reason. And mark the changes that must happen together.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next, we make copies of a database to handle more reads, and meet a surprise: reading something you just wrote, and not finding it.", tail: 1.4 }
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
