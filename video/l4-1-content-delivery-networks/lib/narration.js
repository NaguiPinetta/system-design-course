// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a company with offices on three continents. Everyone opens the same chat app to ask the knowledge pipeline a question.", tail: 1.4 },
    s02: { lead: 0.6, text: "That app is a bundle of files. A page, some scripts, a stylesheet, a logo, a few fonts. Now imagine all of those files live on one server, in one city. Someone on the other side of the world has to wait for every single file to cross an ocean. In module one we saw that a round trip between continents takes something like a hundred to a hundred and fifty milliseconds. And loading an app takes many round trips.", tail: 1.4 },
    s03: { lead: 0.6, text: "A content delivery network, or CDN, fixes this. It keeps copies of your files on many servers, spread around the world, close to the people who use them. Those servers are called edge servers, because they sit at the edge of the network, near the people. Your own server, the one with the original files, is called the origin.", tail: 1.4 },
    s04: { lead: 0.6, text: "When someone opens the app, DNS sends them to a nearby edge server. The files come from down the street instead of from another continent.", tail: 1.4 },
    s05: { lead: 0.6, text: "There are two ways to get files onto the edge.", tail: 1.4 },
    s06: { lead: 0.6, text: "The first is called pull. The edge starts empty. The first time someone asks for a file, the edge doesn't have it. That's called a cache miss. So it fetches the file from the origin, passes it on, and keeps a copy. The next person nearby gets the copy straight from the edge. That's a cache hit. Each copy is kept for a set time, called its time to live. After that, the edge checks with the origin again.", tail: 1.4 },
    s07: { lead: 0.6, text: "Pull is easy to run. You point the CDN at your origin, and it fills itself.", tail: 1.4 },
    s08: { lead: 0.6, text: "The second way is push. Here, you upload the files to the CDN yourself, usually every time you release a new version. Nobody waits for a first fetch. You decide exactly what is on the edge, and when it changes. The cost is work. You have to upload every change, remove old files, and pay to store files nobody may ever ask for.", tail: 1.4 },
    s09: { lead: 0.6, text: "So pull suits most sites. Push suits a small set of big files that change rarely, on a schedule.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now the honest part. A CDN works because the same file is useful to many people. The chat app's files, yes. Public documents, yes. A report that lots of people download, yes.", tail: 1.4 },
    s11: { lead: 0.6, text: "But most of what a knowledge pipeline produces is not like that. An answer is written for one question, from one person, filtered by what that person is allowed to see. The next question is different. Even the same question might get a different answer for someone with different access.", tail: 1.4 },
    s12: { lead: 0.6, text: "So those responses pass straight through the edge, to the origin, every time. Caching them at the edge would be useless at best. At worst, it's a leak. One person's answer, served to somebody else.", tail: 1.4 },
    s13: { lead: 0.6, text: "That's worth saying clearly. For our pipeline, most of the waiting is the model writing the answer. A CDN does nothing for that. It makes the app open quickly. It does not make answers come back faster.", tail: 1.4 },
    s14: { lead: 0.6, text: "One more trade-off: the time to live. A long time to live, say a week, means more cache hits and less work for the origin. But a fix can take a week to reach everyone. A short one, say a minute, spreads changes quickly, but sends more requests back to the origin.", tail: 1.4 },
    s15: { lead: 0.6, text: "A common trick is to put a version number in each file's name. App version forty-two, app version forty-three. A new release uses new names, so the old files never need to change, and they can be cached for a very long time.", tail: 1.4 },
    s16: { lead: 0.6, text: "If you want to see this for yourself, open your browser's developer tools on any big website, and look at the headers on an image or a script. You'll often see a cache time of a whole year. Divide that number of seconds by the seconds in a day, and you'll see it. Then look at a page that shows something personal. It will usually say private, or no store. That's the site telling every shared cache: don't keep this.", tail: 1.4 },
    s17: { lead: 0.6, text: "For your design document, make two lists. What we serve that is the same for everyone. And what depends on who is asking. Only the first list belongs at the edge. Then decide whether a CDN is worth it for us at all, based on where our people are. If everyone sits in one region, it may not be.", tail: 1.4 },
    s18: { lead: 0.6, text: "Next, we move from the edge to the front door of our own system, and meet the load balancer.", tail: 1.4 }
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
