// Narration, word for word from the lesson's video script (kit/bin/check_text.py checks it). Word times come
// from the owner's cloned voice (lib/narration-times.js, written by narrate.py); without it, estimates at about
// 140 words a minute. Scenes and subtitles share them. One entry per shot id; lead/tail are seconds of silence.
(function (g) {
  const NARR = {
    s01: { lead: 0.6, text: "Imagine a choir learning a new song. There are two ways to teach it.", tail: 1.4 },
    s02: { lead: 0.6, text: "In the first, there's one conductor. Only she decides changes to the arrangement. She tells the section leaders, and they tell their singers. Everyone ends up singing the same version, because changes only come from one place. But if the conductor is out, nobody may change the song until a new conductor is chosen.", tail: 1.4 },
    s03: { lead: 0.6, text: "In the second, each section has its own leader, and any of them may change the arrangement. It's faster, and nothing stops if one leader is away. But two leaders might change the same bar in different ways on the same evening. And someone has to decide which version the choir sings.", tail: 1.4 },
    s04: { lead: 0.6, text: "That's replication. Keeping copies of the same data on several machines, and copying every change from one to the others. And those are its two main shapes.", tail: 1.4 },
    s05: { lead: 0.6, text: "The first shape is primary-replica, also called leader-follower. One machine, the primary, accepts all the writes. It sends each change to the replicas, which apply them in the same order. Replicas can answer reads, which spreads the load. But they never accept writes directly.", tail: 1.4 },
    s06: { lead: 0.6, text: "It's simple to reason about. There's one order of changes, decided in one place, so there are no conflicts. And it's good when you have lots of reads: just add replicas.", tail: 1.4 },
    s07: { lead: 0.6, text: "The weak spot? If the primary fails, writes stop until a replica is promoted to be the new primary. That's the failover from the last lesson, with all its risks.", tail: 1.4 },
    s08: { lead: 0.6, text: "The second shape is multi-primary. Two or more machines accept writes, and each sends its changes to the others. Writes keep working if one primary fails. Writers in different places can each use a nearby primary. But now you have conflicts. Two primaries can accept different changes to the same item before they hear about each other.", tail: 1.4 },
    s09: { lead: 0.6, text: "A quick note on words. Older documents call these master-slave and master-master replication. The ideas are the same. This course uses the current terms.", tail: 1.4 },
    s10: { lead: 0.6, text: "Separate from the shape is the timing. When does the primary tell the writer “done”?", tail: 1.4 },
    s11: { lead: 0.6, text: "With synchronous copying, it waits until a replica confirms it has the change. Nothing confirmed is ever lost if the primary dies. But every write waits for that replica, and if the replica is unreachable, writes stall. That's the consistency choice.", tail: 1.4 },
    s12: { lead: 0.6, text: "With asynchronous copying, the primary says “done” straight away, and replicas catch up shortly after. It's fast, and writes carry on when a replica is down. But if the primary dies, the last few changes that hadn't reached a replica are gone. And reads from replicas may be a little behind. That's the availability choice.", tail: 1.4 },
    s13: { lead: 0.6, text: "Many systems mix the two. One replica synchronous, so at least one copy is always current. The rest asynchronous.", tail: 1.4 },
    s14: { lead: 0.6, text: "That delay, between a change on the primary and the same change on a replica, is called replication lag. Usually a fraction of a second. But it grows when a replica is busy, or the network is slow. Reading from a replica means reading data that's behind by the lag. It's eventual consistency, seen from the inside.", tail: 1.4 },
    s15: { lead: 0.6, text: "What about conflicts in multi-primary? There are a few common rules.", tail: 1.4 },
    s16: { lead: 0.6, text: "Last writer wins: keep the change with the latest timestamp. Simple, but the other change is silently lost. And clocks on different machines never agree perfectly.", tail: 1.4 },
    s17: { lead: 0.6, text: "Merge: combine both changes, when the data allows. Two people each added a different tag? Keep both.", tail: 1.4 },
    s18: { lead: 0.6, text: "Ask a person: keep both versions, and flag them for review. Safe, but slow.", tail: 1.4 },
    s19: { lead: 0.6, text: "Or avoid conflicts altogether, by sending all writes for one item to the same primary.", tail: 1.4 },
    s20: { lead: 0.6, text: "So what fits our pipeline?", tail: 1.4 },
    s21: { lead: 0.6, text: "For the metadata store, primary-replica. Writes go to one primary. A replica gives us failover, and can answer reads that tolerate a little lag. But reads that must be current, like the permission check, should go to the primary.", tail: 1.4 },
    s22: { lead: 0.6, text: "Here's why that matters. Picture an editor removing the sales team's access to a document at ten o'clock. One second later, a salesperson asks a question, and their read goes to a replica that's two seconds behind. That replica might not have the change yet. The salesperson could get an answer built from the very document they just lost access to.", tail: 1.4 },
    s23: { lead: 0.6, text: "For the index, there's one writer, ingestion, and many readers. Several index replicas can serve search. Their lag simply adds to the freshness delay, so measure it, and include it in your freshness requirement.", tail: 1.4 },
    s24: { lead: 0.6, text: "And multi-primary? Rarely needed here. Our writes come from one ingestion process, not from people editing the same data in many places.", tail: 1.4 },
    s25: { lead: 0.6, text: "One more thought. The index can always be rebuilt from the sources. The metadata store might hold data that exists nowhere else. So that's where replication deserves the most care.", tail: 1.4 },
    s26: { lead: 0.6, text: "A question for your team: do any of our reads go to replicas today? Which ones? And could they be stale?", tail: 1.4 },
    s27: { lead: 0.6, text: "Next, we put numbers on all of this. Availability in numbers: what ninety-nine point nine percent really means.", tail: 1.4 }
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
