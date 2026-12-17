// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "You're cooking from a recipe with twenty ingredients. One way to shop: read the first line, walk to the shop, buy flour, walk home. Read the second line, walk to the shop, buy eggs, walk home. Twenty trips.", tail: 1.4 },
    s02: { lead: 0.6, text: "Each trip was quick. It's the walking that made the evening long.", tail: 1.4 },
    s03: { lead: 0.6, text: "Now the opposite mistake. You need one lemon, so you buy the whole fruit stall and carry it home, just in case. One trip. But a heavy one, and most of it goes in the bin.", tail: 1.4 },
    s04: { lead: 0.6, text: "Those are the two antipatterns in this lesson.", tail: 1.4 },
    s05: { lead: 0.6, text: "First, a word. I O, short for input and output, means any reading or writing outside the program's own memory. A call to a database. A call to another service. A call to an outside provider. And every call pays a fixed cost before any useful work happens. The round trip across the network. The setting up. The waiting in line on the other side.", tail: 1.4 },
    s06: { lead: 0.6, text: "Chatty I O is the twenty trips to the shop. A task that makes many small calls, one after another, where one bigger call would do.", tail: 1.4 },
    s07: { lead: 0.6, text: "How do you notice it? A step is slow even though each call is fast. The logs show lots of tiny requests for each thing a person does. And the number of calls grows with the size of the result. Twenty chunks, twenty calls.", tail: 1.4 },
    s08: { lead: 0.6, text: "Why does it happen? Because people think one item at a time. For each chunk, get its text. Some tools hide the database behind ordinary-looking code, so every little call is invisible. And in testing, with one user and a nearby database, twenty fast calls still feel instant.", tail: 1.4 },
    s09: { lead: 0.6, text: "But the fixed costs add up. Say each call waits five milliseconds. Twenty in a row is a hundred milliseconds before anything useful happens. And the store has to accept and answer twenty requests instead of one.", tail: 1.4 },
    s10: { lead: 0.6, text: "The fix is to batch. Give me the text of these twenty chunks, in one call. Most stores and services have a batch form for exactly this. If things are always used together, store them together. And if calls really must be separate, and don't depend on each other, send them at the same time.", tail: 1.4 },
    s11: { lead: 0.6, text: "Extraneous fetching is the fruit stall. Fetching more data than the task uses.", tail: 1.4 },
    s12: { lead: 0.6, text: "It shows up as big responses for small results. Lots of network traffic between a service and its store. Memory spikes. Queries that read whole tables, or whole documents.", tail: 1.4 },
    s13: { lead: 0.6, text: "It happens because get everything, then pick, is quick to write. People fetch every field in case a later feature needs one. And without a limit, a search that returns ten results today returns ten thousand after a year of growth.", tail: 1.4 },
    s14: { lead: 0.6, text: "Every unneeded byte is read, sent, held in memory, and thrown away. And it hides a slow decline. The step gets slower month by month, with no change to the code.", tail: 1.4 },
    s15: { lead: 0.6, text: "The fix: ask for what you use. Only the fields you need. Filter and count where the data lives. Set limits and fetch in pages.", tail: 1.4 },
    s16: { lead: 0.6, text: "There's a balance, though. Batch too much and you're fetching things you don't need. Filter in the database, yes, but don't do heavy processing there. That was the busy database. The goal is a few calls, each asking for exactly what the next step needs.", tail: 1.4 },
    s17: { lead: 0.6, text: "Now our pipeline. The index returns twenty chunk ids. Version one asks the metadata store for each chunk's text, one at a time. Twenty calls. Then checks permission for each chunk. Twenty more. Then the source title for each. Twenty more. Sixty calls, and the model hasn't seen a word yet.", tail: 1.4 },
    s18: { lead: 0.6, text: "At five milliseconds each, that's three hundred milliseconds of waiting. At six questions a second, the store gets three hundred and sixty requests a second.", tail: 1.4 },
    s19: { lead: 0.6, text: "Redesign it. One call for all twenty texts, with their source titles stored alongside. One permission check for the whole set. Two calls. About ten milliseconds. Twelve requests a second. The store's load falls about thirty times, and we didn't make it any bigger.", tail: 1.4 },
    s20: { lead: 0.6, text: "The document path has the same trap. Sending chunks to the embedding service one per call, when it accepts a batch.", tail: 1.4 },
    s21: { lead: 0.6, text: "And extraneous fetching? Asking the index for the top two hundred chunks when the answer uses eight. Or fetching each chunk's embedding, a long list of numbers, when we only need its text.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, take the question path from your call map. For each arrow, write how many calls cross it per question, and how much data comes back. Mark any arrow where the calls grow with the number of chunks.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next: two antipatterns about waiting, and about setting things up again and again.", tail: 1.4 }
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
