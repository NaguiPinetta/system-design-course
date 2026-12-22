// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think of a restaurant kitchen. Every morning, someone glances at each fridge. Is the light on? Is the door shut? Seconds. Once a week, an inspector takes the temperature of the food, tastes the sauces, reads the delivery log. An hour. And finds things the glance never would.", tail: 1.4 },
    s02: { lead: 0.6, text: "And new deliveries don't go straight onto the shelves. They wait on a separate table until someone checks the dates and the seals.", tail: 1.4 },
    s03: { lead: 0.6, text: "The first two are health checks of different depths. The table by the door is quarantine.", tail: 1.4 },
    s04: { lead: 0.6, text: "Let's start with health. The problem is that a part can be running and still useless. The question service says “I'm alive”, while it can't reach the index. You need a regular, outside view of whether each part can do its job. And you want it before people tell you.", tail: 1.4 },
    s05: { lead: 0.6, text: "So each part gets a health endpoint. A special address that answers healthy or unhealthy, with a short reason. A monitor calls it on a schedule. It checks the answer, and it times it. A health check that takes eight seconds is a warning in itself.", tail: 1.4 },
    s06: { lead: 0.6, text: "Now the new idea. Depth.", tail: 1.4 },
    s07: { lead: 0.6, text: "A shallow check asks, is this program running and answering? It's cheap, so it can run every few seconds.", tail: 1.4 },
    s08: { lead: 0.6, text: "A deep check asks, can this part actually do its work? It tries each dependency for real. A tiny test search in the index. A read from the metadata store. It's slower, and it costs the dependencies something, so it runs less often.", tail: 1.4 },
    s09: { lead: 0.6, text: "And here's the important part. Who calls which. The load balancer uses the shallow check. Because if it used the deep one, and the shared index went down, every copy would fail at once. And the load balancer would remove them all. One problem becomes a full outage. The monitoring system calls the deep check, to tell people which dependency is failing.", tail: 1.4 },
    s10: { lead: 0.6, text: "A health endpoint is a door, so protect it. Don't show versions, host names or connection details to anyone who asks. Give the full report only to the monitor. Cache a deep check's result for a few seconds, so a flood of calls can't turn it into load on the index. And never let a check change anything.", tail: 1.4 },
    s11: { lead: 0.6, text: "Now quarantine. The problem: things from outside can hurt the live system the moment they arrive. A corrupt file. A huge file. Malware. Or text written to trick an AI assistant into ignoring its instructions. Or a big change, like a new embedding model, that quietly makes search worse. Once it's in the live index, people see it.", tail: 1.4 },
    s12: { lead: 0.6, text: "The solution is the table by the door. New things go first to a quarantine area, cut off from the live system. Checks run there. File type and size. A malware scan. Text that can be read. Suspicious instructions. Each item is quarantined, approved, or rejected. Only approved items move on. Rejected ones stay, with a reason, for a person to review.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, files from outside sources land in a quarantine bucket first. Clean ones move to main storage, and their job goes on the queue. Rejected ones stay for thirty days, and the source owner sees a weekly list. Internal sources that already pass the same checks skip the hold.", tail: 1.4 },
    s14: { lead: 0.6, text: "And the new embedding model? It builds a second index, off to the side. Nobody's questions reach it. The team runs the test questions against both. The new one has to score at least as well as the old. Only then do searches switch. And the old index stays for a week, in case you need to switch back.", tail: 1.4 },
    s15: { lead: 0.6, text: "What does all this cost? Deep checks that run too often become load themselves. And quarantine slows freshness. The checks need upkeep. False alarms hold back good documents. And a quarantine nobody reviews becomes a place where documents silently disappear. So name an owner.", tail: 1.4 },
    s16: { lead: 0.6, text: "On a diagram, look for a monitor with dashed arrows to health addresses. And a holding store between fetching and processing, with two exits. Approved, to live. Rejected, to review.", tail: 1.4 },
    s17: { lead: 0.6, text: "For your design document, write the shallow and deep checks for every part. And for every source you don't control, write what quarantine checks, and who reviews.", tail: 1.4 },
    s18: { lead: 0.6, text: "One last thought. Health checks and quarantine both answer the same question, at different moments. Is this safe to trust right now? The health check asks it of a running part, every minute. Quarantine asks it of something new, once, before it's let in. Both work best when the answer is visible to a person, not buried in a log.", tail: 1.4 },
    s19: { lead: 0.6, text: "Next, copying the whole stack, more than once. Deployment stamps and geodes.", tail: 1.4 }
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
