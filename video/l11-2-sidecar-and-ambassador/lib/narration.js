// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Think of a rally car. The driver focuses on the road. Beside her sits a co-driver, who reads the route notes, keeps time, and talks to the organisers. The co-driver rides in the same car, starts and stops with it, and does the same job whoever is driving. The driver never has to learn timekeeping.", tail: 1.4 },
    s02: { lead: 0.6, text: "That's a sidecar.", tail: 1.4 },
    s03: { lead: 0.6, text: "The name comes from the little seat bolted to the side of a motorbike. Attached, going everywhere with it, but a separate thing.", tail: 1.4 },
    s04: { lead: 0.6, text: "The problem it solves: every service needs the same chores. Writing logs with a correlation ID. Reporting metrics. Checking that a caller really is who it says it is. If each service does those chores itself, they get written five times, in two languages, and slowly drift apart. And changing the log format means releasing every service.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution: run the chores as a separate helper process, deployed next to each copy of the service. Same machine. Started and stopped together. The service talks to its sidecar over a local connection that never leaves the machine. The sidecar ships the logs, reports the metrics, checks the callers. The service code only does its own job.", tail: 1.4 },
    s06: { lead: 0.6, text: "But be honest about the cost. Every copy gets its own sidecar. Forty worker copies means forty sidecars, all using memory. Each local hop adds a little delay. And the sidecar can fail. If it dies, the worker might lose its logs, or refuse callers it can't check any more. So the sidecar needs a health check of its own.", tail: 1.4 },
    s07: { lead: 0.6, text: "And if you only have two services, in one language? A shared code library does the same job with fewer moving parts. The sidecar earns its place when there are many services, different languages, or a separate team that owns the chores.", tail: 1.4 },
    s08: { lead: 0.6, text: "On a diagram, look for a small box attached to every copy of a service, inside the same outline, with arrows going to monitoring or security.", tail: 1.4 },
    s09: { lead: 0.6, text: "The second pattern is the ambassador. An ambassador is a sidecar with one specific job: representing the service to a remote service.", tail: 1.4 },
    s10: { lead: 0.6, text: "The problem: calls to an outside service, like a model provider, need care. Attach the secret key. Wait and retry when the provider says too many requests. Give up after a set time. Stay under the provider's limit. Done in every caller, that's repeated, it's inconsistent, and the secret key ends up in every program.", tail: 1.4 },
    s11: { lead: 0.6, text: "So the service makes a plain local call to its ambassador, and the ambassador makes the real one. It holds the key, so the worker never sees it. It retries with waits that grow, and are a little random, so many callers don't retry in step. It sets a timeout. It keeps under a rate limit. And it records every call.", tail: 1.4 },
    s12: { lead: 0.6, text: "Two traps.", tail: 1.4 },
    s13: { lead: 0.6, text: "The first: retries multiply. If the worker retries three times, and the ambassador underneath also retries three times, one failure becomes nine calls. Right when the provider is struggling. That's the retry storm from lesson eight point five. So decide which layer retries. Only one.", tail: 1.4 },
    s14: { lead: 0.6, text: "The second: each ambassador only sees its own traffic. Say the provider allows six hundred calls a minute, and seven copies call it. No single ambassador knows what the others are doing. So you split the limit into shares, for example sixty a minute for each embedding copy and a hundred and fifty for each answer copy. And when you add copies, the shares have to change.", tail: 1.4 },
    s15: { lead: 0.6, text: "One more thing. The answer path should retry once at most. A person is waiting, and a quick “please try again” beats a long silence.", tail: 1.4 },
    s16: { lead: 0.6, text: "On a diagram, an ambassador sits on the outgoing arrow, between a service and an outside system, labelled with retries, keys or limits.", tail: 1.4 },
    s17: { lead: 0.6, text: "In our pipeline: sidecars next to the fetch, clean, chunk, embed and index workers, so every log line looks the same and carries the correlation ID. Say two teams write those workers, in two different languages. When the operations team wants a new field on every log line, they change the sidecar once. Not five workers, not two codebases. The sidecar can also check that calls to each worker's small status page come from monitoring, and from nothing else.", tail: 1.4 },
    s18: { lead: 0.6, text: "And an ambassador next to everything that calls the model provider, holding the key and keeping each copy to its share.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, list every outside service the pipeline calls. Where the key lives, which single layer retries, the timeout, and how the limit is shared.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next: one front door for everything outside, and what it should and shouldn't do.", tail: 1.4 }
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
