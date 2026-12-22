// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "In module three, we met replication. One primary database accepts every write, and copies each change to replicas, usually a moment later. Back then, we were thinking about failures. If the primary dies, a replica takes over.", tail: 1.4 },
    s02: { lead: 0.6, text: "Today we look at the other reason teams add replicas. Reading.", tail: 1.4 },
    s03: { lead: 0.6, text: "Most systems read far more than they write. A status dashboard gets opened hundreds of times for every change it shows. Every question someone asks reads several records, but the pipeline writes each record just once.", tail: 1.4 },
    s04: { lead: 0.6, text: "One database machine can only answer so many reads per second. So you add replicas, each with a full copy, and you send reads to them. Two replicas, roughly three times the reading capacity. A replica used like this is called a read replica.", tail: 1.4 },
    s05: { lead: 0.6, text: "It's the cheapest scaling step there is. You don't reorganise any data. You just add copies.", tail: 1.4 },
    s06: { lead: 0.6, text: "But notice what it does not fix. Every replica has to apply every write. So replicas add reading capacity, never writing capacity. If the primary can't keep up with writes, more replicas won't help. That needs the splitting we see in the next lesson.", tail: 1.4 },
    s07: { lead: 0.6, text: "Now the surprise. Copying is asynchronous, so a replica is always a little behind. That's replication lag. Usually a fraction of a second. But under heavy load, or during a big batch of writes, it can grow to seconds, even minutes.", tail: 1.4 },
    s08: { lead: 0.6, text: "Most of the time nobody notices. Here are three times they do.", tail: 1.4 },
    s09: { lead: 0.6, text: "One. An administrator pauses a source. The page reloads, the read goes to a replica that hasn't got the change yet, and the source still says running. I just changed it, and it's not there.", tail: 1.4 },
    s10: { lead: 0.6, text: "Two. Someone refreshes twice. The first read hits a replica that's nearly current. The second hits one that's further behind. A document that said indexed now says processing. It went back in time.", tail: 1.4 },
    s11: { lead: 0.6, text: "Three. A permission is removed on the primary. A question is answered from a lagging replica that still has the old permission. That one isn't just confusing. It's a leak.", tail: 1.4 },
    s12: { lead: 0.6, text: "So what do we do about it? There are a few fixes, and most designs mix them.", tail: 1.4 },
    s13: { lead: 0.6, text: "The first is called read your own writes. The idea is simple. You always see your own changes, even if other people see them a moment later. One way: after someone saves something, send their reads to the primary for a short while, say ten seconds. Another way: anything a person can edit, like their own settings, is always read from the primary. A third way: remember where in the stream of changes their last write was, and only read from a replica that has caught up to that point.", tail: 1.4 },
    s14: { lead: 0.6, text: "The second fix is reads that never go backwards. Keep each person on the same replica for their whole session. They may see slightly old data, but never older than what they saw a moment ago.", tail: 1.4 },
    s15: { lead: 0.6, text: "The third fix is the most important. Route each read by what it needs. Permission checks, and anything a decision depends on, go to the primary. Dashboards and listings go to replicas.", tail: 1.4 },
    s16: { lead: 0.6, text: "And the fourth: watch the lag. Measure it, alert on it, and stop sending reads to a replica that's far behind. A replica ten minutes behind is worse than no replica at all.", tail: 1.4 },
    s17: { lead: 0.6, text: "Here's the uncomfortable part. Lag grows exactly when things are busy. Picture a full re-index at night. Every document gets a status change. Millions of writes. The replicas fall behind, and stale reads appear during the very hours the system is under the most pressure. So for those nights, either send metadata reads to the primary, or slow the writes so the replicas keep up.", tail: 1.4 },
    s18: { lead: 0.6, text: "In our pipeline, the example looks like this. Dashboards and source listings read from replicas, and the page says when it was last updated. An administrator's own changes use read your own writes. And the permission check at question time always reads the primary. A removed permission must take effect at once.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, list the main reads of the metadata store. For each one, write primary or replica, and how old the data may be. None, a few seconds, a minute. Then write the lag you'd alert on.", tail: 1.4 },
    s20: { lead: 0.6, text: "The big idea of this lesson: any replica is fine is a decision. Make it on purpose.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, we hit the wall replicas can't fix: too much data, or too many writes, for one machine. The answer is to split the data. Sharding and federation.", tail: 1.4 }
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
