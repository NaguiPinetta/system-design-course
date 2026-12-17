// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Three night guards share a building. Someone has to lock the front door at midnight. Exactly once. Not zero times. And not three guards fumbling at the same lock.", tail: 1.4 },
    s02: { lead: 0.6, text: "So the building keeps one torch on a hook by the door. Whoever holds the torch does the midnight round. If that guard falls ill, the torch goes back on the hook, and another guard takes it.", tail: 1.4 },
    s03: { lead: 0.6, text: "That torch is leadership. And this lesson is leader election.", tail: 1.4 },
    s04: { lead: 0.6, text: "Here's the problem. For availability, you run several identical copies of a service. If one crashes, the others carry on. That's perfect for answering questions, where any copy can serve anyone.", tail: 1.4 },
    s05: { lead: 0.6, text: "But some tasks must happen once. Start the nightly re-index. Send the daily report. Decide which worker gets which source. Run three copies of a scheduler, and at two in the morning, all three see “start the re-index”. Now you re-index everything three times. Triple the cost. Three runs fighting over the same limits.", tail: 1.4 },
    s06: { lead: 0.6, text: "The solution is an election. All copies are candidates. One becomes the leader, and does the once-only work. The others are followers, ready to step in.", tail: 1.4 },
    s07: { lead: 0.6, text: "The usual tool is a lease. It's a record in a shared, reliable store that says, copy B is leader until two o'clock and thirty seconds. The store must allow an all-or-nothing step. Write this, only if nobody holds it. So two copies can never both win.", tail: 1.4 },
    s08: { lead: 0.6, text: "The leader renews its lease well before it runs out. Say every ten seconds, for a thirty-second lease. The followers keep checking. If the lease runs out without being renewed, the first follower to claim it becomes the new leader.", tail: 1.4 },
    s09: { lead: 0.6, text: "So what happens when the leader dies? It stops renewing. Within one lease length, thirty seconds here, the lease expires. A follower claims it, and takes over. Anything the old leader had half done has to be picked up again. So the task should record its progress, and be safe to repeat.", tail: 1.4 },
    s10: { lead: 0.6, text: "Now the harder case. The leader doesn't die. It freezes. For a minute, maybe the machine is overloaded. Its lease expires. Someone else takes over. Then the old leader wakes up, still believing it's in charge. Two leaders. The split brain from lesson three point four.", tail: 1.4 },
    s11: { lead: 0.6, text: "Two guards stop the damage. First, every new lease comes with a number that only goes up. Lease forty-two, then forty-three. That's called a fencing token. Whatever receives the leader's work refuses anything with an older number. Second, the work itself is safe to repeat. Starting the re-index for the eighth of December twice gives you one re-index.", tail: 1.4 },
    s12: { lead: 0.6, text: "On a diagram, look for several identical boxes, one marked leader, all pointing at a small shared store labelled lease, and only the leader pointing onward to the work.", tail: 1.4 },
    s13: { lead: 0.6, text: "In our pipeline, the scheduler runs as three copies, A, B and C. At start-up, each one tries to write “leader is me”. B wins, with lease number forty-two. A and C are refused, and check again every ten seconds.", tail: 1.4 },
    s14: { lead: 0.6, text: "At two o'clock, B puts one message on the job queue. Re-index, run for the eighth of December, lease forty-two. The job records that the run has started, and refuses a second start for the same date.", tail: 1.4 },
    s15: { lead: 0.6, text: "At seven minutes past, B's machine fails. Half a minute later, its lease has expired, and C claims it, as lease forty-three. C sees tonight's run is already recorded. So it doesn't start another. The queue keeps the run going.", tail: 1.4 },
    s16: { lead: 0.6, text: "And monitoring watches the election itself. An alert if nobody has held the lease for over a minute. And a chart of leader changes. If leadership keeps jumping around, one copy is unhealthy, or the lease is too short.", tail: 1.4 },
    s17: { lead: 0.6, text: "But here's the honest part. Ask what the leader actually does. If its only job is to start the nightly run, you may not need a leader at all.", tail: 1.4 },
    s18: { lead: 0.6, text: "A lock per run is simpler. At two o'clock, every copy tries to create the record “run for the eighth of December”. Only the first succeeds. The others see it exists and skip. No renewing, no followers.", tail: 1.4 },
    s19: { lead: 0.6, text: "If the work splits into many jobs, use a queue. Nobody needs to be in charge.", tail: 1.4 },
    s20: { lead: 0.6, text: "And if a missed night is fine, one copy plus an automatic restart is simplest of all.", tail: 1.4 },
    s21: { lead: 0.6, text: "Save full leader election for a leader with ongoing duties. Watching sources all day. Assigning work.", tail: 1.4 },
    s22: { lead: 0.6, text: "For your design document, list every task that must happen exactly once, and what makes sure it does.", tail: 1.4 },
    s23: { lead: 0.6, text: "That's the last pattern in this module. Next, a short capsule on choosing between patterns with an AI assistant, and spotting when it hands you more than you need.", tail: 1.4 }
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
