// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Someone tells you the average answer takes two seconds. Sounds fine, right?", tail: 1.4 },
    s02: { lead: 0.6, text: "But it could mean two very different things. Maybe every answer takes about two seconds. Or maybe most answers take one second, and one in ten takes eleven seconds. The average is the same. The experience is not. In the second system, someone who asks ten questions a day sits through an eleven-second wait every single day.", tail: 1.4 },
    s03: { lead: 0.6, text: "The average hides the spread. How different one request is from the next. And with latency, the spread is where the pain is. People don't remember the typical fast answer. They remember the slow one.", tail: 1.4 },
    s04: { lead: 0.6, text: "So instead of the average, we use percentiles.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here is how they work. Take all the requests, and line them up from fastest to slowest. A percentile tells you how long the request at a certain position took.", tail: 1.4 },
    s06: { lead: 0.6, text: "The fiftieth percentile, which we call p fifty, is the median. Half the requests were faster, half were slower. It is the typical experience.", tail: 1.4 },
    s07: { lead: 0.6, text: "P ninety-five means ninety-five out of a hundred requests were faster than this. Five out of a hundred were slower.", tail: 1.4 },
    s08: { lead: 0.6, text: "And p ninety-nine means ninety-nine out of a hundred were faster. One in a hundred was slower.", tail: 1.4 },
    s09: { lead: 0.6, text: "So if someone says “p ninety-five is four seconds”, it means one request in twenty takes four seconds or more. That is something a person can feel. Ask twenty questions a week, and you will probably hit one of those.", tail: 1.4 },
    s10: { lead: 0.6, text: "Latency rarely has a neat, symmetrical shape. A request cannot be faster than the work itself, but it can be much slower. A queue at a busy moment. A slow disk. A retry after a network hiccup. A longer answer from the model. So the picture is a tall hump of fast requests, with a long thin tail stretching to the right. The high percentiles measure that tail. The average gets dragged towards it, and ends up describing nobody.", tail: 1.4 },
    s11: { lead: 0.6, text: "Now here is something that surprises most people. The tail gets worse when one request touches many parts.", tail: 1.4 },
    s12: { lead: 0.6, text: "A single question in our pipeline might go through the chat service, a permission check, a vector search, a keyword search, and the language model. Five parts. Say each one is slow for one request in a hundred.", tail: 1.4 },
    s13: { lead: 0.6, text: "How often is the whole question slow?", tail: 1.4 },
    s14: { lead: 0.6, text: "To avoid every slow moment, the request has to be lucky five times in a row. Ninety-nine percent, five times over, comes to about ninety-five percent. So about one question in twenty hits at least one slow part. Not one in a hundred. One in twenty. With twenty parts, it would be about one in five.", tail: 1.4 },
    s15: { lead: 0.6, text: "That is why large systems care so much about the p ninety-nine of each part. A part's rare slowness becomes the whole request's common slowness.", tail: 1.4 },
    s16: { lead: 0.6, text: "So how do we write a good latency requirement? Name a percentile and a time. Often two of them. For example: p fifty under three seconds, and p ninety-five under eight seconds, measured every hour.", tail: 1.4 },
    s17: { lead: 0.6, text: "The p fifty promises a good typical experience. The p ninety-five limits how bad the bad moments get. And measuring every hour matters, because one number for a whole month hides the Monday morning that went wrong.", tail: 1.4 },
    s18: { lead: 0.6, text: "Two cautions. First, a percentile needs enough requests to mean anything. A p ninety-nine from fifty requests is really just the slowest one. Second, you cannot average percentiles. The p ninety-five of a day is not the average of the hourly ones. It has to be worked out from all the requests. Your monitoring tools will do this, but it is good to know when you read their charts.", tail: 1.4 },
    s19: { lead: 0.6, text: "In our pipeline, the question path is long, and every part adds its own tail. The model's tail is wide, because answer length varies, and longer answers take longer to write. Limiting answer length is a direct way to improve p ninety-five.", tail: 1.4 },
    s20: { lead: 0.6, text: "And the document path has percentiles too. “Ninety-five percent of documents are searchable within thirty minutes of a change” is a far better requirement than “documents are refreshed regularly”.", tail: 1.4 },
    s21: { lead: 0.6, text: "In Lab four, you can watch all of this happen, with a simulator that shows how a few slow requests move the average but not the median.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next, we bring this module together, and see how to get estimates from an AI assistant that you can actually check.", tail: 1.4 }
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
