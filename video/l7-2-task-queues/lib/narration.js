// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A message queue carries notes. A task queue carries jobs, with rules about how to do them.", tail: 1.4 },
    s02: { lead: 0.6, text: "Go back to the kitchen rail. “Table six ordered soup” is a fact. Whoever reads it decides what to do. But “make one soup, ready by quarter past eight, and if it burns twice, tell the chef”? That's a task. It says what to do, and what to do when things go wrong.", tail: 1.4 },
    s03: { lead: 0.6, text: "A task queue is a queue where each message names a piece of work and its inputs. Around it sits a system of workers that run those tasks, and handle the usual troubles. A task that takes too long. A task that fails. A task that should wait until later.", tail: 1.4 },
    s04: { lead: 0.6, text: "Most teams don't build this themselves. They use a ready-made library or a cloud service, because the troubles are the same everywhere.", tail: 1.4 },
    s05: { lead: 0.6, text: "A task description usually holds three things. What to run, like “embed document”. Its inputs, small and specific, like “document forty-two, version seven”. And its rules: how long it may run, how many times to retry, and how important it is.", tail: 1.4 },
    s06: { lead: 0.6, text: "Workers take tasks and run them. And each worker can run a set number of tasks at once. That's its concurrency.", tail: 1.4 },
    s07: { lead: 0.6, text: "Here's why that matters. Ten workers, each running four tasks at once, means forty tasks in progress. And forty tasks in progress means up to forty calls hitting the embedding service at the same moment. That's the number the outside world feels. Remember Little's law from module two? This is it again.", tail: 1.4 },
    s08: { lead: 0.6, text: "Now the troubles.", tail: 1.4 },
    s09: { lead: 0.6, text: "Timeouts first. Say an embedding task normally takes five seconds. A timeout of two minutes says: if it's not done by then, give up on this try and free the worker. Make it too short, and healthy tasks get killed. Too long, and stuck tasks hide. And it has to match the queue's own timer. If the queue hands the task out again while the first worker is still running it, now two workers are doing the same job.", tail: 1.4 },
    s10: { lead: 0.6, text: "Retries next. Some failures go away on their own. The embedding service said “too many requests”. The network blinked. So the task goes back to try again later. Two rules keep that safe. Wait longer after each failure. And stop after a set number of tries, so a task that can never work, like one pointing at a deleted document, doesn't retry forever.", tail: 1.4 },
    s11: { lead: 0.6, text: "Then priorities. Imagine someone starts a full rebuild of the index. Half a million documents. Five minutes later, a person fixes an important policy page. Should that fix wait behind half a million tasks? Of course not.", tail: 1.4 },
    s12: { lead: 0.6, text: "The usual answer is two lanes. A fast lane for single changes. A bulk lane for big jobs. Workers check the fast lane first, or a few workers serve only the fast lane. Simple to see, and simple to watch.", tail: 1.4 },
    s13: { lead: 0.6, text: "And delayed tasks. “Retry in five minutes.” “Re-check this in an hour.” The task queue holds them and releases them on time.", tail: 1.4 },
    s14: { lead: 0.6, text: "In our pipeline, the document path breaks into a few tasks. Fetch and clean a document. Chunk and embed it. Remove a deleted document. Each with an input, a typical time, a timeout and a retry limit.", tail: 1.4 },
    s15: { lead: 0.6, text: "And watch out for one kind of task: the one that takes hours. Like “rebuild this whole source”. A crash near the end loses everything, and one worker is stuck the whole time. The better design splits it. One short task lists the documents, and drops one small task per document into the bulk lane.", tail: 1.4 },
    s16: { lead: 0.6, text: "Whether fetching and embedding are one task or two is your choice. Two tasks mean a failed embedding doesn't fetch the document all over again. One task means fewer moving parts. Either is fine, as long as it's written down. And every timeout and retry number is a guess until you measure, so mark it as one.", tail: 1.4 },
    s17: { lead: 0.6, text: "Try the numbers. Say the embedding service allows twenty-four documents a second, and one task in progress does about two a second. Then about twelve tasks in progress is the most that helps. Anything above that just collects “too many requests” answers.", tail: 1.4 },
    s18: { lead: 0.6, text: "In lab eleven, start sixteen workers and press the burst button. They could do thirty-two a second. The service lets through twenty-four. Four workers' worth of cost, for nothing.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, list your tasks in a table, and write down how many tasks in progress you allow, and which outside limit that protects.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next: what happens when work keeps arriving faster than workers can finish it? That's back pressure.", tail: 1.4 }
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
