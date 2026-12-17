// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "“Our service is available ninety-nine percent of the time.” Sounds excellent, doesn't it? Ninety-nine out of a hundred.", tail: 1.4 },
    s02: { lead: 0.6, text: "Now turn it into time. A year has eight thousand, seven hundred and sixty hours. One percent of that is about eighty-eight hours. That's more than three and a half days a year when the service is down. If it all happened in one go, during the week of a big launch, nobody would call that excellent.", tail: 1.4 },
    s03: { lead: 0.6, text: "Availability, as a number, is simple. It's the share of time a service works. Time it works, divided by total time. We usually write it as a percentage, and people describe it by counting the nines. Ninety-nine point nine percent is three nines. Ninety-nine point nine nine is four nines.", tail: 1.4 },
    s04: { lead: 0.6, text: "Each extra nine cuts the allowed downtime by ten.", tail: 1.4 },
    s05: { lead: 0.6, text: "Two nines: about three and a half days a year. Around seven hours a month.", tail: 1.4 },
    s06: { lead: 0.6, text: "Three nines: about nine hours a year. Around forty-four minutes a month.", tail: 1.4 },
    s07: { lead: 0.6, text: "Four nines: under an hour a year. About four minutes a month.", tail: 1.4 },
    s08: { lead: 0.6, text: "Five nines: about five minutes a year. Twenty-six seconds a month.", tail: 1.4 },
    s09: { lead: 0.6, text: "Think about what that means. At four nines, a single failover that takes five minutes uses up more than a month's allowance. At five nines, there isn't even time for a person to notice a problem. Everything has to recover by itself. And every extra nine costs much more than the one before.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now, real requests don't touch just one part. They pass through several. So how do we combine them?", tail: 1.4 },
    s11: { lead: 0.6, text: "When parts are in sequence, a request only succeeds if every part works. So the availabilities multiply.", tail: 1.4 },
    s12: { lead: 0.6, text: "Take an example. An A P I at ninety-nine point nine percent. A search service at ninety-nine point nine. A model service at ninety-nine point five. Multiply them together, and you get about ninety-nine point three percent. That's lower than any single part. Every part you add to a chain lowers the whole, a little each time. It's the same arithmetic we saw with slow requests in module two.", tail: 1.4 },
    s13: { lead: 0.6, text: "When parts are in parallel, it works the other way. If two copies can each do the job, the request only fails when both fail at the same time. So instead, you multiply the chances of failure.", tail: 1.4 },
    s14: { lead: 0.6, text: "Two copies, each available ninety-nine percent of the time. Each is down one percent of the time. Both down at once? One percent of one percent. That's one in ten thousand. So together, they reach ninety-nine point nine nine percent. Two ordinary copies give you four nines. That's why failover and replicas are the main tools for availability.", tail: 1.4 },
    s15: { lead: 0.6, text: "But be honest about three things.", tail: 1.4 },
    s16: { lead: 0.6, text: "First, the copies must fail independently. The formula assumes they fail separately. Two copies in the same room, on the same power supply, running the same faulty update, often fail together. Then the real number is much closer to just one copy.", tail: 1.4 },
    s17: { lead: 0.6, text: "Second, the switch must work. Parallel copies only help if something notices the failure and routes around it.", tail: 1.4 },
    s18: { lead: 0.6, text: "Third, planned downtime usually counts too. Upgrades and maintenance are still time when people can't use the service.", tail: 1.4 },
    s19: { lead: 0.6, text: "You'll also hear three short terms. An S L I is what you measure. An S L O is the target you set yourself. And an S L A is a promise to someone else, usually with a penalty if you miss it.", tail: 1.4 },
    s20: { lead: 0.6, text: "Let's try our own question path, with example numbers. A chat service at ninety-nine point nine. A permission check at ninety-nine point nine five. A search index at ninety-nine point nine. A model service at ninety-nine point five.", tail: 1.4 },
    s21: { lead: 0.6, text: "Multiply them, and you get about ninety-nine point two five percent. That allows about sixty-six hours of downtime a year. The weakest link is clearly the model service.", tail: 1.4 },
    s22: { lead: 0.6, text: "So add a second, independent model service in parallel. Now the model step is almost never down, and the whole path rises to about ninety-nine point seven five percent. That's about twenty-two hours a year. Removing the weakest link cut the downtime to a third.", tail: 1.4 },
    s23: { lead: 0.6, text: "The document path is different. It runs in the background. If ingestion stops for an hour, search still works. It just gets a little staler. So there, availability shows up as freshness, not as errors.", tail: 1.4 },
    s24: { lead: 0.6, text: "And a question for your team: what availability does each outside service we depend on actually promise, in writing? Your question path can't honestly promise more than its weakest link, unless you have a fallback.", tail: 1.4 },
    s25: { lead: 0.6, text: "Lab six lets you build these chains yourself, and watch the downtime change as you add parts and copies.", tail: 1.4 },
    s26: { lead: 0.6, text: "But first, a short capsule. Every choice in this module, consistency or availability, one copy or two, is a decision someone will question later. Next, we learn to record it, with the help of an AI assistant.", tail: 1.4 }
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
