// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A family shares one bathroom. On weekends, it's fine. On weekday mornings, five people need it between seven and eight, for very different things. One showers for twenty minutes. One needs thirty seconds to grab a toothbrush. The quick errand waits behind the long one.", tail: 1.4 },
    s02: { lead: 0.6, text: "And if a teenager decides that quarter past seven is the moment for a forty-minute bath, the whole family is late.", tail: 1.4 },
    s03: { lead: 0.6, text: "Two problems hide in that story. Everything happens in one room, whatever it's for. And inside that room, one person can take so much that everyone else waits.", tail: 1.4 },
    s04: { lead: 0.6, text: "The first problem is called monolithic persistence. Persistence means storing data so it survives restarts. Monolithic means in one big piece. So monolithic persistence is putting every kind of data a system has into one store, usually one database, just because it's there. Records, logs, files, queues of work, cached results, search data. All in one place.", tail: 1.4 },
    s05: { lead: 0.6, text: "You'll notice it when one database is the bottleneck for everything. When slow periods line up with one activity, like a weekly import. When the database is huge and growing fast in tables nobody reads. When backups take hours.", tail: 1.4 },
    s06: { lead: 0.6, text: "Nobody chooses this. It accumulates. Starting with one database is sensible. It's simple, and everyone knows it. Then each new kind of data goes there too, because it's easier than adding a new store.", tail: 1.4 },
    s07: { lead: 0.6, text: "The trouble is that different kinds of data are used in very different ways. Logs are written all the time and rarely read. Lookups are small and must be fast. Imports write millions of rows in a burst. Searching by meaning needs a special index. One store can't be good at all of that. And they all fight over the same processors and disks.", tail: 1.4 },
    s08: { lead: 0.6, text: "The fix is to give each kind of data a store that fits how it's used. That's what our data placement list from module five does. Logs to a log store. Files to file storage. Work to a queue. Search data to the index. Keep the database for the records that need its guarantees.", tail: 1.4 },
    s09: { lead: 0.6, text: "But separate where the patterns really clash. Not everywhere. Every extra store has to be run, backed up, secured, and understood. The aim is fewer fights, not the most stores.", tail: 1.4 },
    s10: { lead: 0.6, text: "The second problem is the noisy neighbor. Whenever several users, teams, or workloads share something with a fixed capacity, one of them can take so much that the rest suffer. Like the flat-mate playing music at three in the morning.", tail: 1.4 },
    s11: { lead: 0.6, text: "From the outside, it looks like this. Some users get slow at times that have nothing to do with what they're doing. The slow times line up with someone else's busy times. And callers who sent hardly anything get “too many requests” errors.", tail: 1.4 },
    s12: { lead: 0.6, text: "It happens because sharing is cheaper than giving everyone their own. And sharing works well, until one tenant grows, or runs a big batch job, or has a bug that loops.", tail: 1.4 },
    s13: { lead: 0.6, text: "The quiet users did nothing wrong, and they can't fix it themselves. From their side, the system just gets slow sometimes.", tail: 1.4 },
    s14: { lead: 0.6, text: "The fixes: measure use per tenant, so you can see who's using what. Give each one a limit, and where it matters, a reserved share nobody else can take. Put very different workloads on different resources. And schedule big batch work for quiet hours, at lower priority than people waiting for answers.", tail: 1.4 },
    s15: { lead: 0.6, text: "In our pipeline, these two come as a pair.", tail: 1.4 },
    s16: { lead: 0.6, text: "A first version might keep everything in one database. Documents, chunks, embeddings, the job queue, the question log, permissions, cached answers. Fine for a pilot. Then the weekly import writes a million rows. Twenty workers check the job queue every second. And the permission lookup on every single question has to compete with all of it.", tail: 1.4 },
    s17: { lead: 0.6, text: "And even with separate stores, the two paths share things. The embedding service's allowance, for instance. Here's an example. The allowance is three thousand requests a minute. Questions need about three hundred and sixty at the busy hour. A big import, left alone, grabs the lot. Start it on Monday morning, and questions fail just as people arrive at work.", tail: 1.4 },
    s18: { lead: 0.6, text: "The fix is small. Reserve six hundred a minute for questions. Cap the import. The import takes a little longer, and nobody asking a question ever notices. Or run it at night.", tail: 1.4 },
    s19: { lead: 0.6, text: "One more neighbor to watch. A team's tool that asks questions in a loop. Without a limit per caller, it takes everyone's allowance.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, list every resource the two paths share. The limit, what each path uses at its busiest, and the rule that protects people asking questions.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: the last two. Retrying until things break, and doing the same work over and over.", tail: 1.4 }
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
