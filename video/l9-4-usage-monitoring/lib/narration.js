// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A new café opens near an office. The owner doesn't only check that the coffee machine works and the queue moves. Every evening she looks at three things.", tail: 1.4 },
    s02: { lead: 0.6, text: "How many people came, and did they come back? Which items sold out, and which did nobody touch? And what did the day cost, in beans and milk and wages, against what came in?", tail: 1.4 },
    s03: { lead: 0.6, text: "The first two tell her whether the café is useful. The third tells her whether she can afford to keep it open.", tail: 1.4 },
    s04: { lead: 0.6, text: "Usage monitoring asks the same questions of a running system. Who uses it? For what? Does it help them? And what does it cost?", tail: 1.4 },
    s05: { lead: 0.6, text: "The last three lessons asked, is it working, fast, and safe. This one asks, is it worth it?", tail: 1.4 },
    s06: { lead: 0.6, text: "Start with who asks what. Questions per day, per team, per tool account, and roughly per topic. Topics can come from the source of the documents used, so nobody has to read individual questions. Keep it at the level of teams and topics. The aim is to understand use, not to watch people.", tail: 1.4 },
    s07: { lead: 0.6, text: "Then adoption. How many different people asked a question this week, out of how many could. And the return rate. How many of last week's people came back this week. A tool people try once and abandon has a high first number, and a low second one.", tail: 1.4 },
    s08: { lead: 0.6, text: "But usage can mislead. People might ask three times because the first two answers were bad. So we need signals closer to usefulness.", tail: 1.4 },
    s09: { lead: 0.6, text: "Thumbs up or down. Only a few people vote, so watch the trend and read the comments.", tail: 1.4 },
    s10: { lead: 0.6, text: "The no-answer rate. How often the pipeline said it couldn't find anything. If it rises, content might be missing, search might have got worse, or a source might have stopped being collected. And the questions behind it, grouped by topic, are a gift to content owners. A list of what people need that nobody has written down.", tail: 1.4 },
    s11: { lead: 0.6, text: "Citation presence. The share of answers that cite at least one source. An answer without a source can't be checked. A drop usually means retrieval found nothing useful, and the model answered from general knowledge.", tail: 1.4 },
    s12: { lead: 0.6, text: "Now cost. The biggest one is usually the model. Providers charge by tokens, the little pieces of text a model reads and writes.", tail: 1.4 },
    s13: { lead: 0.6, text: "Here's a worked example, with made-up prices. Each question sends five chunks of four hundred tokens, plus three hundred for the instructions and the question, plus three hundred for the answer. Two thousand six hundred tokens. At an example price of five dollars per million tokens, that's about one point three cents a question.", tail: 1.4 },
    s14: { lead: 0.6, text: "Six thousand questions a day comes to about seventy-eight dollars a day. Around two thousand three hundred a month.", tail: 1.4 },
    s15: { lead: 0.6, text: "Embedding is much cheaper. At an example price of ten cents per million tokens, re-embedding all fifty thousand documents costs about thirteen dollars. About what four hours of questions cost.", tail: 1.4 },
    s16: { lead: 0.6, text: "So the first cost questions are about the question path. How many chunks are sent. How long the instructions are. Whether repeated answers could come from a cache.", tail: 1.4 },
    s17: { lead: 0.6, text: "And watch cost per question every day. Suppose a release sends ten chunks instead of five. Nobody new is using the pipeline, but each question now costs about two point three cents instead of one point three. The daily bill goes from seventy-eight dollars to about a hundred and thirty-eight. Maybe the answers got better, and it's worth it. But someone should decide that on purpose.", tail: 1.4 },
    s18: { lead: 0.6, text: "Then attach cost to who caused it. “The pipeline is expensive” leads nowhere. “One tool account caused forty percent of yesterday's cost” leads to a conversation.", tail: 1.4 },
    s19: { lead: 0.6, text: "And set budget alerts. A message at fifty, eighty and a hundred percent of the monthly budget. And, more important, a message on any day that costs more than twice the usual. Because bills arrive weeks late, and your own daily numbers are the only way to see a spike while it's happening.", tail: 1.4 },
    s20: { lead: 0.6, text: "The classic spike is a tool that calls the pipeline in a loop. Ask, read the answer, ask again, forever. Twenty thousand questions overnight is about two hundred and sixty dollars, for nothing useful. It's a cost signal and a security signal at once, and it's the one most worth an alert.", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, write the adoption and quality signals you'll track, how you'll compute cost per question, per day and per team, the budget and its alert levels, and who gets the list of unanswered topics.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next: how all these numbers are collected, shown, and turned into alerts that people trust.", tail: 1.4 }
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
