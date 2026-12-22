// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a small town that gives every club its own building. One hall for the choir. One for the chess club. One for the book group. Each building sits empty most of the week. And each one needs heating, a caretaker, and someone with the key.", tail: 1.4 },
    s02: { lead: 0.6, text: "Or the town builds one community centre, with a booking sheet. Choir on Monday. Chess on Wednesday. Books on Friday. Far less heating. One caretaker.", tail: 1.4 },
    s03: { lead: 0.6, text: "The catch comes when the choir has a concert, and wants the hall every evening.", tail: 1.4 },
    s04: { lead: 0.6, text: "That's this lesson. Compute resource consolidation.", tail: 1.4 },
    s05: { lead: 0.6, text: "First, a word. A compute unit is whatever runs your code. A virtual machine. A container host. A cluster. Each one costs money even when it's idle. And each one has to be patched, watched, and kept running.", tail: 1.4 },
    s06: { lead: 0.6, text: "Here's the problem. A pipeline grows small jobs one at a time. Each one gets its own compute unit, because that was the easiest way to deploy it. Soon there are a dozen. Most are busy a few minutes a day, and idle the rest. You pay for all that idle time. And every unit needs its own updates, its own monitoring, its own alerts.", tail: 1.4 },
    s07: { lead: 0.6, text: "The solution is the community centre. Group jobs that fit together onto one shared unit, so its capacity gets used through the day. The jobs stay separate pieces of code. Each keeps its own schedule, its own logs, its own alerts. They just share a host.", tail: 1.4 },
    s08: { lead: 0.6, text: "So what makes jobs good neighbours? They're busy at different times. They need similar resources. They change at a similar pace. They have similar security needs. And nobody is sitting there waiting on them.", tail: 1.4 },
    s09: { lead: 0.6, text: "When not to consolidate? When a job's load is large or unpredictable. When it has to scale on its own. When people feel every delay. When security needs are very different.", tail: 1.4 },
    s10: { lead: 0.6, text: "And it always costs something. Contention: jobs fight over the same processor, memory, disk and network. One heavy job becomes the noisy neighbour from lesson eight point four. Shared fate: if the host goes down, or one job fills the disk, everything on it stops together. Coupled scaling: you can only add capacity for the whole group. And coupled releases: restarting for one job's update interrupts the rest.", tail: 1.4 },
    s11: { lead: 0.6, text: "On a diagram, you'll see one compute box with several small job boxes inside it, each with a schedule next to it. Real diagrams often show both. A shared host for the small jobs. Dedicated ones for the heavy and the sensitive.", tail: 1.4 },
    s12: { lead: 0.6, text: "So the pattern is really a trade. Efficiency against isolation.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, say we've grown these jobs, each on its own small machine. A change detector for small sources, every fifteen minutes. A dashboard refresh, every five minutes. A clean-up of old files, every night. A broken-link checker, once a week. A freshness report, every morning.", tail: 1.4 },
    s14: { lead: 0.6, text: "Each one is light. Each runs for seconds or minutes. The same team owns them. Nobody waits on any of them. Together they'd keep one small machine busy a few minutes an hour. That's a textbook case. Put them on one shared housekeeping unit. Five machines become one. Five sets of patches and alerts become one.", tail: 1.4 },
    s15: { lead: 0.6, text: "Now the embedding workers, and the question service. Textbook cases against. The workers have heavy, bursty load, and they need to scale on their own, adding workers when the queue grows. The question service has people waiting on every request. Put either one on the shared unit, and the first big import slows the dashboard. Or worse, a runaway clean-up fills the disk, and people stop getting answers.", tail: 1.4 },
    s16: { lead: 0.6, text: "Three guard rails make the shared unit safe. A limit on processor and memory for each job, so one can't take everything. Separate logs, metrics and alerts for each job, so a failure shows up by name. And the usual guard against two runs of the same job overlapping.", tail: 1.4 },
    s17: { lead: 0.6, text: "And here's some good news. Unlike most patterns, this one is mostly about where code runs, not how it's written. So you can change your mind. If one housekeeping job grows heavy, move it out to its own unit. If a dedicated job turns out to be tiny, move it in. That only works if each job was built as a separate piece in the first place.", tail: 1.4 },
    s18: { lead: 0.6, text: "Notice that “it's background work” is not the test. Load, timing, scaling and security are.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, list every job, where it runs, how busy it is, and who waits on it. Then say which ones share, which stay apart, and why.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next: three copies of a scheduler, and a nightly re-index that must start exactly once. How do they agree who's in charge?", tail: 1.4 }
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
