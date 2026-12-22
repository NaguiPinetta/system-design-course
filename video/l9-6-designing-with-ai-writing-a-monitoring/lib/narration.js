// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Ask an AI assistant what you should monitor in your knowledge pipeline, and you'll get a long, confident list. Forty metrics. Twenty alerts. A neat threshold on every one.", tail: 1.4 },
    s02: { lead: 0.6, text: "It reads like expertise. But look closer. Most of it is about processors and memory. None of it is about whether the answers are any good. And every number in it was made up.", tail: 1.4 },
    s03: { lead: 0.6, text: "So start with what you give it. The design, as a list of parts and arrows. What people expect: how fast, how fresh, how reliable. The numbers you have, like busy-hour questions, tokens per question, and the monthly budget, with the guesses marked.", tail: 1.4 },
    s04: { lead: 0.6, text: "Attach the monitoring plan template, so every signal comes back with what it is, why, where it's measured, a target, a dashboard, whether it alerts, and who acts.", tail: 1.4 },
    s05: { lead: 0.6, text: "And give it rules. Cover all seven sections, from health to cost. Alert only on things people feel. Page only when someone must act now. Mark every threshold as a proposal, and say what it's based on.", tail: 1.4 },
    s06: { lead: 0.6, text: "Here's a reply to a prompt that skipped most of that.", tail: 1.4 },
    s07: { lead: 0.6, text: "Alert one. Processor above seventy-five percent, page on-call. Alert two, memory. Alert three, disk. Alert four, queue length above a thousand, page on-call. Alert five, the slowest one percent of answers above two seconds, page on-call. And thirty-one more, every one of them paging someone.", tail: 1.4 },
    s08: { lead: 0.6, text: "Let's take it apart.", tail: 1.4 },
    s09: { lead: 0.6, text: "First, the thresholds are invented. Two seconds contradicts the requirement it was given, which was eight seconds for most answers. The model alone takes seconds, so this alert would fire all day. And a queue above a thousand would wake someone every time the weekly import runs. That's the queue doing its job. Every threshold should come from a requirement or a measured baseline, and be labelled a proposal.", tail: 1.4 },
    s10: { lead: 0.6, text: "Second, dozens of pages, mostly about causes. Nobody using the pipeline feels a busy processor. Thirty-six alerts that each wake someone would teach the on-call person to ignore them all.", tail: 1.4 },
    s11: { lead: 0.6, text: "Third, and this is the big one, there's nothing about quality, freshness, or cost. The plan would stay green while the pipeline answers “I couldn't find anything” to every question. While search goes a week stale. While a looping tool spends the month's budget overnight. Those are exactly the signals that matter for a knowledge pipeline, and exactly the ones generic advice leaves out.", tail: 1.4 },
    s12: { lead: 0.6, text: "And fourth, a security idea that creates a risk. Log every request, with its headers. That puts access tokens into the logs.", tail: 1.4 },
    s13: { lead: 0.6, text: "So when a plan comes back, check it.", tail: 1.4 },
    s14: { lead: 0.6, text: "Are all seven sections there? Is quality measured, with a test set, the no-answer rate, citations, and thumbs? Is freshness measured end to end? Is cost tracked per question, per day, and per team, with a same-day spike alert?", tail: 1.4 },
    s15: { lead: 0.6, text: "Does every threshold say where it came from? Strike out the ones that can't.", tail: 1.4 },
    s16: { lead: 0.6, text: "Count the pages. More than about eight is a warning sign. Any page on a cause is a mistake. And every alert needs an owner and a first step.", tail: 1.4 },
    s17: { lead: 0.6, text: "Here's a trick. Ask the assistant to replay three bad days against its own plan. The model provider gets slow at the busy hour. Ingestion silently stops on a Friday evening. A tool starts calling the pipeline in a loop at one in the morning. For each one, which signal shows it first, which alert fires, and who gets woken up?", tail: 1.4 },
    s18: { lead: 0.6, text: "This module adds one piece to the design kit, the monitoring plan. One row per signal, in seven sections, from health to cost.", tail: 1.4 },
    s19: { lead: 0.6, text: "Now try it yourself. In lab fourteen, you'll build a dashboard and a set of alerts for the pipeline, then play those same three incidents against it, and see what you caught, what you missed, and how much noise you made.", tail: 1.4 }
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
