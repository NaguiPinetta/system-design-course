// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A local radio station reads the weather warning once. Farmers hear it. Ferry captains hear it. School heads hear it. Each tuned in for their own reasons, and each does something different.", tail: 1.4 },
    s02: { lead: 0.6, text: "The station doesn't phone them one by one. It doesn't know who's listening. And someone new can tune in tomorrow without the station changing a thing.", tail: 1.4 },
    s03: { lead: 0.6, text: "That's the first pattern today. Publisher, subscriber. People often say pub-sub.", tail: 1.4 },
    s04: { lead: 0.6, text: "The problem: one thing happens, and several parts need to react. If the part where it happens calls each of them directly, it has to know them all. It has to wait for them all. And it has to change every time someone new wants to know. One slow receiver holds up everyone.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution: the sender, called the publisher, sends one message to a named channel, called a topic. Each part that cares, called a subscriber, has a subscription. Think of it as its own private queue. The messaging system puts a copy of every message into every subscription. The publisher only knows the topic.", tail: 1.4 },
    s06: { lead: 0.6, text: "Notice the difference from last lesson. A queue gives each message to one worker. A topic gives a copy to every subscriber. And inside one subscription, several workers can still compete.", tail: 1.4 },
    s07: { lead: 0.6, text: "Two things make pub-sub work well.", tail: 1.4 },
    s08: { lead: 0.6, text: "First, the message is usually an event, not a command. An event says what happened, in the past tense. Document forty-two changed. A command says what to do. Re-index document forty-two. Events let each subscriber decide its own reaction.", tail: 1.4 },
    s09: { lead: 0.6, text: "Second, each subscriber goes at its own pace. If the audit writer is slow, it builds up its own backlog. The indexer doesn't notice. And if the audit writer breaks for an hour, its messages wait in its own subscription until it comes back. Nothing is lost, and nobody else is held up.", tail: 1.4 },
    s10: { lead: 0.6, text: "The costs? It gets harder to see who reacts to what. If I change this event, what breaks? The event's format becomes a promise to readers you may not know. And subscribers don't wait for each other.", tail: 1.4 },
    s11: { lead: 0.6, text: "That last one bites. Say we subscribe the answer cache to “document changed”, so it clears old answers. But the cache might clear before the indexer has written the new version. The next question refills the cache from the old index. And now the stale answer is cached again. The fix is to let the indexer publish its own event, “document indexed”, and have the cache listen to that.", tail: 1.4 },
    s12: { lead: 0.6, text: "On a diagram, look for one box sending to a topic, with arrows fanning out to several different boxes. Past-tense event names are a strong clue.", tail: 1.4 },
    s13: { lead: 0.6, text: "The second pattern is the priority queue.", tail: 1.4 },
    s14: { lead: 0.6, text: "The problem: some work matters more, but a normal queue serves things in arrival order. An urgent message waits behind thousands of routine ones.", tail: 1.4 },
    s15: { lead: 0.6, text: "The solution comes in two forms. One queue where each message carries a priority, and higher ones go first. Or separate queues, an urgent one and a bulk one, with workers that check urgent first, or some workers kept for urgent only. In module seven we called those fast and bulk lanes.", tail: 1.4 },
    s16: { lead: 0.6, text: "The pattern warns about three traps. Starvation: if urgent work never stops, bulk work never runs. So keep a few workers for bulk, or guarantee it a share, or raise the priority of anything that's waited too long. Priority inflation: if anyone can mark things urgent, soon everything is. Priority should come from rules. And no overtaking: a worker halfway through a long job finishes it first. Small jobs keep the urgent wait short.", tail: 1.4 },
    s17: { lead: 0.6, text: "And when doesn't it help? When everything is equally urgent, it just adds rules. And when the system is simply too slow, priority only decides who waits. Fix the capacity first. One more catch: if an old bulk message and a new urgent one are about the same document, the old one might be handled last and undo the new one. Version checks, from module seven, guard against that.", tail: 1.4 },
    s18: { lead: 0.6, text: "In our pipeline, the change detector publishes “document changed”. The indexer subscribes. So does an audit log, and a freshness tracker. Next year, maybe an owner notifier. The detector never changes.", tail: 1.4 },
    s19: { lead: 0.6, text: "And on the document path, three levels. Most urgent: access changes and deletions. If someone loses access to a folder, its content must leave the answers fast. That's security. Next: a person who just fixed a page and pressed refresh. Last: the nightly scan and full rebuilds.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, list your events and their subscribers, then your priority levels, their targets, and the rule that stops bulk work from starving.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: building ingestion as a line of separate steps, and keeping edits to the same document in order.", tail: 1.4 }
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
