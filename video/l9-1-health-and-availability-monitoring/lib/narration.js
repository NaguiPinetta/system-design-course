// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a small hotel with a night porter. Every hour he walks the corridor. The lights are on. The lift answers its button. The front door locks.", tail: 1.4 },
    s02: { lead: 0.6, text: "That's useful. But once a night he does something cleverer. He goes out to the street and rings the front desk, as if he were a guest, and asks for a room. If the phone rings out, he knows something no walk down the corridor would ever tell him.", tail: 1.4 },
    s03: { lead: 0.6, text: "This module is about monitoring. Monitoring means collecting numbers and events from a running system, so people can tell whether it's doing its job, notice when it stops, and find out why.", tail: 1.4 },
    s04: { lead: 0.6, text: "We start with the most basic question of all. Is it working?", tail: 1.4 },
    s05: { lead: 0.6, text: "There are two ways to find out, and the porter uses both.", tail: 1.4 },
    s06: { lead: 0.6, text: "The first is to ask each part. A health endpoint is a special address on a service that answers one tiny question. Are you working? We met it in module four, where the load balancer asks it every few seconds.", tail: 1.4 },
    s07: { lead: 0.6, text: "There are two kinds, and it's worth keeping them apart. Alive means the program is running and can answer. If it isn't, restart it. Ready means it can do real work, because it can reach what it depends on. If it isn't ready, stop sending it work. But restarting it won't help if the index is down.", tail: 1.4 },
    s08: { lead: 0.6, text: "Mix them up, and you get a nasty loop. If the alive check calls the model provider, then a provider outage makes every copy of the question service look dead. They all get restarted, again and again, for a problem that isn't theirs.", tail: 1.4 },
    s09: { lead: 0.6, text: "The second way is to act like a person. A synthetic check is a small program that uses the system from the outside, on a schedule. It signs in, asks a known question, and checks the reply.", tail: 1.4 },
    s10: { lead: 0.6, text: "Why bother, if every part says it's healthy? Because the worst faults live between parts. An expired certificate. A wrong network rule. A permission setting that blocks everyone. Every part is green, and nobody can use it. The synthetic check is the porter ringing the front desk.", tail: 1.4 },
    s11: { lead: 0.6, text: "And then there's the fullest answer of all. Real traffic. Of all the questions people asked in the last five minutes, how many got an answer without an error? That's your most honest availability number, because it's what people actually lived through.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now three short words from module three. S L I, S L O, S L A.", tail: 1.4 },
    s13: { lead: 0.6, text: "The S L I is the measurement. The share of questions answered without an error, over thirty days.", tail: 1.4 },
    s14: { lead: 0.6, text: "The S L O is your target for it. Say, ninety-nine point five percent. It's a proposal the team agrees. Not a law of nature.", tail: 1.4 },
    s15: { lead: 0.6, text: "The S L A is a promise to someone else, with a consequence if you miss it. Plenty of internal tools don't have one, and that's fine.", tail: 1.4 },
    s16: { lead: 0.6, text: "The gap between a hundred percent and your target is called the error budget. Say you get a hundred and eighty thousand questions a month. Half a percent of that is nine hundred. That's how many failures you've agreed to accept. If one bad release burns six hundred of them in an afternoon, the team knows, in numbers, that it's time to fix things rather than ship more.", tail: 1.4 },
    s17: { lead: 0.6, text: "In our pipeline, two synthetic checks are worth more than all the rest.", tail: 1.4 },
    s18: { lead: 0.6, text: "The first is the known question. Every minute, a test account asks a question whose answer lives in a known test document. It passes only if an answer comes back in time, the right document was retrieved, and the answer cites it. One check covers sign-in, search, permissions, the model, and citations, all at once.", tail: 1.4 },
    s19: { lead: 0.6, text: "A bigger version runs a test set of, say, fifty questions every hour, and reports the retrieval hit rate. How often the right document came back near the top. If that drops from ninety-two percent to seventy, search got worse. Even though nothing is down.", tail: 1.4 },
    s20: { lead: 0.6, text: "The second is the canary document. Every hour, a script writes the current time into a test document in one of the sources. Another check searches for that time and notes when it shows up. The gap is the freshness lag. How long from a document changing to it being searchable. The whole document path, measured in the one number people care about.", tail: 1.4 },
    s21: { lead: 0.6, text: "One more thing. Availability isn't usefulness. A pipeline that answers every question instantly with “I couldn't find anything” is fully up, and completely useless. So health checks have to look at the answer, not just the fact that one came back.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, write the availability part. Your S L Is, a proposed target for each, whether slow or empty answers count as success, and which synthetic checks you'll run.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next: is it fast enough, and is it about to run out of room?", tail: 1.4 }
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
