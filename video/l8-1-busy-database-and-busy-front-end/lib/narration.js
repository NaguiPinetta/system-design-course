// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Picture a busy restaurant with one head chef. The owner is proud of her, so he starts sending her everything. Peeling potatoes. Folding napkins. Counting the till at lunchtime.", tail: 1.4 },
    s02: { lead: 0.6, text: "Each job is small. But together they leave the one person nobody can replace with no time for the job only she can do. And the fix isn't a faster chef. It's giving the potatoes to someone else.", tail: 1.4 },
    s03: { lead: 0.6, text: "This module is about performance antipatterns. An antipattern is a common way of building something that looks reasonable, often works at first, and causes trouble later. A performance antipattern is one that makes a system slow, or unstable, as the load grows.", tail: 1.4 },
    s04: { lead: 0.6, text: "We'll meet ten of them, two per lesson. They're worth learning by name, because they repeat. The same few mistakes explain a lot of “it was fine in testing, and slow in real use”.", tail: 1.4 },
    s05: { lead: 0.6, text: "Today's two are mirror images. Both put heavy work in the wrong place.", tail: 1.4 },
    s06: { lead: 0.6, text: "The first is the busy database. That's when the database is asked to do work that isn't storing, finding, or protecting data. Reformatting text. Calculating scores. Building a giant report in one go. Many databases can run small programs inside themselves, so it's easy to do this by accident.", tail: 1.4 },
    s07: { lead: 0.6, text: "What does it look like? The database's processor is busy most of the time. Simple lookups that used to be quick get slow. And everything that uses the database slows down together, even parts that have nothing to do with the heavy job.", tail: 1.4 },
    s08: { lead: 0.6, text: "Why does it happen? Putting logic next to the data feels efficient, and at first it is. Less data travels over the network. And when one team owns the database, it's easy to add just one more calculation.", tail: 1.4 },
    s09: { lead: 0.6, text: "Why does it hurt? Because the database is usually the hardest part to scale out. You can add copies of a service in minutes. Adding power to a database usually means a bigger machine, or a redesign. Every job you put on it competes with the lookups everyone needs.", tail: 1.4 },
    s10: { lead: 0.6, text: "The fix is to let the database do what it's good at. Store, filter, sort, use its indexes, keep data consistent. Move the formatting and scoring and assembling into a service that can scale out. Run heavy reports on a read-only copy, or on a schedule.", tail: 1.4 },
    s11: { lead: 0.6, text: "But there's a balance. Filtering in the database is good, because it sends back less data. Move everything out, and you get the opposite problem, fetching far too much. We'll see that in the next lesson. So ask: is this work about finding data, or about doing something with it once it's found?", tail: 1.4 },
    s12: { lead: 0.6, text: "The second is the busy front end. By front end, I mean the service that receives people's requests and answers them. In our pipeline, the question service. It's busy when it does slow, heavy work itself while people wait.", tail: 1.4 },
    s13: { lead: 0.6, text: "Here's how it looks. Response times go up for everyone whenever a few heavy requests are running. Even tiny requests, which need almost no work, are slow at exactly the same moments.", tail: 1.4 },
    s14: { lead: 0.6, text: "It happens because doing the work right there is the simplest thing to build. With one tester and one small file, it's fast. The heavy work and the light requests only start fighting under real traffic.", tail: 1.4 },
    s15: { lead: 0.6, text: "Each copy of the service has a limited number of workers. A heavy job holds one for seconds, or minutes. Light requests queue behind it. More copies help a little, but every copy suffers in the same way.", tail: 1.4 },
    s16: { lead: 0.6, text: "The fix: move heavy work off the request path. The service accepts the request, puts a job on a queue, and answers straight away. Received, processing. Separate workers do the job. The person is told when it's ready. We'll build that properly in module seven.", tail: 1.4 },
    s17: { lead: 0.6, text: "Not every slow step can move, though. The answer itself has to happen while the person waits. That's the point. So the test is simple. Does the person need this result before they can do anything else? If not, it doesn't belong in the request.", tail: 1.4 },
    s18: { lead: 0.6, text: "Let's find both in our pipeline.", tail: 1.4 },
    s19: { lead: 0.6, text: "The metadata store could become a busy database if we ask it to work out, with one huge query on every question, which of twenty chunks this person may see, and then to rank and format them too. Better: the store finds the person's groups and the chunks' labels, quickly, with its indexes. The question service compares them and builds the context. Permission checks stay strict. Only the place where the computing happens moves.", tail: 1.4 },
    s20: { lead: 0.6, text: "And the question service could become a busy front end. Imagine people can upload a long report and ask about it. Version one turns the file into text and embeds it while the person waits. One three-hundred-page file holds a worker for a minute. Ten uploads at the busy hour, and ordinary questions start to queue. Version two puts the file in storage and a job on the queue. Document workers do the rest. Ordinary questions never notice.", tail: 1.4 },
    s21: { lead: 0.6, text: "For your design document, list every heavy job in the pipeline. Where it runs, whether anyone waits for it, and whether it shares a database with the question path.", tail: 1.4 },
    s22: { lead: 0.6, text: "Next: two antipatterns about how much we ask for, and how often.", tail: 1.4 }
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
