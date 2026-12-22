// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A popular shop's phone line goes down for a minute. Everyone who gets a busy tone presses redial. And keeps pressing. When the line comes back, a thousand calls arrive in the same second. The switchboard fails again. And the redialling starts over.", tail: 1.4 },
    s02: { lead: 0.6, text: "The fault lasted a minute. The redialling kept the line down for half an hour.", tail: 1.4 },
    s03: { lead: 0.6, text: "And in the back of the same shop, a clerk is asked the same question fifty times a day. What time do you close on Saturday? Each time, she walks to the office, opens the binder, and reads the answer. She never writes it on a card by the phone.", tail: 1.4 },
    s04: { lead: 0.6, text: "Those are the last two antipatterns.", tail: 1.4 },
    s05: { lead: 0.6, text: "First, the retry storm. A retry is trying a failed call again. And retries are good. Many failures are brief, and a second try often works. In lesson one point three we drew the line. A five hundred error, or “too many requests”, often means try again later. A four hundred error means fix the request.", tail: 1.4 },
    s06: { lead: 0.6, text: "A retry storm is when many callers retry too fast, too often, or in too many layers at once. The extra calls overwhelm a service that was only briefly struggling, and stop it from recovering.", tail: 1.4 },
    s07: { lead: 0.6, text: "You'll see the number of calls to a service jump far above the number of real requests. A short fault turns into a long outage. The service recovers, then falls over again, in waves.", tail: 1.4 },
    s08: { lead: 0.6, text: "Why does it happen? Each layer adds its own retries, which seems sensible locally. The chat app retries. The question service retries. The library inside it retries. They retry immediately, with no wait. Or they all wait exactly the same time, so they all come back together.", tail: 1.4 },
    s09: { lead: 0.6, text: "And retries multiply. Three tries in the chat app, times three in the question service, is up to nine calls for one question. All arriving exactly when the provider can least handle them.", tail: 1.4 },
    s10: { lead: 0.6, text: "The fix has a few parts. Retry in one layer only, usually the one closest to the struggling service. Cap the tries at two or three. Wait between them, and make the wait grow each time. One second, then two, then four. That's called exponential backoff. Add a small random extra, called jitter, so callers don't come back in step.", tail: 1.4 },
    s11: { lead: 0.6, text: "Retry only errors that can succeed later. Respect a “retry after” time if the service gives one. Set a time budget, and past it, stop and tell the person. And when failures keep coming, stop calling for a while. That's a circuit breaker, which we'll meet in module twelve.", tail: 1.4 },
    s12: { lead: 0.6, text: "The second antipattern is no caching. A cache keeps the result of expensive work, so the next request for the same thing can reuse it. No caching means recomputing the same result over and over, when it rarely changes and is often asked for.", tail: 1.4 },
    s13: { lead: 0.6, text: "You'll see the same requests, with the same answers, again and again in the logs. Bills that grow with traffic, for work that doesn't change. A step that's slow every single time, not just the first time.", tail: 1.4 },
    s14: { lead: 0.6, text: "It happens because caching adds decisions. How long to keep things. How to remove stale ones. And a risk, of showing something outdated, or something a person may not see. Skipping it is simpler.", tail: 1.4 },
    s15: { lead: 0.6, text: "The fix: find work that's expensive, repeated, and slow to change. Keep the result. Decide what makes the copy stale. And put everything that changes the result into the key, including who is asking. Module six covers how.", tail: 1.4 },
    s16: { lead: 0.6, text: "In our pipeline, the model provider is where retries matter most. It's the slowest, most limited part of the question path. Say both the chat app and the question service retry three times, at once. The provider has a two-minute slowdown. Each question becomes up to nine calls. The limit fills faster. More calls fail. More retries.", tail: 1.4 },
    s17: { lead: 0.6, text: "The fix: only the question service retries, at most three times, with growing random waits. The chat app shows “answers are slow right now”, instead of retrying silently. And if most calls are failing, the question service stops calling for a short while, and says so.", tail: 1.4 },
    s18: { lead: 0.6, text: "And no caching? Picture the nightly run sending every chunk to the embedding service, though most haven't changed. Store a short fingerprint of each chunk's text, called a hash. Then embed only the chunks whose hash changed. If two percent change on a typical day, that's about fifty times less work, money, and allowance.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, write a retry rule for every outside call. Which layer, how many tries, what waits, which errors. And list the repeated expensive work, with what would make a cached copy stale.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next, in the capsule, we'll ask an AI assistant to review a design for all ten antipatterns, and check what comes back.", tail: 1.4 }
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
