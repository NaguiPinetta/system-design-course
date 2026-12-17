// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a river below the mountains. After every storm it floods. In dry weeks it runs low. Now build a dam, and a lake behind it. The storms fill the lake, and the river below flows steadily. The town downstream only has to cope with the steady flow, not the worst storm.", tail: 1.4 },
    s02: { lead: 0.6, text: "The rain didn't change. Only where it waits.", tail: 1.4 },
    s03: { lead: 0.6, text: "This module is about design patterns. A design pattern is a named, tested answer to a problem that keeps coming back. It isn't a product, and it isn't code. It's vocabulary. Saying “put a queue in front of it for load leveling” says in a few words what would otherwise take a whiteboard.", tail: 1.4 },
    s04: { lead: 0.6, text: "In module seven we built the tools. Queues, task queues, back pressure, background jobs, work that's safe to repeat. Now we name the shapes those tools make. For every pattern, we ask the same five things. What's the problem? What's the solution? When should you use it? When shouldn't you? And how do you spot it on a diagram?", tail: 1.4 },
    s05: { lead: 0.6, text: "Today, two patterns. The reservoir, and the people who draw water from it.", tail: 1.4 },
    s06: { lead: 0.6, text: "The first is queue-based load leveling.", tail: 1.4 },
    s07: { lead: 0.6, text: "The problem: work arrives in bursts, but something downstream can only handle a fixed amount. An outside service with a limit per minute. A database that slows down badly when it's crowded. Send the burst straight in, and the receiver refuses calls, or times out. And everyone else who shares it suffers too.", tail: 1.4 },
    s08: { lead: 0.6, text: "The solution: put a queue in between. The sender drops a message and moves on. The workers take messages at a pace the receiver can sustain. The burst waits in the queue, not on the receiver.", tail: 1.4 },
    s09: { lead: 0.6, text: "Here's what the pattern adds to what we saw in module seven. You size the receiver for the average, not the peak. That's cheaper. But it turns a capacity question into a waiting question. Say the embedding service takes six hundred calls a minute, and twelve thousand changes arrive at once. The last one waits about twenty minutes. Is twenty minutes fine? That's the real decision.", tail: 1.4 },
    s10: { lead: 0.6, text: "When not to use it? When someone needs the answer now. A person asking a question is waiting, and a queue only adds delay. And when work arrives faster than you can do it on average, not just in bursts. Then the queue grows forever. That's back pressure, lesson seven point three.", tail: 1.4 },
    s11: { lead: 0.6, text: "On a diagram, look for a queue sitting right in front of one box with a limit written on it. That's load leveling.", tail: 1.4 },
    s12: { lead: 0.6, text: "The second pattern is competing consumers.", tail: 1.4 },
    s13: { lead: 0.6, text: "The problem: one worker can't keep up. Or you want the work to survive when a worker crashes. So you need many workers, without two doing the same job, and without a boss handing out tasks.", tail: 1.4 },
    s14: { lead: 0.6, text: "The solution: several identical workers read the same queue. Each takes the next free message. The queue gives each message to only one of them at a time. Need more speed? Add workers. Want to save money? Remove some.", tail: 1.4 },
    s15: { lead: 0.6, text: "But the pattern asks things of you. Any worker must be able to handle any message, so nothing important can live only on one machine. Every message might arrive twice, so the work must be safe to repeat. Order between messages is gone. And a message that always fails needs a retry limit and a dead-letter queue, or it circles forever.", tail: 1.4 },
    s16: { lead: 0.6, text: "When not to use it? When order matters across the whole queue. When jobs have to be combined at the end. And when the bottleneck is downstream. Ten workers in front of a service that accepts six workers' worth of calls just collect refusals.", tail: 1.4 },
    s17: { lead: 0.6, text: "On a diagram: one queue, several identical boxes reading from it. Often a stack, or a little “times four”.", tail: 1.4 },
    s18: { lead: 0.6, text: "The two go together, and they answer different questions. Load leveling decides where the burst waits. Competing consumers decides how fast the wait drains. And the downstream limit decides how fast it can possibly drain.", tail: 1.4 },
    s19: { lead: 0.6, text: "In our pipeline, the embedding service is the reason for the reservoir. It has a limit, and the question path shares it, because every question is embedded too. The job queue on the document path is load leveling. The embedding workers are competing consumers. If each handles a hundred and twenty chunks a minute and the limit is six hundred, five workers fill the limit. A sixth only costs money. And you'd keep fewer than five, so questions keep their share.", tail: 1.4 },
    s20: { lead: 0.6, text: "The question path uses neither. A person is waiting.", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, list every queue on the document path. The burst it absorbs, the limit it protects, how many workers read it, and the longest wait you'll accept.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next: what to do when one event matters to many parts, and when some work matters more than the rest.", tail: 1.4 }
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
