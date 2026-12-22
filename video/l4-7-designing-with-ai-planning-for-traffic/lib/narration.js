// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant how to make your knowledge pipeline handle more traffic, and you'll get a familiar list. Add a load balancer. Use a CDN. Autoscale. Split into microservices. Add a cache.", tail: 1.4 },
    s02: { lead: 0.6, text: "Every item on that list is a real technique. But put together without your numbers, the list is a guess dressed up as a plan. It might add machinery you don't need. And it might miss the one limit that actually stops you.", tail: 1.4 },
    s03: { lead: 0.6, text: "So in this capsule, we get a traffic plan that rests on our numbers.", tail: 1.4 },
    s04: { lead: 0.6, text: "Start with what you give it. The busy-hour numbers from your estimation sheet. Questions per second, answer time, answers in progress, and the worst burst you can think of. The parts of the pipeline, and what they share. The limits you know, especially the model provider's. What is stateless, as far as you know. And where people are.", tail: 1.4 },
    s05: { lead: 0.6, text: "Then ask for the traffic checklist's sections back, with every number traced to an input or labelled as an assumption. And one rule: no technique without saying which problem in our numbers it solves.", tail: 1.4 },
    s06: { lead: 0.6, text: "Here's a reply to that kind of prompt. Six questions a second at the busy hour, five seconds per answer. So thirty answers in progress. Good, that's Little's law.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then: one copy handles ten, so three copies. Stop there. That's every copy at a hundred percent at the busiest moment. And if one dies, twenty slots are left for thirty answers. Remember: busy systems get slow long before they're full, and you plan for one copy dying. At seventy percent, with one copy gone, you need six.", tail: 1.4 },
    s08: { lead: 0.6, text: "Next: add a CDN to cache answers. That's the classic mistake. Answers are written for one question and filtered by who is asking. Caching them at a shared edge is useless at best, and a leak at worst. And with everyone in one region, a CDN may not be worth it at all.", tail: 1.4 },
    s09: { lead: 0.6, text: "But then the best line in the reply. The plan needs thirty answers in progress, and the provider allows twenty. That's the real ceiling. No number of copies fixes it. A good plan should lead with that.", tail: 1.4 },
    s10: { lead: 0.6, text: "And notice one more thing. It says it assumes conversation history lives in a shared store. That's labelled as an assumption. Which tells you exactly what to go and check with the team.", tail: 1.4 },
    s11: { lead: 0.6, text: "When a plan comes back, run a quick checklist.", tail: 1.4 },
    s12: { lead: 0.6, text: "Does the peak come from the estimation sheet, at the busy hour? Recompute the answers in progress yourself.", tail: 1.4 },
    s13: { lead: 0.6, text: "Is anything planned above about seventy percent busy?", tail: 1.4 },
    s14: { lead: 0.6, text: "For each part, what happens when one copy dies? Do the survivors stay under the line?", tail: 1.4 },
    s15: { lead: 0.6, text: "What do the health checks test, and how long does a dead copy keep getting traffic?", tail: 1.4 },
    s16: { lead: 0.6, text: "Does the balancing rule fit uneven questions? Does it lean on sticky sessions?", tail: 1.4 },
    s17: { lead: 0.6, text: "Is anything personal cached at the edge? That's a hard no.", tail: 1.4 },
    s18: { lead: 0.6, text: "Does it name the model limits and the index as the parts that don't scale by adding copies?", tail: 1.4 },
    s19: { lead: 0.6, text: "And finally, can you point to a number that needs each technique? If not, cross it out.", tail: 1.4 },
    s20: { lead: 0.6, text: "Here's a trick. Ask the assistant to play the busiest hour forward, minute by minute, with one copy failing at the peak. Plans that look fine on paper often show their gaps when someone has to say what each part is doing at that minute.", tail: 1.4 },
    s21: { lead: 0.6, text: "This module adds one piece to the design kit: the traffic checklist. Questions for every layer, from the busy-hour numbers to the edge, the front door, the balancing rule, health checks, and the limits of the services we share. Paste it into an assistant's instructions, and ask it to answer each question with your numbers.", tail: 1.4 },
    s22: { lead: 0.6, text: "Now go and see it move. In lab seven, you'll run a load balancer yourself, stop a copy, and watch what health checks and sticky sessions really do.", tail: 1.4 }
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
