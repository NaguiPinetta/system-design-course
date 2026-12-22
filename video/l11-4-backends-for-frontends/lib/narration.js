// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "A restaurant has one kitchen, but three ways out. The dining room. The takeaway counter. And the delivery riders. The food is the same. What goes out isn't. Plated dishes for the room. Packed boxes for takeaway. Sealed bags with a printed slip for delivery. And each exit has someone who knows what that customer needs. Nobody asks the chef to plate a delivery order.", tail: 1.4 },
    s02: { lead: 0.6, text: "That's the idea behind backends for frontends.", tail: 1.4 },
    s03: { lead: 0.6, text: "First, two words. A frontend is anything a person uses to reach the system. A web app. A bot in a chat tool. An admin console. A backend is the server code that frontend talks to.", tail: 1.4 },
    s04: { lead: 0.6, text: "The problem: different frontends need different shapes of the same data. One general API tries to serve them all. Then one of three things happens. Each client gets far more data than it needs. Or it makes many calls to build one screen. Or the shared API fills up with special options for each client, and every change for one risks breaking another. And the team that owns that API becomes a queue that everyone waits in.", tail: 1.4 },
    s05: { lead: 0.6, text: "The solution: give each kind of frontend its own small backend. A backend for frontend, or B F F. It offers exactly the calls its frontend needs, in the shape it needs, and it gets the data from the shared core services. Ideally, the team that builds the frontend owns its backend too, so they can change both together.", tail: 1.4 },
    s06: { lead: 0.6, text: "The core services stay shared, and know nothing about screens.", tail: 1.4 },
    s07: { lead: 0.6, text: "And here's the rule that keeps it healthy. Business rules don't go into a B F F. Permission checks. How chunks are chosen. How answers are worded. Put those in three backends, and you've written them three times, and they'll drift. A B F F reshapes, combines and trims. The core decides.", tail: 1.4 },
    s08: { lead: 0.6, text: "Let's look at our pipeline. Three frontends.", tail: 1.4 },
    s09: { lead: 0.6, text: "The chat web app shows answers as they're written, word by word, with numbered citations, links to sources, and the conversation so far.", tail: 1.4 },
    s10: { lead: 0.6, text: "The chat-tool bot lives inside the team's chat tool. Short, plain-text answers. Three links at most. And the chat tool expects a reply within a few seconds. Say three. So the bot's backend answers “looking that up” straight away, and posts the full answer when it's ready. That's the asynchronous reply from module ten. It also has to turn chat-tool user names into company identities, before the permission check.", tail: 1.4 },
    s11: { lead: 0.6, text: "The admin console wants tables. Sources, document counts, failed jobs, usage per team. Filters and paging. Bulk data, never streaming. And only operators may use it.", tail: 1.4 },
    s12: { lead: 0.6, text: "Those needs pull one API in three directions. So a plausible design is a gateway in front, then a web backend, a bot backend and an admin backend, each owned with its frontend, all calling the same retrieval and answer services. And permissions checked once, in retrieval, for all three.", tail: 1.4 },
    s13: { lead: 0.6, text: "Now, when is one backend enough?", tail: 1.4 },
    s14: { lead: 0.6, text: "Often. If the team is small and the bot is a simple wrapper, one question API with a couple of extra calls may serve everyone. An API style where each client picks its own fields, like GraphQL, can remove much of the need too. Each extra backend is one more service to build, run, monitor and secure. Three backends for three nearly identical clients is triple the work for nothing.", tail: 1.4 },
    s15: { lead: 0.6, text: "So split by real differences in need, not by the number of clients. A partner web app that only changes the logo? Same backend. A voice assistant that reads answers aloud and can't show links? That's a real difference.", tail: 1.4 },
    s16: { lead: 0.6, text: "Start with one, and split when one client's changes keep breaking another, or when two teams keep waiting for each other.", tail: 1.4 },
    s17: { lead: 0.6, text: "How do you spot it on a diagram? One backend box per client box, named after the client. Web backend. Bot backend. Admin backend. All calling the same core services, usually with a shared gateway in front.", tail: 1.4 },
    s18: { lead: 0.6, text: "And how is it different from gateway aggregation? Both combine calls. Aggregation does it in the shared front door, for a few requests. A B F F does all the shaping for one kind of client, owned by that client's team.", tail: 1.4 },
    s19: { lead: 0.6, text: "For your design document, list the frontends and what each needs that the others don't. Decide one backend or several, name the owners, and write down what would make you change your mind.", tail: 1.4 },
    s20: { lead: 0.6, text: "Next, lesson eleven point five: the external configuration store, and why settings shouldn't be locked inside each program.", tail: 1.4 }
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
