// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "How much storage will our index need? How many questions will arrive in the busiest hour? You can answer questions like these in five minutes, with a pen, and get an answer good enough to make decisions. That is a back-of-the-envelope estimate.", tail: 1.4 },
    s02: { lead: 0.6, text: "The goal is not precision. The goal is the order of magnitude. Is it about ten, about a thousand, or about a million? Is storage a few gigabytes, or a few terabytes?", tail: 1.4 },
    s03: { lead: 0.6, text: "That matters because the order of magnitude decides the design. A system that answers one question every few seconds, and a system that answers a thousand questions every second, are not the same system made bigger. They are different designs. An estimate tells you which one you are building, before anyone builds anything.", tail: 1.4 },
    s04: { lead: 0.6, text: "You only need a few conversions.", tail: 1.4 },
    s05: { lead: 0.6, text: "There are about a hundred thousand seconds in a day. Eighty-six thousand four hundred, to be exact, but a hundred thousand is close enough. So a million requests a day is about ten a second, on average.", tail: 1.4 },
    s06: { lead: 0.6, text: "Storage units go up by about a thousand each step. Kilobytes, megabytes, gigabytes, terabytes.", tail: 1.4 },
    s07: { lead: 0.6, text: "A page of plain prose is about five hundred words. Language models read and write in tokens, and a token is roughly three quarters of a word, or about four characters. So a thousand words is about thirteen hundred tokens.", tail: 1.4 },
    s08: { lead: 0.6, text: "And each number in an embedding usually takes four bytes.", tail: 1.4 },
    s09: { lead: 0.6, text: "Now the method. State what you are estimating, and why. List your inputs, and mark which ones are guesses. Multiply along a chain, one small step per line, with units on every number. Round freely. Then check the result against something you know.", tail: 1.4 },
    s10: { lead: 0.6, text: "Let's try it. Every number here is an example, not our real pipeline.", tail: 1.4 },
    s11: { lead: 0.6, text: "Say we have fifty thousand documents, each about four pages. At five hundred words a page, that is two thousand words, or about two thousand six hundred tokens per document.", tail: 1.4 },
    s12: { lead: 0.6, text: "We cut documents into chunks of four hundred tokens, overlapping by fifty. So each chunk adds about three hundred and fifty new tokens. That gives about eight chunks per document. Fifty thousand documents times eight is four hundred thousand chunks.", tail: 1.4 },
    s13: { lead: 0.6, text: "Each chunk gets an embedding of about a thousand numbers. At four bytes each, that is about four kilobytes per chunk. Four hundred thousand times four kilobytes is about one point six gigabytes. The text itself adds a bit more than half a gigabyte. Indexes and metadata might double the total. So, about four or five gigabytes.", tail: 1.4 },
    s14: { lead: 0.6, text: "Sanity check: a few gigabytes fits in the memory of one ordinary server. At this size, storage is not our problem.", tail: 1.4 },
    s15: { lead: 0.6, text: "Now the questions. Say two thousand people each ask three questions a day. That is six thousand questions a day. Divide by a hundred thousand seconds, and you get about six hundredths of a question per second, on average.", tail: 1.4 },
    s16: { lead: 0.6, text: "But traffic is not even. People ask questions on weekday mornings, not at three in the morning. So we apply a busy-hour factor. For internal tools, somewhere between three and ten times the average is a common first guess. Take ten. The busy hour is about six tenths of a question a second. Roughly one question every two seconds.", tail: 1.4 },
    s17: { lead: 0.6, text: "Finally, the model. Each question sends five chunks of four hundred tokens, plus about three hundred tokens of question and instructions. That is twenty-three hundred tokens in. The answer is about three hundred tokens out. So about two thousand six hundred tokens per question. Times six thousand questions, that is about sixteen million tokens a day.", tail: 1.4 },
    s18: { lead: 0.6, text: "So what did we learn? Storage is small. The question rate is low. The numbers to watch are the model's tokens, because model usage is often billed by the token and is usually the biggest running cost, and the model's latency. This design does not need many servers. It needs care around the model step.", tail: 1.4 },
    s19: { lead: 0.6, text: "Notice something else. If we sent ten chunks instead of five, tokens per question would nearly double. Often the cheapest change to a design is how much you send to the model.", tail: 1.4 },
    s20: { lead: 0.6, text: "For our real pipeline, the team needs to supply the inputs: document counts per source, typical lengths, chunk size, embedding size, how many people, and when the busy hours are. Lab three is a calculator for exactly this chain.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, why the average latency can lie to you, and what to measure instead: percentiles.", tail: 1.4 }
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
