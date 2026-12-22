// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "This module was about how the parts of a system talk. Who calls whom, in what style, and what happens when a call fails. Let's use an AI assistant to put all of that on one page for our pipeline. We call it the call map.", tail: 1.4 },
    s02: { lead: 0.6, text: "First, what to give the assistant. A call map is only as good as the facts behind it, and the assistant doesn't have them. It doesn't know our pipeline. So give it the parts you know, and where each one runs: our machines, a cloud region, or an outside company. Give it the calls you know, written simply: this part calls that part to do this. Mark what you don't know as unknown.", tail: 1.4 },
    s03: { lead: 0.6, text: "Then the important one: paste the documentation of the outside services. Their API style, their limits, their error codes. Don't let the assistant fill those in from memory. Products change, and it will sound just as sure when it's wrong.", tail: 1.4 },
    s04: { lead: 0.6, text: "Finally, tell it exactly what you want back. One row per call, with the style, whether the caller waits, which path it's on, the timeout, and what happens on “too many requests” and on server errors. The path matters: on the question path, a person is waiting. On the document path, nobody is. And ask for one more column: assumptions.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's what a typical answer looks like. A neat table. The retrieval step calls the model provider, sends the question and the chunks, waits, thirty-second timeout, retry three times. Looks sensible. Another row: the collector asks the wiki for everything changed since the last run, and if the wiki says “too many requests”, it waits and resumes. Also sensible. And in the last column, it admits the timeouts weren't given, and the wiki's limits are unknown. Good. Those timeouts are proposals until the team agrees on them.", tail: 1.4 },
    s06: { lead: 0.6, text: "But do the sum on that first row. Three retries of a thirty-second call. A person could be waiting two minutes for an answer. Each row is fine on its own. The path as a whole is not. The assistant didn't catch that. You did, because you set a total budget for the question path in Lesson 1.4.", tail: 1.4 },
    s07: { lead: 0.6, text: "The best part of the answer is usually the list of calls that seem to be missing. In this example: the person's identity is mentioned, but nothing checks their permissions. And nothing records which documents have been processed. Two real gaps, found in seconds.", tail: 1.4 },
    s08: { lead: 0.6, text: "So here's the checklist. Every row should trace back to a fact you gave, or to an assumption it named. Any product limit or error code that isn't in the documentation you pasted is suspect. Add up the timeouts and retries along the question path, and compare them with the answer time you promised in your design document. Check that retries match the error family: never retry “not allowed”, and retry the server errors and “too many requests” with growing delays and a limit. Make sure every callee is called by name, a name that someone owns. And walk both paths through the table, start to finish, a document from source to index, and a question from a person to an answer, using only the rows you have.", tail: 1.4 },
    s09: { lead: 0.6, text: "The call map is the piece of the design kit this module adds. One row per call, with its style, its timing and how it fails. It goes into the appendix of your design document, and later modules, seven, eight and twelve, add columns to it.", tail: 1.4 },
    s10: { lead: 0.6, text: "Next: the second lab, where you follow one request through our pipeline. And after that, Module 2: performance. How fast is fast enough, and how to estimate it before anything is built.", tail: 1.4 }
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
