// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A ship's hull is divided into watertight compartments. The walls between them are called bulkheads. If the hull is breached, one compartment floods, the doors hold, and the ship stays afloat. Without those walls, one hole lets water into the whole hull. The walls cost space and weight. Shipbuilders pay that price, because the alternative is sinking.", tail: 1.4 },
    s02: { lead: 0.6, text: "Michael Nygard borrowed the name for software. Divide shared resources, so a flood in one part stays in that part.", tail: 1.4 },
    s03: { lead: 0.6, text: "The problem. Many parts share something limited. A pool of connections, which are open lines to a database or a service, each carrying one call at a time. A set of workers. A machine's memory. An outside allowance. When one workload grabs too much, the pool fills up, and everything that needs it waits. Including work that has nothing to do with the problem.", tail: 1.4 },
    s04: { lead: 0.6, text: "There's a nastier version. One downstream part becomes slow. Every call to it hangs until its time-out. And those hanging calls fill the shared pool, so calls to perfectly healthy parts wait too.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution. Give each workload, or each downstream part, its own pool, with its own fixed size. When a pool is full, only its own work waits. The others still have room.", tail: 1.4 },
    s06: { lead: 0.6, text: "What's new compared with module eight? There, we described the noisy neighbor and suggested limits. The bulkhead makes the limit structural. The question path doesn't ask the re-index to be polite. It has capacity the re-index simply can't touch. And unlike a circuit breaker, which reacts after failures, a bulkhead contains the damage from the very first second.", tail: 1.4 },
    s07: { lead: 0.6, text: "When should you use it? When work of different importance shares a resource. People waiting, versus overnight jobs. When one caller depends on several parts, and one going slow mustn't freeze the others. When several teams, tenants or sources share a system.", tail: 1.4 },
    s08: { lead: 0.6, text: "When not? In a small system with one kind of work. Or when the shared part isn't the bottleneck.", tail: 1.4 },
    s09: { lead: 0.6, text: "And the costs. The big one is unused capacity. The question pool sits half empty at night, while the re-index waits in its own line. There are more numbers to choose and revisit. And each pool needs its own “full” signal on the dashboard. A pool that's too small makes its own work slow even on a good day.", tail: 1.4 },
    s10: { lead: 0.6, text: "How do you size the pools? Start from what each workload needs at its normal peak. Not an even split. If questions need about six calls at once at the busy hour, give them eight. Give the bulk work what's left of the allowance, and no more. Then the two can never add up to more than the provider's limit, and the important work never gets squeezed.", tail: 1.4 },
    s11: { lead: 0.6, text: "On a diagram, look for separate pools, queues or groups of workers in front of the same shared part, each with its own size written on it. If several kinds of work reach one box through one arrow with one limit, there's no bulkhead.", tail: 1.4 },
    s12: { lead: 0.6, text: "In our pipeline, two examples stand out.", tail: 1.4 },
    s13: { lead: 0.6, text: "First, the question path versus a bulk re-index. Both use the model provider. Both read the index. Without a wall, a full re-index started on a Monday morning can fill the shared pool, and people's questions queue behind ten thousand chunks. With separate pools, the re-index just takes longer. In lesson ten point one we said to keep fewer embedding workers than the limit allows, so questions keep their share. A bulkhead is how that share is enforced.", tail: 1.4 },
    s14: { lead: 0.6, text: "Second, one worker pool per source. Say twenty ingestion workers serve five sources, and one wiki starts taking thirty seconds a page. With one shared pool, the slow wiki gradually holds all twenty workers, and changes from every source wait. With four workers per source, the wiki holds only its own four. Its backlog grows in its own queue, where the freshness dashboard can show it, and the other sources stay fresh.", tail: 1.4 },
    s15: { lead: 0.6, text: "Notice what the wall does not do. It doesn't make the slow wiki faster, and it doesn't stop calls to it. That's the circuit breaker's job. The two work well together. The bulkhead limits how much a failing part can hold. The breaker stops calling it once it has clearly failed.", tail: 1.4 },
    s16: { lead: 0.6, text: "The same idea works at a bigger scale. Separate machines for answering and for ingesting, so a heavy cleaning job can't slow the question service.", tail: 1.4 },
    s17: { lead: 0.6, text: "For your design document, list every shared resource on the question path, which workloads share it, the pools you'd propose, and what happens to each workload when its pool is full.", tail: 1.4 },
    s18: { lead: 0.6, text: "Next: protecting our service from its callers, and pacing our own calls to someone else's. Throttling and rate limiting.", tail: 1.4 }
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
