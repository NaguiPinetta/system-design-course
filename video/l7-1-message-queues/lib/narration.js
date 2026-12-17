// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture the order rail in a busy restaurant kitchen. Waiters clip tickets to the rail and walk straight back to their tables. Cooks take the next ticket whenever they have a free hand.", tail: 1.4 },
    s02: { lead: 0.6, text: "A waiter never stands at the stove waiting for a dish. A cook never runs into the dining room asking what to make. The rail sits between them. On a quiet night it's almost empty. When a coach party walks in, it fills up, and the cooks just work through it.", tail: 1.4 },
    s03: { lead: 0.6, text: "That rail is a message queue.", tail: 1.4 },
    s04: { lead: 0.6, text: "In software, one part, the producer, puts a short note into the queue. That note is called a message. Something like: document forty-two changed. Another part, the consumer, takes messages out, one at a time, and does the work. The queue keeps the messages safe in between, usually on disk, so they survive a restart.", tail: 1.4 },
    s05: { lead: 0.6, text: "Back in lesson one point two, we met asynchronous calls. Hand over the work, get a receipt now, get the result later. A message queue is the most common way to build exactly that. The producer's job ends when the queue says “stored”. It doesn't wait. It doesn't even need to know who'll do the work.", tail: 1.4 },
    s06: { lead: 0.6, text: "Here's a detail that matters a lot. Taking a message is not the same as finishing it.", tail: 1.4 },
    s07: { lead: 0.6, text: "When a consumer takes a message, the queue doesn't delete it. It hides it from everyone else for a while. Say five minutes. When the consumer is done, it tells the queue: done. That's called acknowledging. Only then does the queue delete the message.", tail: 1.4 },
    s08: { lead: 0.6, text: "And if the consumer crashes before it says done? The timeout runs out, the message becomes visible again, and another consumer picks it up. Nothing is lost. That's why queues are reliable.", tail: 1.4 },
    s09: { lead: 0.6, text: "But notice the flip side. The same message can now be handled twice. Keep that in your pocket. Lesson seven point five is all about it.", tail: 1.4 },
    s10: { lead: 0.6, text: "Next: several consumers can share one queue. Start three workers on the same queue, and each one simply takes the next free message. A worker stuck on a big document takes nothing new until it's done. A fast worker takes more. The work spreads itself. No load balancer needed. This is called competing consumers. Need more capacity? Start more workers. Want to save money? Stop some.", tail: 1.4 },
    s11: { lead: 0.6, text: "One honest warning about order. With one consumer, messages usually come out in the order they went in. With several, that promise fades. Message two can finish before message one, because message one was a long document, or because its worker crashed and it had to be retried. So always ask: does order actually matter here? For our pipeline, it usually matters per document. An old version must never overwrite a newer one. We'll see how to guarantee that later, without forcing strict order.", tail: 1.4 },
    s12: { lead: 0.6, text: "Why bother with all this? Because a queue separates things.", tail: 1.4 },
    s13: { lead: 0.6, text: "It separates speeds. Producers can briefly create work faster than consumers can do it, and nothing breaks. The queue soaks it up. Microsoft's architecture guidance calls this queue-based load leveling.", tail: 1.4 },
    s14: { lead: 0.6, text: "It separates failures. If the workers are down for ten minutes, changes just wait. When the workers come back, they catch up.", tail: 1.4 },
    s15: { lead: 0.6, text: "And it separates parts. The producer doesn't know how many workers there are, or where they run. Either side can change without the other noticing.", tail: 1.4 },
    s16: { lead: 0.6, text: "There's a cost, of course. It's one more part to run and watch. And work is no longer done “now”, so somebody has to tell people when it's finished.", tail: 1.4 },
    s17: { lead: 0.6, text: "In our pipeline, the document path is the natural home for a queue. Whatever notices changes puts one small message per changed document into the job queue. Embedding workers take them, fetch the document, chunk it, embed it, and write to the index.", tail: 1.4 },
    s18: { lead: 0.6, text: "The question path usually doesn't use one. Somebody's waiting for that answer. A queue would only add delay.", tail: 1.4 },
    s19: { lead: 0.6, text: "And the queue protects shared limits. Ten thousand documents moved to a new folder become a long, steady line of work, instead of ten thousand calls at once that hammer the embedding service and slow down answers for everyone.", tail: 1.4 },
    s20: { lead: 0.6, text: "And a message should be small. Document forty-two, from the wiki, version seven. That's enough. The worker fetches the document itself. Stuff whole documents into messages, and the queue gets slow and expensive.", tail: 1.4 },
    s21: { lead: 0.6, text: "In lab eleven, you'll see this happen. Press the burst button, and watch four workers calmly chew through ten thousand documents. Nothing breaks. Search is just stale for a while.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next, we look at a close cousin of the message queue: the task queue, where each message is a piece of work with its own rules for retries and timing.", tail: 1.4 }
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
