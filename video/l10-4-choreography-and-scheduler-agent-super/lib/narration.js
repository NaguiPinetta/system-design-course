// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "At a folk dance, nobody gives orders. Each dancer knows the music and their cue. When the fiddle changes, partners swap. When the couple beside you turns, you turn. The dance just emerges.", tail: 1.4 },
    s02: { lead: 0.6, text: "At a wedding dinner, it's different. A coordinator holds a clipboard. Starters, then speeches, then the cake. She checks that each thing happened. She chases the kitchen when the soup is late. And she decides what to do when the band doesn't turn up.", tail: 1.4 },
    s03: { lead: 0.6, text: "Two ways to run a workflow. Today, we name both.", tail: 1.4 },
    s04: { lead: 0.6, text: "A workflow is a job of several steps done by several parts. Fetch, clean, chunk, embed, index. Last lesson we split those steps apart. Now the question is: who decides what happens next? And who notices when something gets stuck?", tail: 1.4 },
    s05: { lead: 0.6, text: "The first answer is choreography. The folk dance.", tail: 1.4 },
    s06: { lead: 0.6, text: "The problem it solves: a central controller that calls every step becomes a bottleneck. If it fails, everything stops. And it has to change whenever any step changes.", tail: 1.4 },
    s07: { lead: 0.6, text: "So in choreography, nobody's in charge. Each part listens for the events it cares about, does its work, and publishes its own event. The fetcher publishes “document fetched”. The cleaner hears it, cleans, and publishes “document cleaned”. And so on down the line.", tail: 1.4 },
    s08: { lead: 0.6, text: "It's quick to build. Adding a step is easy: just add a subscriber. Different teams can add their own reactions without asking anyone. And it's a great fit for side reactions, like writing an audit entry, or telling a team lead when a page's owner leaves.", tail: 1.4 },
    s09: { lead: 0.6, text: "But it has a weakness. Nobody holds the whole picture. Ask “where is this document right now?”, and the answer has to be pieced together from events. If an event goes missing, the run just stops. Silently. And if a step fails halfway, there's no natural place to decide what to undo.", tail: 1.4 },
    s10: { lead: 0.6, text: "On a diagram, choreography looks like boxes connected only through an event bus. Past-tense event names. No box called “orchestrator”.", tail: 1.4 },
    s11: { lead: 0.6, text: "The second answer has a long name. Scheduler agent supervisor. The wedding coordinator, split into three jobs.", tail: 1.4 },
    s12: { lead: 0.6, text: "The scheduler runs the workflow. It knows the steps and their order. And it writes the state of every step into a state store. One row per run: which step, what status, how many attempts, what deadline.", tail: 1.4 },
    s13: { lead: 0.6, text: "The agents do the actual calls. One per remote service. They handle timeouts and short retries, and report back.", tail: 1.4 },
    s14: { lead: 0.6, text: "And the supervisor runs on its own, every few minutes. It reads the state store, looking for runs past their deadline, or failing too often. For each one, it decides. Retry. Undo what's done. Or hand it to a person.", tail: 1.4 },
    s15: { lead: 0.6, text: "The key idea is that recovery is a separate job. The scheduler can crash at any moment. Because every step is written down, the supervisor finds the run and moves it on.", tail: 1.4 },
    s16: { lead: 0.6, text: "Undoing finished steps has a name: compensation. Each step needs a matching undo. And undo is rarely perfect. So good designs try not to need it.", tail: 1.4 },
    s17: { lead: 0.6, text: "The costs? The scheduler and the state store are central, so they must be reliable. Every step must be safe to repeat, because the supervisor might retry something that actually worked. And it's a lot of machinery for a short, simple chain.", tail: 1.4 },
    s18: { lead: 0.6, text: "In our pipeline, picture a person asking why their edit isn't in search yet. With choreography, which step has it? Nobody knows. With a scheduler, it's one lookup. Document forty-two, version seven, step embed, attempt two.", tail: 1.4 },
    s19: { lead: 0.6, text: "A full rebuild of fifty thousand documents? Count the rows that aren't finished. And the supervisor, checking every few minutes, finds the run that's been stuck in embed for half an hour. It retries it. After five failures, it marks it failed and tells a person. That record is the processed record from module seven, grown into a full picture of every run.", tail: 1.4 },
    s20: { lead: 0.6, text: "And the half-done document? Instead of writing an undo for every step, write the new chunks next to the old ones. Switch searches over only when all of them are in. If the run fails halfway, people still see the old version.", tail: 1.4 },
    s21: { lead: 0.6, text: "Most real designs mix the two. Orchestrate the core workflow, the part people ask about. Then publish “document indexed” when a run finishes, and let the side reactions, cache, audit, notifications, follow by choreography. Each can fail on its own.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, write who controls the ingestion workflow, where a run's state lives, and who notices a run that's stuck.", tail: 1.4 },
    s23: { lead: 0.6, text: "Next, in lesson ten point five: what to do when a message is too big to carry, and when a request is too slow to wait for. Claim check, and asynchronous request-reply.", tail: 1.4 }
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
