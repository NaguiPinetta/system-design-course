// Narration for the pilot, word for word from Lesson 0.1's video script. Word times come from the owner's
// cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about 140 words a minute.
// Scenes and subtitles share them.
(function (g) {
  const NARR = {
    library: { lead: 0.8, text: "Think about a library. Shelves. A catalogue. Librarians. A returns desk. And rules about who may borrow what. None of these parts is very clever on its own. But together, they do a job for people. That's a system." , tail: 2.6 },
    searchbox: { lead: 0.6, text: "A search box that answers questions about our company documents is a system too. And system design is deciding what its parts are, what each one is responsible for, how they talk to each other, and what happens when things go wrong, or get busy. It happens before building, and it keeps going alongside it.", tail: 1.4 },
    questions: { lead: 0.6, text: "A design answers a handful of questions. What must it do? How much of it: how many documents, how many people asking, how often things change? What are the parts? How do they talk: who calls whom, and what happens if one of them doesn't answer? And the most important one: what do we give up?", tail: 3.2 },
    tradeoffs: { lead: 0.9, text: "That last question is the heart of it. Every design is a set of trade-offs. A trade-off is a choice where getting more of one good thing costs you some of another. Faster answers might mean slightly older data. Cheaper storage might mean slower search. Engineers have names for the common trade-offs, and most of this course is learning those names, and when each choice makes sense.", tail: 1.4 },
    notcode: { lead: 0.6, text: "Here's something that surprises people. A design is not code. It's a description. Usually a short document and a few diagrams that people can read, question and agree on. The same design could be built in many languages, on many cloud providers. Code is just one way of building it. So you don't need to write code to design. The work is reasoning about parts, numbers and trade-offs, not typing instructions.", tail: 1.4 },
    small: { lead: 0.6, text: "Why does it matter now? Because small systems hide their design. A spreadsheet on one laptop has a design, but nobody notices, because nothing is under pressure. A small system has slack, and the slack hides poor choices. Problems appear when a system grows. More data. More people. More parts. More ways to fail. System design is the craft of keeping a system working as it grows.", tail: 1.4 },
    early: { lead: 0.6, text: "And decisions made early are expensive to change later. Where documents are stored. How they are split up. How often they are refreshed. Once thousands of documents and many tools depend on those choices, changing them is a project of its own.", tail: 1.4 },
    ai: { lead: 0.6, text: "There's another reason, and it's very current. AI tools can build parts quickly. An assistant will happily write a search service for you. But it won't decide whether you need one, what it must handle, or how it fits with everything else. That's the design question. And it's ours. So if someone tells you the design no longer matters because a machine can write the code, the answer is no. The assistant builds what it is asked for. Deciding what to ask for is still the work.", tail: 1.8 },
    words: { lead: 0.9, text: "Two more reasons are worth a moment. The first is shared vocabulary. When an engineer says “that store is eventually consistent”, or “we need back pressure on ingestion”, a team that knows the words can agree or push back in minutes, instead of days. You'll learn those words in this course. The second is that most failures are design failures. Slow answers. Stale results. A system that falls over every Monday morning. These usually come from a missing part, or a wrong trade-off. Not from a typo in the code.", tail: 1.4 },
    pipeline: { lead: 0.6, text: "Our knowledge pipeline is a system in exactly this sense. Its job is to take what the company knows, scattered across documentation sites, wikis, tickets and files, and make it findable and answerable, for people and for tools. Even before any details, the same questions apply. What must it answer well, and for whom? How much: how many documents today, and in a year, and how many questions a day? What are the parts? Something to collect, clean, split, index, search and answer, and probably more. And what do we give up? For example, how out of date may an answer be after a document changes? A minute? An hour? A day?", tail: 1.8 },
    coffee: { lead: 0.9, text: "Now, a short exercise to make this concrete. Pick one system you use every day that isn't software. A coffee shop, a post office, a hospital reception. Give yourself ten minutes. Write its job in one sentence. List five to eight parts, people, places or things, and what each one does. Think of one moment when it gets busy, and what happens then. And find one trade-off it has made. Take the coffee shop. It takes orders at the counter and calls out names. That's a little noisy, and sometimes confusing. But it's fast. It traded some calm for speed. What you should notice is that even a coffee shop has queues, roles, a way to cope with a rush, and choices that favour one thing over another. Those are exactly the ideas this course names for software: queues, components, load and trade-offs.", tail: 1.4 },
    note: { lead: 0.6, text: "Finally, your first design note. In two or three sentences, write down what the job of our knowledge pipeline is, and who it's for. Put it at the top of your design document. It doesn't need to be perfect. You'll refine it all through the course. Next: a method for answering those questions in a sensible order, the same way every time.", tail: 3.0 },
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
