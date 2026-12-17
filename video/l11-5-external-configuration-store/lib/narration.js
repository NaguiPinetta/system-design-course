// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a restaurant that prints the day's prices inside every menu. The price of fish goes up, and someone has to reprint every single menu. On a busy night, some tables still get the old one.", tail: 1.4 },
    s02: { lead: 0.6, text: "Now picture a restaurant with a chalkboard by the door. One person changes one line, and every waiter reads the same board.", tail: 1.4 },
    s03: { lead: 0.6, text: "That chalkboard is the pattern in this lesson. The external configuration store.", tail: 1.4 },
    s04: { lead: 0.6, text: "First, a word. A setting is a choice the software reads, rather than a rule it contains. How long a chunk is. Which embedding model to call. How many results to fetch for each question. When to visit each source. Settings change far more often than code. And a test copy of the system needs different values from the live one.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's the problem. Settings end up scattered. Some are written into the code. Some sit in a file shipped with each service. Some live in a spreadsheet someone keeps. To change one, you build and redeploy the service. Sometimes several services at once. And copies disagree. The chunker thinks chunks are five hundred tokens long. Retrieval assumes four hundred. Nothing crashes. The answers just get quietly worse. And nobody can tell you what value was live last Tuesday, or who changed it.", tail: 1.4 },
    s06: { lead: 0.6, text: "The solution is the chalkboard. One store, outside every application, whose only job is to hold settings. Each service reads what it needs when it starts. Then it either checks again now and then, or gets told when something changes.", tail: 1.4 },
    s07: { lead: 0.6, text: "Every change creates a new version. Who changed it, when, and why. That's the audit trail. So going back to the old value is one step. And values get checked before they're accepted. A chunk size of minus one, or a model name nobody recognises, is refused.", tail: 1.4 },
    s08: { lead: 0.6, text: "When should you use it? When several services share settings. When settings change between releases. When you run more than one environment. When you need to know who changed what. Or when you want to try something on one source before all the others.", tail: 1.4 },
    s09: { lead: 0.6, text: "When not? One small service whose settings change once a year. A file shipped with the code is simpler.", tail: 1.4 },
    s10: { lead: 0.6, text: "And even when it fits, there are costs. It's one more part to run. If it's down when a service starts, that service might not start, so every service keeps a last-known-good copy. Changes reach different services at slightly different moments. And here's the big one. A live change skips the testing a release gets. A bad value can do as much damage as bad code.", tail: 1.4 },
    s11: { lead: 0.6, text: "On a diagram, look for one settings box with thin arrows going out to many services, read at start, and one arrow coming in from an admin tool.", tail: 1.4 },
    s12: { lead: 0.6, text: "One more rule. Secrets don't go in there. Passwords, API keys, access tokens. They belong in a secret store. Encrypted, tighter permissions, every read logged, and easy to replace. The config store holds only the secret's name. Never the secret itself.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, the store might hold the chunk size, five hundred tokens. The overlap. The embedding model name. Retrieval's top-k, say eight. The schedule for each source, and whether each source is switched on.", tail: 1.4 },
    s14: { lead: 0.6, text: "And here's the real lesson. Not all settings are equal.", tail: 1.4 },
    s15: { lead: 0.6, text: "Top-k is safe to change live. It affects the next question, and you can undo it in a minute.", tail: 1.4 },
    s16: { lead: 0.6, text: "The model name is not. The vector index holds vectors made by one model. Embed the questions with a different model, and they match badly. So that key changes only together with a planned full re-index. The store should refuse a casual edit.", tail: 1.4 },
    s17: { lead: 0.6, text: "Chunk size sits in between. Safe to change, but old and new chunks differ until the next full re-index. So write down when that happens.", tail: 1.4 },
    s18: { lead: 0.6, text: "Two more habits. Every service logs which configuration version it's running. So a dashboard can show that retrieval is on version forty-one, but the chunker is still on forty. And if the store can't be reached, services carry on with the last version they read, and raise an alert.", tail: 1.4 },
    s19: { lead: 0.6, text: "And a risky change goes to the test copy first, or to one source first. Watch it for a day. Then roll it out everywhere. It's the same care a release gets, just faster, and with a one-step way back.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, list every setting the pipeline depends on. Its value, where it lives today, who reads it. And give each one a label. Safe to change live. Change only with a plan. Or secret.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: a question about machines rather than settings. When should several small jobs share one computer, and when does each deserve its own?", tail: 1.4 }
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
