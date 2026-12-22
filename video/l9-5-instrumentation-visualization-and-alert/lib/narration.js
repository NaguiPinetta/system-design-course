// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think about a hospital ward. There are three ways of knowing how a patient is doing.", tail: 1.4 },
    s02: { lead: 0.6, text: "The monitor by the bed shows a few numbers all the time. Heart rate. Oxygen. Blood pressure. The chart at the foot of the bed holds written notes. Eleven forty, complained of pain, gave medicine. And when something goes wrong, a doctor can follow one event from start to finish. When the call came, who answered, which test was ordered, how long each step took.", tail: 1.4 },
    s03: { lead: 0.6, text: "And the monitor only sounds an alarm for a few things, when a nurse needs to come now. If it beeped for everything, the nurses would learn to ignore it.", tail: 1.4 },
    s04: { lead: 0.6, text: "Instrumentation means adding code to a system so it reports what it's doing. Without it, none of the signals in this module exist. And it produces three kinds of record, just like the ward.", tail: 1.4 },
    s05: { lead: 0.6, text: "Metrics are the monitor. A number, recorded at regular intervals. Questions per minute. Latency. Queue length. Cost per day. They're small, cheap to keep for months, and easy to chart and alert on. They tell you that something changed. Not why.", tail: 1.4 },
    s06: { lead: 0.6, text: "Logs are the chart. A record of one event, written when it happens. Question received. Search returned twenty chunks, three filtered by permission. Model call failed. Write them with named fields, like time, part, outcome and duration, so they can be searched and counted. They tell you what happened, in detail. But they're big, so you keep them for days or weeks. And never with secrets in them.", tail: 1.4 },
    s07: { lead: 0.6, text: "Traces are the doctor following one event. A trace follows one request through every part it touches, and records how long each step took. It answers, where did the time go in this question?", tail: 1.4 },
    s08: { lead: 0.6, text: "The thread that ties all three together is a correlation ID. A unique label, created when a question arrives, and passed along to every part that works on it. The access check. The embedding call. The search. The model. Every log line carries it.", tail: 1.4 },
    s09: { lead: 0.6, text: "So when someone says, my answer at ten forty-two was wrong and slow, you search for one ID and see the whole story, in order.", tail: 1.4 },
    s10: { lead: 0.6, text: "In our example trace, the access check, embedding, search and fetching text each take tens of milliseconds. The model takes about three seconds out of three point three. Ninety-four percent of the time. Now you know where to look first.", tail: 1.4 },
    s11: { lead: 0.6, text: "You don't have to keep a full trace of every question. A common choice is to keep, say, one in ten, plus every question that was slow or failed. That keeps storage reasonable, and you still have the ones you'll want to look at.", tail: 1.4 },
    s12: { lead: 0.6, text: "Next, dashboards. A good dashboard answers a question for a specific audience. A bad one shows everything that can be charted.", tail: 1.4 },
    s13: { lead: 0.6, text: "Two kinds cover most needs. An overview, for anyone. Are we meeting our targets? The top row shows availability, latency and freshness. Then quality, then cost against budget. If it's all green, nobody needs to look further. And a working dashboard for each part, for the people who fix it, with the causes behind the numbers.", tail: 1.4 },
    s14: { lead: 0.6, text: "And then alerts. The hardest lesson in monitoring is this. Too many alerts is as bad as too few. When alerts fire often and nothing needs doing, people stop reading them. And the one that matters gets missed.", tail: 1.4 },
    s15: { lead: 0.6, text: "So, three rules.", tail: 1.4 },
    s16: { lead: 0.6, text: "Alert on symptoms, not causes. A symptom is something people feel. Answers failing, slow, wrong, or stale. A cause is something behind it. A busy processor. A full disk. Causes go on the working dashboard, to help diagnose. Only symptoms alert.", tail: 1.4 },
    s17: { lead: 0.6, text: "Page a person only when action is needed now. If it can wait, it becomes a ticket for working hours.", tail: 1.4 },
    s18: { lead: 0.6, text: "And every alert has an owner, a threshold with a duration, and a note on what to do. P ninety-five above eight seconds, for ten minutes. So one bad minute doesn't wake anyone.", tail: 1.4 },
    s19: { lead: 0.6, text: "In our pipeline, that comes to about eight alerts. Five page someone. Questions failing. Answers slow. The known question failing. The permission canary. And one account suddenly asking ten times its usual, which is either a looping tool or someone copying content out. Stale search, a quality drop and a cost spike become tickets or same-day messages. Processor use, cache hit rate and queue length stay on dashboards.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, write where the correlation ID is created, what each step logs, your overview dashboard, and your alert list, with owners and what to check first.", tail: 1.4 },
    s21: { lead: 0.6, text: "Next, a short capsule. How to get an AI assistant to help write a monitoring plan, and how to check what it gives you.", tail: 1.4 }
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
