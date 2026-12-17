// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "You drop a coat at the dry cleaner's. You don't stand at the counter while they clean it. You get a ticket. And later, you either call and ask “is it ready?”, or they text you when it is, or you look it up on their website.", tail: 1.4 },
    s02: { lead: 0.6, text: "That cleaning is a background job. Work that runs without anyone waiting on it. Something starts it, it finishes later, and there's some way for the result to get back to you.", tail: 1.4 },
    s03: { lead: 0.6, text: "So there are two questions for every background job. What starts it? And how does its result get back?", tail: 1.4 },
    s04: { lead: 0.6, text: "What starts a job. There are two answers: an event, or a schedule.", tail: 1.4 },
    s05: { lead: 0.6, text: "Event-driven jobs start because something happened. A document was saved. A file landed in a folder. Somebody pressed “re-index”. The event becomes a message in a queue, and a worker picks it up. Work starts right after the change, so results are fresh.", tail: 1.4 },
    s06: { lead: 0.6, text: "The catch? You depend on the event arriving. If a source fails to send one, or sends it while your system is down and never sends it again, that change is silently missed.", tail: 1.4 },
    s07: { lead: 0.6, text: "Schedule-driven jobs start at a set time. Every night at two. Every fifteen minutes. A scheduler starts them, often called a cron job. They work even for sources that can't send events. And they catch whatever the events missed.", tail: 1.4 },
    s08: { lead: 0.6, text: "Their catch is freshness. A change made at five past two waits until the next night. And a scheduled run that finds lots of work creates a burst.", tail: 1.4 },
    s09: { lead: 0.6, text: "So many pipelines use both. Events for speed. Plus a nightly scan that compares the source with the index, and queues anything missing. Events make it fast. The scan makes it complete.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now, how does the result get back? Three ways.", tail: 1.4 },
    s11: { lead: 0.6, text: "One: polling. The caller asks, every so often, “is it done yet?” Remember status two oh two, accepted, from lesson one point three? You start the job, you get two oh two and an address to check. Ask that address, and it says queued, or running, forty percent done, or finished, or failed. Simple, works everywhere. But it wastes calls on slow jobs, and the answer comes late if you don't check often.", tail: 1.4 },
    s12: { lead: 0.6, text: "Two: callbacks. When you start the job, you leave an address. “Call me here when you're done.” Between systems, that's called a webhook. No wasted calls, no delay. But now the caller has to be reachable, has to check the call is genuine, and has to cope with it arriving twice, or never. A careful design keeps polling as a backup.", tail: 1.4 },
    s13: { lead: 0.6, text: "Three: status records. The job writes its state into a shared store as it runs. Started. How far it got. Finished or failed, and when. Anyone allowed can read it. A dashboard, a person, another job. In fact, the other two usually read from it. The polling address reads the status record. The callback goes out when the record says finished.", tail: 1.4 },
    s14: { lead: 0.6, text: "Two more things to watch.", tail: 1.4 },
    s15: { lead: 0.6, text: "Long jobs need progress and checkpoints. A job that runs for an hour should say how far it's got, so people know it's alive. And it should save checkpoints, so after a crash it carries on instead of starting over. Splitting it into lots of small tasks gives you both for free.", tail: 1.4 },
    s16: { lead: 0.6, text: "And scheduled runs can overlap. Say the nightly scan usually takes forty minutes. One night it takes twenty-six hours. Now the next run starts while the last one is still going. Two scans queue the same changes twice, and fight over the same limits. The usual guards: skip a run if the last one is still going. And make the work safe to do twice anyway. Ideally both.", tail: 1.4 },
    s17: { lead: 0.6, text: "In our pipeline, embedding a changed document is event-driven, with the nightly scan as a safety net. Re-indexing a whole source on request returns two oh two and a job address to poll. Cleaning up old records runs weekly on a schedule. And nearly every job writes a status record into the metadata store. That's where “when was this document last indexed?” gets answered.", tail: 1.4 },
    s18: { lead: 0.6, text: "And sources differ. A wiki that sends a notification on every save supports event-driven work. A file share with no notifications has to be scanned.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, make a table of background jobs. What starts each one, how its result gets back, and who reads it. And for every scheduled job, write what happens if it's still running when the next run is due.", tail: 1.4 },
    s20: { lead: 0.6, text: "That word, “twice”, keeps coming up. Messages redelivered. Webhooks arriving twice. Scans overlapping. Next lesson, we deal with it head on: idempotent operations.", tail: 1.4 }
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
