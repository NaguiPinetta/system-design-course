// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant what performance problems your knowledge pipeline might have, and you'll get a tidy list. Every antipattern it knows, each with “you may want to consider”.", tail: 1.4 },
    s02: { lead: 0.6, text: "Nothing in it is wrong. But nothing in it is about your design either. A review is only useful if each finding says where, and why you think so.", tail: 1.4 },
    s03: { lead: 0.6, text: "So start with what you give it. The design document, or at least the diagram, the call map, and the busy-hour numbers. Then the settings where antipatterns hide. Retry rules and timeouts for each outside call. How many chunks retrieval fetches, and how many it uses. Which stores hold what. Which allowances are shared. Whether calls block. Whether clients are created once.", tail: 1.4 },
    s04: { lead: 0.6, text: "Attach the antipattern checklist as the list of questions. Ask for one row per antipattern, each marked fine, at risk, or not enough information. For every risk, the part of the design that shows it. For every fine, one line on why. And one rule. Don't report anything you can't point to.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's a reply to that kind of prompt, on a design excerpt.", tail: 1.4 },
    s06: { lead: 0.6, text: "Chatty I O, at risk. It quotes the line: the question service fetches each chunk's text from the metadata store. Twenty calls per question. Batch them. That's a good finding. It points somewhere, with a number.", tail: 1.4 },
    s07: { lead: 0.6, text: "Noisy neighbor, at risk. The weekly import and questions share one embedding allowance. Reserve a share for questions. Also good.", tail: 1.4 },
    s08: { lead: 0.6, text: "Then: busy database, at risk. Databases often become bottlenecks in pipelines like this. Stop. Nothing in the design says the metadata store computes anything. That's a sentence about databases in general. The honest answer is “not enough information”. What does the store compute?", tail: 1.4 },
    s09: { lead: 0.6, text: "Then the dangerous one. Retry storm, fine. The design retries failed calls, which improves reliability.", tail: 1.4 },
    s10: { lead: 0.6, text: "Look at the design again. The chat app retries three times, at once. The question service retries three times, at once, on any error. That's up to nine calls per question to the model provider, all during a slowdown. It's the worst problem in the design, and the reply marked it fine. It saw the word “retries” and thought, good.", tail: 1.4 },
    s11: { lead: 0.6, text: "Last: no caching, at risk. Cache generated answers. Right idea, unsafe detail. An answer depends on what the person may see. Cache it only by the question, and one person might get an answer built from documents they can't open. A good finding names the key.", tail: 1.4 },
    s12: { lead: 0.6, text: "So when a review comes back, check it.", tail: 1.4 },
    s13: { lead: 0.6, text: "Are all ten rows there? A missing row isn't a fine. It's an unanswered question.", tail: 1.4 },
    s14: { lead: 0.6, text: "Does every risk point at a box or an arrow, with a quoted setting? Cross out the ones that don't.", tail: 1.4 },
    s15: { lead: 0.6, text: "Does every fine say why? Read the fine rows hardest. That's where misses hide.", tail: 1.4 },
    s16: { lead: 0.6, text: "Check the model call yourself. Who retries, how many times, with what waits, on which errors? Does the caller block? Is the client created once? It's the slowest, most limited part, and the one most often waved through.", tail: 1.4 },
    s17: { lead: 0.6, text: "Check the shared things yourself. Every store and allowance both paths use, and what protects questions.", tail: 1.4 },
    s18: { lead: 0.6, text: "And turn every “not enough information” into a question for the team.", tail: 1.4 },
    s19: { lead: 0.6, text: "Here's a trick. Ask the assistant to replay a bad minute. The model provider fails half its calls for two minutes at the busy hour. Walk through what each part does, second by second. Retry storms and blocking workers tend to show up when someone has to count the calls.", tail: 1.4 },
    s20: { lead: 0.6, text: "This module adds one piece to the design kit, the antipattern checklist. One row per antipattern, with the question to ask, the warning signs, the usual fix, and the lesson. Paste it into an assistant's instructions, and ask for evidence on every row.", tail: 1.4 },
    s21: { lead: 0.6, text: "Now try it yourself. In lab thirteen, you'll look at five broken designs, tap the spot where each one goes wrong, and name the antipattern.", tail: 1.4 }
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
