// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Reliability patterns are easy to recommend, and easy to stack. Ask an assistant how to make your pipeline more reliable, and you'll often get the whole module, everywhere. Retries on every call. A breaker in front of every service. Copies in three regions. Each one sounds sensible. Together, they can make things worse.", tail: 1.4 },
    s02: { lead: 0.6, text: "So be specific about what you give it. The design document and its requirements. The call map, because that's where retry layers and missing timeouts hide. The monitoring plan. Anything that has actually gone wrong. And the reliability checklist as the format. One row per call, and a walk-through. If this fails, the person sees that, and we recover like this.", tail: 1.4 },
    s03: { lead: 0.6, text: "And one rule. No pattern without the failure it handles.", tail: 1.4 },
    s04: { lead: 0.6, text: "Here's a reply to that kind of prompt.", tail: 1.4 },
    s05: { lead: 0.6, text: "The access check row is good. A short timeout. No retry when the answer is denied. And if the check is down, refuse to answer and say so. That's failing closed. The vector index row is good too. If it fails, answer from keyword search only, and tell the person results may be less complete.", tail: 1.4 },
    s06: { lead: 0.6, text: "Now the flaws.", tail: 1.4 },
    s07: { lead: 0.6, text: "First. Add retries to the model provider call, and keep the client's retries and the chat app's retries, for extra resilience. Do the sum. Three tries, times four, times four. Up to forty-eight calls for one question, while the provider is already struggling. That's a retry storm. Extra resilience is the warning phrase. Retry in one layer only.", tail: 1.4 },
    s08: { lead: 0.6, text: "Second. Add a circuit breaker around the provider. Fine. But when it opens, what does the person see? The reply doesn't say. So the answer is an error, just faster. A breaker needs a plan for the open state. Relevant documents with a note. A second model. Or the answer sent later.", tail: 1.4 },
    s09: { lead: 0.6, text: "Third. Deploy as stamps in three regions. For nine hundred people, in one office region, run by a team of four. That roughly triples the cost, for users who are all in one place. A standby index and the keyword fallback would do far more, for far less.", tail: 1.4 },
    s10: { lead: 0.6, text: "So when a review comes back, check it. Count the retry layers on every call. Does every breaker have a plan for when it's open? Is every retry safe to repeat? Do the timeouts fit inside the time a person will wait? Does every failure end with what the person sees? Does access fail closed? Do multi-step changes, like removing a source, have a saga? And does the size of the protection match the size of the risk?", tail: 1.4 },
    s11: { lead: 0.6, text: "Here's a trick. Ask the assistant to play the failure, not the fix. Walk through the ten minutes after the model provider starts timing out. Every call, every retry, what each person sees. Stacked retries and empty breakers fall apart in that story.", tail: 1.4 },
    s12: { lead: 0.6, text: "This module adds the reliability checklist to your kit, and part three of the pattern catalog.", tail: 1.4 },
    s13: { lead: 0.6, text: "Next, Lab sixteen, pattern match. Short stories from a pipeline, and you pick the pattern that fits, including when the answer is none. After that, module thirteen, the capstone, where you put the whole design together.", tail: 1.4 }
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
