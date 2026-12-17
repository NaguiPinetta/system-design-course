// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "When you hand your car to a hotel valet, some cars come with a special key. It starts the engine and opens the door. But it doesn't open the boot or the glovebox. The valet can do one job, and nothing more.", tail: 1.4 },
    s02: { lead: 0.6, text: "And the hotel doesn't ask the manager to hand out every brochure in person. The brochures sit on a rack by the door. Anyone can take one.", tail: 1.4 },
    s03: { lead: 0.6, text: "A narrow key for one job. A rack for what everyone may take. Those are today's two patterns.", tail: 1.4 },
    s04: { lead: 0.6, text: "The first is the valet key.", tail: 1.4 },
    s05: { lead: 0.6, text: "Here's the problem. A person wants to download a forty-megabyte document. The simple design sends the file through your service. The service reads it from storage and passes every byte along. It does no useful work in the middle. It's just a very expensive pipe. Each big download holds a worker and eats network capacity, and a few of them slow everyone else down. Uploads have the same problem, the other way round.", tail: 1.4 },
    s06: { lead: 0.6, text: "The solution: the service does the one thing only it can do. It decides whether this person may have this file. Then it steps aside. It hands over a valet key. Usually that's a link with a signature built in, often called a signed URL. It lets the holder do one thing, read, or write, to one item, for a short time. Say five minutes. The browser then fetches the file straight from storage. Storage checks the signature and the expiry, and that's all.", tail: 1.4 },
    s07: { lead: 0.6, text: "When should you use it? For large files, in or out. For lots of downloads at once.", tail: 1.4 },
    s08: { lead: 0.6, text: "When not? When your service has to look at, or change, the content on the way. Say some paragraphs must be hidden from some readers. A valet key hands over the whole file.", tail: 1.4 },
    s09: { lead: 0.6, text: "And be honest about the costs. A key works for whoever holds it. Forward the link, and it opens the file until it expires. It's hard to take back. If someone loses access during those five minutes, the link still works. And the permission check only happens when the link is made, so it has to be the same strict check the rest of the system uses.", tail: 1.4 },
    s10: { lead: 0.6, text: "On a diagram, look for a client with two arrows. A short one to the service, “may I have this file?” And a direct one to storage, labelled something like “signed link, read only, five minutes”. No file passes through the service.", tail: 1.4 },
    s11: { lead: 0.6, text: "The second pattern is static content hosting.", tail: 1.4 },
    s12: { lead: 0.6, text: "A web app is made of files that are the same for every visitor. The page skeleton. The code that runs in the browser. Styles, icons, fonts. If your application servers hand those out, they do the same dull work on every visit.", tail: 1.4 },
    s13: { lead: 0.6, text: "So put those files in storage that can serve them directly, and put a content delivery network in front, as in lesson four point one. Your servers handle only the requests that need thinking. Each release puts a version marker in the file names, so copies can stay at the edge for a long time, and a new release just uses new names.", tail: 1.4 },
    s14: { lead: 0.6, text: "It's not for anything that differs per person, or needs a permission check. And it has costs. A second way to deploy, which has to stay in step with the first. Caching rules to get right, or people see an old version. And a browser rule, called CORS, that the API has to be set up for when the app lives at a different address.", tail: 1.4 },
    s15: { lead: 0.6, text: "In our pipeline, answers cite their sources. When a person clicks a citation, the chat app asks the question service, may this person open document eight twelve? The service runs the same permission check as retrieval. If yes, it returns a link that's read only, for that one file, valid for five minutes. If no, it says not found, so it doesn't even confirm the file exists. The browser fetches the file directly. The service never touches the forty megabytes.", tail: 1.4 },
    s16: { lead: 0.6, text: "Write down the lifetime, and what happens when someone loses access. If a five-minute window isn't acceptable for some sources, those files go through the service, and the design says so.", tail: 1.4 },
    s17: { lead: 0.6, text: "And the chat app itself is static. Built once per release, uploaded to storage, served through the network's edge. At nine on Monday morning, the edge takes the rush, and the question service sees only questions.", tail: 1.4 },
    s18: { lead: 0.6, text: "One thing that's not static: the source documents. They depend on who's asking.", tail: 1.4 },
    s19: { lead: 0.6, text: "Next: three patterns about shaping data for the questions people ask. Sharding, materialized views, and index tables.", tail: 1.4 }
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
