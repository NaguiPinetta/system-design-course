// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think about three ways news can travel around an office.", tail: 1.4 },
    s02: { lead: 0.6, text: "The first is a rumour. Someone mentions it at lunch. Some people hear it, some don't, and nobody checks. That's fine for “there's cake in the kitchen”. If you miss it, nothing breaks.", tail: 1.4 },
    s03: { lead: 0.6, text: "The second is a newsletter. It goes out to everyone and arrives over the next hour. For a while, some people know and some don't. But in the end, everyone knows.", tail: 1.4 },
    s04: { lead: 0.6, text: "The third is a meeting. Nobody leaves until everyone has heard and confirmed. It's slow. It's impossible if someone can't attend. But when it ends, everyone knows exactly the same thing.", tail: 1.4 },
    s05: { lead: 0.6, text: "Those are the three main consistency patterns. Promises a system makes about what you see after data changes.", tail: 1.4 },
    s06: { lead: 0.6, text: "The rumour is weak consistency. After a change, a read may or may not see it. The system makes no promise, and doesn't try very hard to catch up. That sounds useless, but it fits data where only right now matters. A live view counter. The position of someone's cursor in a shared document. A video call, where a dropped moment is simply skipped. Old values are worthless anyway.", tail: 1.4 },
    s07: { lead: 0.6, text: "The newsletter is eventual consistency. After a change, reads may return old data for a while. But if no new changes arrive, all the copies will eventually agree. The system copies changes in the background, usually quickly. This is how A P systems behave, the ones from the last lesson. They stay available during trouble, and catch up afterwards. Most search indexes and caches work this way.", tail: 1.4 },
    s08: { lead: 0.6, text: "Two cautions about the word “eventually”.", tail: 1.4 },
    s09: { lead: 0.6, text: "First, it doesn't say how long. A few milliseconds and a few hours are both eventual. So a good requirement adds a number. Something like: within fifteen minutes, for ninety-five changes out of a hundred.", tail: 1.4 },
    s10: { lead: 0.6, text: "Second, during the lag, strange things can happen. Two people asking at the same moment can see different answers. And one person refreshing the page can see a change appear, disappear, and appear again, if their requests land on different copies.", tail: 1.4 },
    s11: { lead: 0.6, text: "The meeting is strong consistency. Once a change is confirmed, every read sees it. All copies behave as if there were only one. To do that, the system only confirms a change after enough copies have it, or it sends every read to the one copy that is guaranteed to be current.", tail: 1.4 },
    s12: { lead: 0.6, text: "The cost is real. Changes take longer, because they wait for confirmations. And during a network partition, some requests have to be refused. That is the C P behaviour from the last lesson.", tail: 1.4 },
    s13: { lead: 0.6, text: "Now, there's a useful middle ground. Often, what people actually need is narrower than strong consistency. They need this: after I change something, I see my change. Other people can see it a bit later. That's fine.", tail: 1.4 },
    s14: { lead: 0.6, text: "This is called read your own writes. It avoids the most confusing moment of eventual consistency. “I just saved it, and it's gone!” And it costs much less than making everything strong. One way to do it is to send a person's reads to the same copy their change went to, for a short while after they make it.", tail: 1.4 },
    s15: { lead: 0.6, text: "So which patterns fit our pipeline?", tail: 1.4 },
    s16: { lead: 0.6, text: "First, notice that our pipeline is eventually consistent by nature. A change in a source has to be fetched, cleaned, chunked, embedded and indexed. Every step takes time. So the question isn't whether there's a lag. It's how long the lag is, and where we need something stronger.", tail: 1.4 },
    s17: { lead: 0.6, text: "For content search, eventual is right, with a number attached. For example, a changed document is searchable within thirty minutes, for ninety-five changes out of a hundred. Those are example values. Agree yours with the team.", tail: 1.4 },
    s18: { lead: 0.6, text: "For someone who just uploaded a document, read your own writes. They'll search for it straight away, and expect to find it. At the very least, show it as “processing”, with an expected time.", tail: 1.4 },
    s19: { lead: 0.6, text: "For permissions, strong, or very close to it. The check “may this person read this document?” should use current data at the moment of answering. A common design keeps content in an eventually consistent index, but checks permissions against an up-to-date source before showing any result.", tail: 1.4 },
    s20: { lead: 0.6, text: "And for a live counter on a dashboard, weak is perfectly fine.", tail: 1.4 },
    s21: { lead: 0.6, text: "One more case is worth noticing. When an ingestion job is claimed by a worker, two workers must never both believe they claimed it. Otherwise the same document gets processed twice. That needs strong consistency, and we'll come back to it when we study queues.", tail: 1.4 },
    s22: { lead: 0.6, text: "Here's a question for your team. What is our real lag today, from a change in a source to that change being searchable? Has anyone measured it? If not, that's worth doing before anyone promises a number.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next, we look at what happens when a server fails, and how a system switches to a copy: failover.", tail: 1.4 }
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
