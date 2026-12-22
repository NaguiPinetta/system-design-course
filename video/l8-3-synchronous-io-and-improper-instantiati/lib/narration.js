// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A café has three waiters. A customer orders a slow dish. The waiter walks to the kitchen door and stands there for ten minutes, waiting.", tail: 1.4 },
    s02: { lead: 0.6, text: "Meanwhile new customers sit unserved, because the other two waiters are standing at the kitchen door too. The kitchen isn't full. The waiters are just waiting in the wrong way. A good waiter hands over the order and serves other tables until the bell rings.", tail: 1.4 },
    s03: { lead: 0.6, text: "The same café has another habit. Every time a waiter needs to write an order, they go out and buy a new notepad. It's cheap, and the shop is close. But it adds a minute to every order.", tail: 1.4 },
    s04: { lead: 0.6, text: "Those are this lesson's two antipatterns.", tail: 1.4 },
    s05: { lead: 0.6, text: "The first is synchronous I O. Inside a service, the work is done by workers. Each one handles one thing at a time. A call is synchronous, or blocking, when the worker that makes it does nothing else until the reply comes back. It's asynchronous when the worker hands off the waiting and serves other requests until the reply arrives.", tail: 1.4 },
    s06: { lead: 0.6, text: "What does blocking look like from outside? The service's processors are mostly idle. And yet requests queue up and time out. Throughput stops rising at a modest number of requests. And everything slows down when one outside service slows down.", tail: 1.4 },
    s07: { lead: 0.6, text: "Why does it happen? Blocking code is the simplest to write and read. Do this, wait, then do that. Some older libraries only offer the blocking kind. And in testing, a few requests never fill up the workers.", tail: 1.4 },
    s08: { lead: 0.6, text: "Here's why it hurts. Remember Little's law. Say a copy has eight workers, and each call waits five seconds for the model. That copy can finish at most one point six answers a second. And its processors sit nearly idle the whole time. To handle six questions a second, you'd need four copies working flat out, doing almost nothing.", tail: 1.4 },
    s09: { lead: 0.6, text: "The fix is asynchronous calls for slow I O. One worker can have many calls in flight, and picks each one up when its reply comes back. Where the person doesn't need the result straight away, go further and take the work off the request path, like we said in lesson eight point one. And give every call a timeout, so a stuck call lets its worker go.", tail: 1.4 },
    s10: { lead: 0.6, text: "Two honest warnings. Asynchronous doesn't make one answer faster. The person still waits five seconds. What changes is how many people one copy can serve while they all wait. And it doesn't raise outside limits. If the provider allows forty answers in progress, you reach forty with fewer machines. You don't get forty-one.", tail: 1.4 },
    s11: { lead: 0.6, text: "The second antipattern is improper instantiation. We first met it in lesson one point four.", tail: 1.4 },
    s12: { lead: 0.6, text: "Creating an object in a program is called instantiating it. Some objects are cheap. Others are expensive. A connection to a database or a provider takes a round trip or two to set up, plus encryption. A client for an outside service. A big lookup table loaded from disk.", tail: 1.4 },
    s13: { lead: 0.6, text: "Improper instantiation means creating one of these again for every request, and then throwing it away, when you could create it once and share it.", tail: 1.4 },
    s14: { lead: 0.6, text: "You'll see a fixed extra delay on every call, even tiny ones. The outside service sees a new connection for nearly every request. And under load, the service can run out of connections, or of the network ports it uses to make them.", tail: 1.4 },
    s15: { lead: 0.6, text: "It happens because creating the object right where you use it looks tidy. Example code often does it to keep things short. And with one request at a time, the cost is invisible.", tail: 1.4 },
    s16: { lead: 0.6, text: "The fix: create expensive objects once, when the service starts, and reuse them. For connections, use a pool. A small set of open connections that requests borrow and give back. Check the documentation, though. A few clients aren't safe to share between workers at the same moment, and those need a pool.", tail: 1.4 },
    s17: { lead: 0.6, text: "In our pipeline, the model call is where both bite. It takes seconds, not milliseconds. So a blocking question service wastes a lot of machines. With asynchronous calls, one copy can keep dozens of answers in flight, and the real limit becomes the provider's allowance. Which is where it belongs.", tail: 1.4 },
    s18: { lead: 0.6, text: "And if the question service creates a new client for every question, every answer pays a new secure connection. Say two hundred milliseconds. At six questions a second, over a busy hour, that adds up to more than an hour of people waiting, just for set-up.", tail: 1.4 },
    s19: { lead: 0.6, text: "The document workers have their versions. Fetching source pages one at a time, waiting for each. Or loading a big tokenizer for every single document.", tail: 1.4 },
    s20: { lead: 0.6, text: "For your design document, list each outside call on the question path. Does the caller block? How long does the call take? Is the connection made once, or every time?", tail: 1.4 },
    s21: { lead: 0.6, text: "Next: two antipatterns about sharing. One store for everything, and the neighbor who uses it all.", tail: 1.4 }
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
