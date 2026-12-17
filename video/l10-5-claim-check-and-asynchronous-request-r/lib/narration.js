// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "At a theatre, you don't carry your heavy coat to your seat. You hand it in at the cloakroom and get a small numbered ticket. The ticket fits in your pocket. Later, the ticket gets you the coat.", tail: 1.4 },
    s02: { lead: 0.6, text: "At the dry cleaner's, it's the same idea, but with time instead of size. You leave a suit, you get a receipt, and you come back when it's ready. Nobody stands at the counter for two days.", tail: 1.4 },
    s03: { lead: 0.6, text: "Those two habits are the two patterns in this lesson.", tail: 1.4 },
    s04: { lead: 0.6, text: "The first is called the claim check.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's the problem. A message queue is built for lots of small notes. Not for big files. Many queues refuse messages over a certain size. And even where big messages are allowed, they make the queue slow and expensive. Every consumer has to download the whole thing, even if all it wanted to know was “something changed”.", tail: 1.4 },
    s06: { lead: 0.6, text: "The solution is the cloakroom. Put the big item somewhere built for big items. Usually that's object storage, a store for whole files, read and written by name. Then send a small message that carries only a pointer to it. The file's name. Maybe its size, and a fingerprint of its content called a hash. That pointer is the claim check. The consumer reads the message, and fetches the file itself, when it's ready.", tail: 1.4 },
    s07: { lead: 0.6, text: "When should you use it? When items are large, or vary a lot in size. When a message passes several steps and only some of them need the content.", tail: 1.4 },
    s08: { lead: 0.6, text: "When not? When messages are small. Then a second store and a second read are pure cost. And even when it fits, there are costs. Two places now have to stay in step. You need a rule for deleting old files. Delete too early, and a slow message points at nothing. Never delete, and storage grows forever. And always write the file first, then send the message.", tail: 1.4 },
    s09: { lead: 0.6, text: "On a diagram, you'll see it as a producer with two arrows. One to a store, “put file”. One to a queue, “pointer”. And a consumer that reads the queue, then goes back to the same store.", tail: 1.4 },
    s10: { lead: 0.6, text: "The second pattern is asynchronous request-reply.", tail: 1.4 },
    s11: { lead: 0.6, text: "The problem: some requests take minutes. Holding a web connection open that long is risky. Somewhere along the way, a browser, a proxy, a load balancer, something times out. Meanwhile a worker on the server sits tied up. And if the connection drops, the caller has no idea whether the work happened.", tail: 1.4 },
    s12: { lead: 0.6, text: "The solution is the dry cleaner's receipt. The caller sends the request. The service checks it, queues a job, and replies straight away. Status two oh two, accepted, plus a status address. Remember two oh two from lesson one point three. The caller asks that address now and then. Queued. Running. Failed. Or done, and here's where the result is. The reply can even say how long to wait before asking again.", tail: 1.4 },
    s13: { lead: 0.6, text: "Use it for work that takes more than a few seconds. Don't use it for fast requests. Two round trips are slower than one. And it has costs. Job records to store and clean up. Callers that must handle every status, including failed. And if a caller times out and sends the start request again, the job might run twice, unless starting it is safe to repeat.", tail: 1.4 },
    s14: { lead: 0.6, text: "On a diagram, look for a request arrow labelled two oh two plus status URL, and a dashed arrow back saying “check status”.", tail: 1.4 },
    s15: { lead: 0.6, text: "In our pipeline, both show up.", tail: 1.4 },
    s16: { lead: 0.6, text: "The change detector finds a new two-hundred-page manual. It doesn't put the file on the queue. It saves it to object storage, under a name that includes its hash. Then it queues a small message. Document eight twelve, version four, file at this address, this size, this hash. The worker fetches the file. If it crashes and retries, it gets exactly the same file. And the keyword indexer can use the same pointer.", tail: 1.4 },
    s17: { lead: 0.6, text: "Now imagine a person asks for a summary of a folder with three hundred documents. That takes minutes. So the service checks the person may read the folder, records a job, queues it, and answers at once. Two oh two, check this address, try again in ten seconds. The chat app shows “working on it”. The worker writes progress as it goes. When it's done, the summary appears. Close the tab and come back later, and it's still there.", tail: 1.4 },
    s18: { lead: 0.6, text: "Two details. The status address checks permissions too. And sending the same request twice should give back the same job, not a second one.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, list every message type with its size, and every request that can take more than a few seconds.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next: two patterns about handing out files. One lets people fetch a document directly, safely. The other serves the chat app itself.", tail: 1.4 }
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
