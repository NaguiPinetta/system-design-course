// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A food truck sells out every lunchtime. The owner has two choices.", tail: 1.4 },
    s02: { lead: 0.6, text: "Buy a bigger truck, with a bigger grill and two more cooks inside. Or buy three more trucks just like the first one, and park them side by side.", tail: 1.4 },
    s03: { lead: 0.6, text: "The bigger truck is simpler. One truck, one menu, one set of keys. The extra trucks can grow almost without limit, and if one breaks down, the others keep selling. But now someone has to spread the orders across trucks. And every truck needs exactly the same recipes.", tail: 1.4 },
    s04: { lead: 0.6, text: "Those are the two ways to scale a system.", tail: 1.4 },
    s05: { lead: 0.6, text: "Vertical scaling, or scaling up, means giving one machine more power. More processors, more memory, faster disks. Nothing in the design changes. But there's a ceiling, the biggest machine you can buy. The price climbs steeply near the top. And it's still one machine. If it fails, everything stops.", tail: 1.4 },
    s06: { lead: 0.6, text: "Horizontal scaling, or scaling out, means adding more machines, each running a copy of the same service, with a load balancer in front. There's no fixed ceiling. One machine failing is survivable. You can add copies when it's busy and remove them when it's quiet. The cost is complexity. Something has to spread the work, and the copies have to be interchangeable.", tail: 1.4 },
    s07: { lead: 0.6, text: "Neither one is right. Scaling up is often the cheapest first step. Scaling out is how services survive big or unpredictable traffic.", tail: 1.4 },
    s08: { lead: 0.6, text: "So what makes copies interchangeable? In lesson one point three we said HTTP is stateless. Each request carries everything needed to handle it. A service is stateless in the same way when no copy keeps anything about a person in its own memory between requests.", tail: 1.4 },
    s09: { lead: 0.6, text: "Then any copy can answer any request. The load balancer can use any rule it likes. And a copy that dies takes nothing with it.", tail: 1.4 },
    s10: { lead: 0.6, text: "A service that keeps a person's conversation in memory is stateful. And that forces sticky sessions, with the uneven load and lost sessions we saw in the last lesson.", tail: 1.4 },
    s11: { lead: 0.6, text: "State doesn't disappear, though. It moves. Conversation history goes into a shared database. Sign-in travels with each request, as a token. Uploaded files go into shared storage. The copies become like food trucks with identical recipes. Any of them will do. The shared store now matters a lot, and it has to be built not to fail.", tail: 1.4 },
    s12: { lead: 0.6, text: "Once copies are interchangeable, you can let the platform add them automatically when things get busy, and remove them when it's quiet. That's called autoscaling. Two warnings. New copies take time to start, so autoscaling reacts to a rush, it doesn't prevent one. If you know the rush comes at nine on Monday, start the copies before nine. And autoscaling adds copies of your service. Not capacity to the things your service depends on.", tail: 1.4 },
    s13: { lead: 0.6, text: "That last point is the heart of this lesson. Copies of a stateless service are easy. The hard limits sit behind it.", tail: 1.4 },
    s14: { lead: 0.6, text: "In our pipeline, two things don't copy easily.", tail: 1.4 },
    s15: { lead: 0.6, text: "The first is the index. Every question searches it. Ten copies of the question service send it ten times the searches. A small index often fits on one machine, which you can scale up, and you can add read-only copies to share the searching. Splitting a big index across machines is real work. We'll get to it in module five.", tail: 1.4 },
    s16: { lead: 0.6, text: "The second is the model provider. The language model and the embedding service usually allow a fixed number of requests per minute, and sometimes a fixed number in progress at once. Remember Little's law. If at most twenty answers may be in progress, and each takes five seconds, the answer step delivers at most four answers a second. However many copies you run.", tail: 1.4 },
    s17: { lead: 0.6, text: "So to raise that ceiling, you don't add copies. You ask the provider for more. Or use a second provider or region. Or make each answer cheaper, with shorter prompts, fewer chunks, or caching.", tail: 1.4 },
    s18: { lead: 0.6, text: "And watch the shared allowance. A big ingestion run uses the same embedding limit as questions. Scale out the document workers, and you might starve the people asking.", tail: 1.4 },
    s19: { lead: 0.6, text: "Here's a quick way to check your own numbers. Say six questions a second at the busiest minute, five seconds per answer. That's thirty answers in progress. Keep each copy of the question service under seventy percent, and five copies are plenty. But if the provider allows twenty in progress, a third of the answers still wait. The copies were never the problem.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, make two lists. What scales out by adding copies. And what doesn't, with the limit that stops it, and your plan for when traffic doubles.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: how to divide the application itself into parts, and how those parts find each other.", tail: 1.4 }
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
