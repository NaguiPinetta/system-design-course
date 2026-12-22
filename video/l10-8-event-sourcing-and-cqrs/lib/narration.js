// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A bank statement doesn't just say “balance, one thousand two hundred and forty”. It lists every deposit and every payment since the account opened. The balance is what those lines add up to. Ask what the balance was on the third of March, and the bank adds up the lines until that date.", tail: 1.4 },
    s02: { lead: 0.6, text: "And the bank doesn't use one view of your money for every job. The teller's screen, the monthly statement, the fraud team's charts. All built from the same lines, each shaped for its reader.", tail: 1.4 },
    s03: { lead: 0.6, text: "Those are today's two patterns. Event sourcing, and CQRS.", tail: 1.4 },
    s04: { lead: 0.6, text: "Event sourcing first.", tail: 1.4 },
    s05: { lead: 0.6, text: "Most systems store only the current state. A document changes, and its record is overwritten. The old version is gone, and so is the reason. You can't ask what the index contained last Tuesday.", tail: 1.4 },
    s06: { lead: 0.6, text: "Event sourcing stores each change as an event. A short record of something that happened, in the past tense. Document eight twelve added. Changed to version four. Access list changed. Deleted. Events go into a log that's only ever added to. Never edited. The current state is whatever you get by replaying the events in order. And other parts build their own views from the log. Those are called projections. Want a view built a new way? Replay the log into it from the start.", tail: 1.4 },
    s07: { lead: 0.6, text: "When is it worth it? When history is a real requirement. A full audit trail. Questions about the past.", tail: 1.4 },
    s08: { lead: 0.6, text: "And here I want to be honest. Most of the time, it isn't worth it. The costs are heavy. Events are forever, so changing their shape later is painful. Mistakes are fixed with new events, not by editing. Deleting data is hard, because the log never forgets, so sensitive content has to live outside it, where it can be removed. Replays get slow as the log grows. Views lag behind. And the whole team has to learn to think in events.", tail: 1.4 },
    s09: { lead: 0.6, text: "On a diagram, look for a box called event log, with arrows in that say append, and arrows out that say replay.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now CQRS. It stands for command and query responsibility segregation. A mouthful, for a simple idea.", tail: 1.4 },
    s11: { lead: 0.6, text: "The same data is used in two very different ways. Writing needs checks and a tidy structure. Reading needs speed, and a shape that fits each search or screen. One model that tries to do both does neither well.", tail: 1.4 },
    s12: { lead: 0.6, text: "So split them. Commands, requests to change something, go to a write model. Queries, requests to read, go to read models, shaped for those questions, and kept up to date from the write side.", tail: 1.4 },
    s13: { lead: 0.6, text: "The cost? Two models to keep in step. And the read side lags. Someone adds a document, searches for it, and it isn't there yet. That surprises people.", tail: 1.4 },
    s14: { lead: 0.6, text: "The two patterns are often paired, but neither needs the other.", tail: 1.4 },
    s15: { lead: 0.6, text: "Here's the interesting part. Our pipeline already has a CQRS shape. The metadata store is the write model. Sources, documents, versions, access lists. The vector index and keyword index are read models. Questions only touch them. Naming it helps. How far behind may the indexes be? Say, fifteen minutes. And access changes must reach the read side fastest of all, because a person removed from a group must stop seeing those documents.", tail: 1.4 },
    s16: { lead: 0.6, text: "Now event sourcing. Suppose ingestion records every change as an event, each with a pointer to the file in object storage. Then the team switches to a better embedding model. Old vectors can't be compared with new ones, so every vector must be redone. With the log, a rebuild worker replays the events, fetches each document's file, embeds it with the new model, and fills a second index. The old index keeps answering. When the new one catches up, questions switch over.", tail: 1.4 },
    s17: { lead: 0.6, text: "But be honest about it. A rebuild alone doesn't need event sourcing. A list of current documents plus the stored files is enough. The log earns its cost only if you also want history. What could this person find on the first of March? Who changed this access list, and when? Many teams choose a middle way. A normal database, plus a change log written alongside it.", tail: 1.4 },
    s18: { lead: 0.6, text: "For your design document, write down how you'll rebuild the index when the model changes, and whether that needs a log at all.", tail: 1.4 },
    s19: { lead: 0.6, text: "That's the last pattern lesson in this module. Seventeen patterns, with fancy names. Next, in the capsule, we'll see what happens when an AI assistant reaches for those names, and how to check that every label on your diagram has earned its place.", tail: 1.4 }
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
