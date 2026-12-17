// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant whether your index should be C P or A P, and you'll get a tidy paragraph that ends with a recommendation. It will read well.", tail: 1.4 },
    s02: { lead: 0.6, text: "But very often it skips the part that matters most. What you give up. And when you should change your mind. A decision without its trade-off is just an opinion with good formatting.", tail: 1.4 },
    s03: { lead: 0.6, text: "So in this capsule, we use the assistant differently. Not as the one who decides. As the clerk, and the critic. You decide. It writes the record from your discussion, and then it points out what's missing.", tail: 1.4 },
    s04: { lead: 0.6, text: "Here's what you give it. The decision, in your words, including what the group leaned towards. The requirements it serves, copied from your design document. The facts you have, each one marked as measured, promised by a vendor, or a guess. The options you discussed, even the ones you dropped quickly. The template from the decision log. And clear instructions: don't invent numbers, don't add options as if we discussed them, and don't leave the trade-off vague.", tail: 1.4 },
    s05: { lead: 0.6, text: "Then ask for one more thing. After the record, list what's missing or weak in it.", tail: 1.4 },
    s06: { lead: 0.6, text: "Let's look at a realistic reply. Our team leans towards keeping the content index answering during a partition, because a few minutes of stale content is acceptable. Permissions are still undecided. Replication lag is unknown.", tail: 1.4 },
    s07: { lead: 0.6, text: "The record comes back looking finished. But look closer. There are four flaws.", tail: 1.4 },
    s08: { lead: 0.6, text: "First, it lists three options. The third, adding a third zone, was never discussed. It might be a good idea. But presenting it as part of the discussion rewrites history. Remove it, or label it as a later suggestion.", tail: 1.4 },
    s09: { lead: 0.6, text: "Second, the trade-off says results may be “slightly” out of date during “rare” outages. Slightly and rare are not losses you can check. Say it plainly. Readers on the cut-off side may miss every change made during the outage, for as long as it lasts.", tail: 1.4 },
    s10: { lead: 0.6, text: "Third, it says replication lag is typically under one second. We told it lag was unknown. That number came from nowhere. Replace it with “unknown, to be measured”.", tail: 1.4 },
    s11: { lead: 0.6, text: "Fourth, it says to revisit the decision when requirements change. That's always true, and nobody ever notices it. A real trigger is something like: an outage lasts more than thirty minutes, or measured lag goes over one minute.", tail: 1.4 },
    s12: { lead: 0.6, text: "And then the good part. The critique at the end spotted the real gap. Permission checks. A result built on stale access rules is a different risk from stale content. That deserves its own record. Which is exactly what lesson three point two told us: the C P or A P choice can differ for different kinds of data.", tail: 1.4 },
    s13: { lead: 0.6, text: "When a record comes back, run through a short checklist.", tail: 1.4 },
    s14: { lead: 0.6, text: "Are there at least two options, and were they all really discussed?", tail: 1.4 },
    s15: { lead: 0.6, text: "Does the trade-off name a loss you could actually test?", tail: 1.4 },
    s16: { lead: 0.6, text: "For any replicated store, does it say what happens when the copies can't talk?", tail: 1.4 },
    s17: { lead: 0.6, text: "Is the consistency pattern named, with a time if it's eventual?", tail: 1.4 },
    s18: { lead: 0.6, text: "Are recovery time and recovery point stated, or marked unknown?", tail: 1.4 },
    s19: { lead: 0.6, text: "Is every number marked as measured, promised or guessed? And are availability numbers combined correctly?", tail: 1.4 },
    s20: { lead: 0.6, text: "And is the “revisit when” a trigger someone would notice?", tail: 1.4 },
    s21: { lead: 0.6, text: "One more trick. Once the record is written, ask the assistant to argue for the option you rejected, as strongly as it can. If it finds a cost your record doesn't mention, add it.", tail: 1.4 },
    s22: { lead: 0.6, text: "This module adds the decision log to your design kit. One short record per choice. Context, options, decision, trade-off accepted, consequences, status and date, and when to look again. Every later module will add records to it.", tail: 1.4 },
    s23: { lead: 0.6, text: "Now let's see the choice for ourselves. In Lab five, you'll cut the network between two replicas, choose C P or A P, and watch what each reader sees.", tail: 1.4 }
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
