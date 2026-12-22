// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Imagine a team that keeps its opening hours on two whiteboards. One by the front door. One in the back office.", tail: 1.4 },
    s02: { lead: 0.6, text: "On Monday, the manager changes the Saturday hours on the back-office board. Then she gets a phone call, and walks out before updating the front one. A customer comes to the door and reads the old hours.", tail: 1.4 },
    s03: { lead: 0.6, text: "Nobody did anything wrong. There are simply two copies, and for a while they disagree.", tail: 1.4 },
    s04: { lead: 0.6, text: "Now think about that customer. When the boards might disagree, they have two choices. They can trust the front board and go home with an answer. It might be out of date. Or they can insist on checking with the manager first. That means waiting. Maybe a long time. Maybe for nothing, if the manager can't be reached.", tail: 1.4 },
    s05: { lead: 0.6, text: "That little story holds the two words this whole module is about.", tail: 1.4 },
    s06: { lead: 0.6, text: "Availability means the system answers. Every request gets a reply. No error, no waiting forever. A system that is up is available.", tail: 1.4 },
    s07: { lead: 0.6, text: "Consistency means every answer reflects the latest change. Whichever copy you ask, you get the same, current data. If a document was edited a minute ago, a consistent system never shows you the old version.", tail: 1.4 },
    s08: { lead: 0.6, text: "So why have copies at all? One copy, on one machine, is simple. It is always consistent, because there is nothing to disagree with. But that one machine is also a single point of failure. If it stops, everything stops. And it can only handle so much work.", tail: 1.4 },
    s09: { lead: 0.6, text: "So real systems keep replicas. Extra copies of the same data, often on different machines, sometimes in different buildings. Replicas make a system more available, because if one copy fails, another can answer. And they let it handle more reads, because requests can be spread across the copies.", tail: 1.4 },
    s10: { lead: 0.6, text: "Here is the catch. Copies have to be kept in step. That takes time, and it takes a working connection between them. While a change travels from one copy to another, the copies disagree. If the connection breaks, they might disagree for much longer.", tail: 1.4 },
    s11: { lead: 0.6, text: "In that window, the system has to pick a behaviour.", tail: 1.4 },
    s12: { lead: 0.6, text: "It can prefer consistency. Refuse to answer, or wait, until it is sure the answer is current. That is correct, but less available.", tail: 1.4 },
    s13: { lead: 0.6, text: "Or it can prefer availability. Answer from whatever copy it can reach, even if that copy might be behind. It always replies, but sometimes with old data.", tail: 1.4 },
    s14: { lead: 0.6, text: "Most of the time, the difference is tiny. Changes arrive in well under a second, and nobody notices. The choice matters in the bad moments. When a copy is slow, or overloaded, or cut off. Good design means deciding in advance, and on purpose, what happens in those moments. Otherwise the choice gets made by accident, by whoever writes the code.", tail: 1.4 },
    s15: { lead: 0.6, text: "For a knowledge pipeline, consistency usually shows up as a simpler question. After a document changes, how long until search and answers reflect it? That delay has a name: staleness. How far behind is the copy you are reading?", tail: 1.4 },
    s16: { lead: 0.6, text: "And here is the module question. How fresh must search results be after a document changes?", tail: 1.4 },
    s17: { lead: 0.6, text: "Look at our pipeline. It keeps several copies of the same knowledge. The source itself, the wiki page or the ticket. The chunks and embeddings made from it. The vector index and the keyword index. The metadata store, with titles, owners and who may read what. And maybe replicas of the index, for capacity or safety.", tail: 1.4 },
    s18: { lead: 0.6, text: "Every step of the document path is a delay between the source changing and the indexes catching up. So our pipeline is never perfectly consistent with its sources. The real question is how far behind is acceptable. And for which data.", tail: 1.4 },
    s19: { lead: 0.6, text: "Two kinds of data deserve different answers.", tail: 1.4 },
    s20: { lead: 0.6, text: "Content, the text of documents. Answering from a version a few minutes old is usually fine. Keeping the chat working matters more.", tail: 1.4 },
    s21: { lead: 0.6, text: "Permissions, who may read a document. Suppose a file with salary data was shared with everyone by mistake, and access was removed five minutes ago. An answer that still quotes that file is a real problem. Here, being current matters more than answering at all.", tail: 1.4 },
    s22: { lead: 0.6, text: "So one system can make different choices for different data. That is not a contradiction. It is design.", tail: 1.4 },
    s23: { lead: 0.6, text: "Here is something to take to your team. After someone edits a document, how soon do they expect search to show the change? Minutes? Hours? The next day? And when access is removed, how soon must the document disappear from answers? Write both down. They are your first consistency requirements.", tail: 1.4 },
    s24: { lead: 0.6, text: "Next, we look at the famous rule behind this choice: the CAP theorem. And we will see exactly when it bites, and when it doesn't.", tail: 1.4 }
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
