// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Imagine you book a weekend away yourself. A train ticket. A hotel. A concert. Three companies, three separate bookings. There's no button that books all three, or none.", tail: 1.4 },
    s02: { lead: 0.6, text: "Now say the concert sells out after you've paid for the train and the hotel. Nobody undoes those for you. You cancel them yourself, one at a time. Maybe you pay a fee. And notice, cancelling isn't going back in time. It's a new action that cancels the effect of an old one.", tail: 1.4 },
    s03: { lead: 0.6, text: "That's this lesson.", tail: 1.4 },
    s04: { lead: 0.6, text: "Inside one database, there's something called a transaction. It groups several changes, so either all of them happen, or none do. If something fails halfway, the database rolls it all back.", tail: 1.4 },
    s05: { lead: 0.6, text: "But lots of real work spans several services, each with its own store. The metadata store. The access rules. The vector index. The keyword index. A cache. No transaction covers all of them. So if step four fails, steps one to three have already happened. And you're left half-changed. A document gone from one index, but still in the other.", tail: 1.4 },
    s06: { lead: 0.6, text: "The first part of the answer is the compensating transaction. For every step that changes something, write down how to undo its effect. Add a rule, remove the rule. Hide a source, unhide it. Send an email? You can't unsend it. The best you can do is a second email saying please ignore. So compensation is rarely a perfect undo. It gets you back to a sensible state, not the exact old one.", tail: 1.4 },
    s07: { lead: 0.6, text: "The second part is the saga. The idea comes from a database paper in nineteen eighty-seven. A saga is a planned sequence of small steps, each committed in one service, with a plan for what happens if any step fails.", tail: 1.4 },
    s08: { lead: 0.6, text: "Steps come in three kinds. First, compensable steps. They can be undone, and their undo is written down. If something later fails, the saga runs those undos in reverse order.", tail: 1.4 },
    s09: { lead: 0.6, text: "Then the pivot. The point of no return. Once it succeeds, the saga will finish. Put it as late as you can, with checks in front of it.", tail: 1.4 },
    s10: { lead: 0.6, text: "Then retryable steps. They're never undone. They're retried until they work. So they must be safe to repeat.", tail: 1.4 },
    s11: { lead: 0.6, text: "You can run a saga two ways, and you met both in lesson ten point four. Orchestrated, where one coordinator runs the steps, writes each one down, and decides when to undo. You can always ask it where a run is. Or choreographed, where each service reacts to the previous step's event. Fewer central parts, but nobody holds the whole picture. For more than a few steps, or anything about access and deletion, pick the orchestrator.", tail: 1.4 },
    s12: { lead: 0.6, text: "Here's our pipeline. The owner of an old wiki asks for it to be removed. That touches five places.", tail: 1.4 },
    s13: { lead: 0.6, text: "Step one. Hide the source, so search skips it. The undo is unhide.", tail: 1.4 },
    s14: { lead: 0.6, text: "Step two. Remove its access rules. The undo is to restore the saved rules.", tail: 1.4 },
    s15: { lead: 0.6, text: "Step three. Delete its chunks from the vector index. That's the pivot. Putting them back would mean embedding everything again. So it waits for a grace period, say seven days, and a final check. No legal hold. The owner hasn't cancelled.", tail: 1.4 },
    s16: { lead: 0.6, text: "Then steps four, five and six. Delete from the keyword index. Purge the caches. Write the audit record and mark the source removed. Each one retried until done.", tail: 1.4 },
    s17: { lead: 0.6, text: "If the owner says “wrong wiki” on day three, the coordinator runs the undos backwards. Restore the rules, then unhide. Nothing was deleted, so the undo is clean.", tail: 1.4 },
    s18: { lead: 0.6, text: "If the vector index is down on day eight, the run just waits and retries. It never puts deleted chunks back.", tail: 1.4 },
    s19: { lead: 0.6, text: "And look at what the order buys. Steps one and two make the content invisible within minutes. So even a run that gets stuck later leaks nothing.", tail: 1.4 },
    s20: { lead: 0.6, text: "When should you not use a saga? When one store holds all the data. Use its transaction. When a half-done state is harmless and the next run fixes it. Just retry. And when you can avoid undo altogether, by writing the new version next to the old one and switching at the end, do that instead.", tail: 1.4 },
    s21: { lead: 0.6, text: "Because sagas cost something. An undo to write and test for every step. A state store. Steps that must be safe to repeat. And a window where others can see the half-done state.", tail: 1.4 },
    s22: { lead: 0.6, text: "On a diagram, look for a row of steps across services, dashed arrows back to undo boxes, and a step marked point of no return.", tail: 1.4 },
    s23: { lead: 0.6, text: "For your design document, list every operation that touches more than one store, and write the saga for the most important one.", tail: 1.4 },
    s24: { lead: 0.6, text: "Next, how a system knows its parts are healthy. And how to keep new content in quarantine until it's proven safe.", tail: 1.4 }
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
