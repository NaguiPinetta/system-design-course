// Project-only drawings for Lesson 5.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the coat check (counter, attendant, rack, ticket 214: s01-s03), the ticket as a key tag and the
// coat / parcel as the value with the pigeonhole cabinet as the key-value store (s04-s10, s14), the document card
// with named fields (s11-s14, s19), and the course pipeline strip with the cabinet below it (s15-s20).
// fader, idx, dashLine, dashRect, glow, dot, tag, stopwatch, warn, gear, ram: copied from Lesson 4.5 (lib/scene.js).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading (and moving) groups: SVG group + HTML labels share one opacity and one offset.
  // G.then(t, opacity, dur) adds a fade key; G.move(t, dx, dy, dur) moves the group to offset (dx, dy).
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], mv: [], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
          text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
          then(t1, v, d = 0.6) { G.keys.push([t1, v, d]); return G; },
          move(t1, dx, dy, d = 0.6) { G.mv.push([t1, dx, dy, d]); return G; } };
        list.push(G); return G;
      },
      apply(t) {
        for (const G of list) {
          let v = 1;
          for (const [t1, to, d] of G.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic');
          G.g.style.opacity = v; G.els.forEach((el) => (el.style.opacity = v));
          if (G.mv.length) {
            let x = 0, y = 0;
            for (const [t1, dx, dy, d] of G.mv) { const p = MG.prog(t, t1, d, 'inOutCubic'); x += (dx - x) * p; y += (dy - y) * p; }
            G.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
            G.els.forEach((el) => (el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`));
          }
        }
      },
    };
  }
  function idx(key, phrase) {
    const n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), W = NARR.NARR[key].text.split(/\s+/).map(n), p = phrase.split(/\s+/).map(n);
    for (let i = 0; i <= W.length - p.length; i++) if (p.every((x, j) => W[i + j] === x)) return i;
    throw new Error('phrase not found: ' + phrase);
  }

  // ---- small drawings
  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 }));
    }
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
  }
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });

  // The ticket / key: a tag (pointed left end, hole) at (x, y), size w x h. o.label writes centred text (returned);
  // o.G (a fader group) collects the label so it fades and moves with the strokes.
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 26, y], [x + w, y], [x + w, y + h], [x + 26, y + h]], t0, o.dur || 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.8 }));
    WB.circle(x + 24, y + h / 2, 6, t0 + 0.35, 0.12, P(o, { w: 4 }));
    if (o.label) {
      const size = o.size || 40, el = WB.text(o.label, x + 34 + (w - 34) / 2, y + h / 2 - size * 0.62, o.lt != null ? o.lt : t0 + 0.3, { align: 'center', size, color: o.lc, dur: o.ld });
      if (o.G) o.G.k(el); return el;
    }
  }
  // The coat on its hanger: hook top at (cx, top). s scales it (1 = about 180 x 240).
  function coat(cx, top, s, t0, o = {}) {
    const q = (dx, dy) => [cx + dx * s, top + dy * s], sp = o.sp || 1, w = o.w || 6;
    WB.path(`M${cx} ${top + 34 * s} L${cx} ${top + 22 * s} Q${cx} ${top} ${cx + 14 * s} ${top + 4 * s} Q${cx + 22 * s} ${top + 10 * s} ${cx + 16 * s} ${top + 18 * s}`, t0, 0.2 * sp, P(o, { w: Math.max(4, w - 1) }));
    WB.poly([q(-62, 64), q(0, 34), q(62, 64), q(-62, 64)], t0 + 0.12 * sp, 0.25 * sp, P(o, { w: Math.max(4, w - 1), amp: 0.6 }));
    const body = WB.poly([q(-24, 54), q(-64, 68), q(-90, 196), q(-72, 202), q(-62, 120), q(-66, 236), q(66, 236), q(62, 120), q(72, 202), q(90, 196), q(64, 68), q(24, 54)], t0 + 0.3 * sp, 0.55 * sp, P(o, { w, amp: 0.9 }));
    if (o.fillBody) body.setAttribute('fill', 'var(--ground)');
    WB.poly([q(-24, 54), q(0, 112), q(24, 54)], t0 + 0.7 * sp, 0.2 * sp, P(o, { w: Math.max(4, w - 1), amp: 0.5 }));
    WB.line(cx, top + 112 * s, cx, top + 236 * s, t0 + 0.8 * sp, 0.15 * sp, P(o, { w: 4 }));
    [148, 192].forEach((dy, k) => WB.circle(cx + 12 * s, top + dy * s, 4 * s + 1, t0 + (0.85 + k * 0.05) * sp, 0.1, P(o, { w: 4 })));
  }
  // A parcel: box with string and a bow.
  function parcel(x, y, w, h, t0, o = {}) {
    const sp = o.sp || 1;
    const b = WB.rect(x, y, w, h, t0, 0.45 * sp, P(o, { w: o.w || 6 }));
    if (o.opaque) b.setAttribute('fill', 'var(--ground)');
    WB.line(x + w / 2, y, x + w / 2, y + h, t0 + 0.35 * sp, 0.2 * sp, P(o, { w: 4 }));
    WB.line(x, y + h / 2, x + w, y + h / 2, t0 + 0.45 * sp, 0.2 * sp, P(o, { w: 4 }));
    const c = x + w / 2;
    WB.path(`M${c} ${y} q -34 -34 -40 -6 q 6 14 40 6 q 34 -34 40 -6 q -6 14 -40 6`, t0 + 0.55 * sp, 0.3 * sp, P(o, { w: 4 }));
  }
  // The key-value store: a cabinet of pigeonholes (3 x 2).
  function cabinet(x, y, w, h, t0, o = {}) {
    const sp = o.sp || 1;
    WB.rect(x, y, w, h, t0, 0.45 * sp, P(o, { w: o.w || 6 }));
    WB.line(x, y + h / 2, x + w, y + h / 2, t0 + 0.35 * sp, 0.2 * sp, P(o, { w: 4 }));
    [1, 2].forEach((k) => WB.line(x + (w * k) / 3, y, x + (w * k) / 3, y + h, t0 + (0.45 + k * 0.08) * sp, 0.15 * sp, P(o, { w: 4 })));
  }
  // A document card with named fields: frame plus rows of text [str, t] (o.size, default 40). Returns the labels.
  function card(x, y, w, h, rows, t0, G, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.5, G ? G.o({ w: o.w || 5 }) : P(o, { w: o.w || 5 }));
    const size = o.size || 40, lh = o.lh || size * 1.3;
    return rows.map(([s, t], k) => { const el = WB.text(s, x + (o.pad || 24), y + (o.top || 14) + k * lh, t, { size, color: o.color });
      if (G) G.k(el); return el; });
  }
  // A magnifier.
  function lens(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 7 })); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.6, cy + r * 1.6, t0 + 0.3, 0.2, P(o, { w: (o.w || 7) + 2 })); }
  // Eyes: open (almond + pupil) and closed (lid with lashes). Width 2*rx.
  function eye(cx, cy, rx, t0, o = {}) {
    WB.path(`M${cx - rx} ${cy} Q${cx} ${cy - rx * 0.9} ${cx + rx} ${cy} Q${cx} ${cy + rx * 0.9} ${cx - rx} ${cy}`, t0, 0.45, P(o, { w: o.w || 6 }));
    WB.circle(cx, cy, rx * 0.26, t0 + 0.35, 0.2, P(o, { w: o.w || 6 }));
  }
  function eyeShut(cx, cy, rx, t0, o = {}) {
    WB.path(`M${cx - rx} ${cy} Q${cx} ${cy + rx * 0.7} ${cx + rx} ${cy}`, t0, 0.35, P(o, { w: o.w || 6 }));
    [-0.5, 0, 0.5].forEach((f, k) => WB.line(cx + f * rx, cy + rx * 0.34 + Math.abs(f) * -rx * 0.12, cx + f * rx * 1.25, cy + rx * 0.62, t0 + 0.3 + k * 0.06, 0.1, P(o, { w: 5 })));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + (o.tx || 0.45) * w, y + h], [x + (o.tx2 || 0.2) * w, y + h + 0.45 * h], [x + (o.tx || 0.45) * w - 0.2 * w, y + h], [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: 9 })); }
  }
  function ram(cx, cy, s, t0, o = {}) {
    const w = 220 * s, h = 70 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o));
    [0, 1, 2, 3].forEach((k) => WB.rect(cx - w / 2 + 18 * s + k * 50 * s, cy - h / 2 + 12 * s, 34 * s, 28 * s, t0 + 0.3 + k * 0.06, 0.15, P(o, { w: 4 })));
    for (let k = 0; k < 9; k++) WB.line(cx - w / 2 + 20 * s + k * 22 * s, cy + h / 2 - 4, cx - w / 2 + 20 * s + k * 22 * s, cy + h / 2 + 12, t0 + 0.5 + k * 0.02, 0.06, P(o, { w: 3 }));
  }
  // Lightning bolt (speed, or a crash), centre (cx, cy), s scales (1 = 90 x 160).
  function bolt(cx, cy, s, t0, o = {}) {
    const q = (dx, dy) => [cx + dx * s, cy + dy * s];
    WB.poly([q(14, -80), q(-36, 6), q(4, 6), q(-14, 80), q(40, -14), q(0, -14), q(14, -80)], t0, 0.45, P(o, { amp: 0.6 }));
  }
  // A padlock: shackle top at y - 16s, body below y.
  function lock(cx, y, t0, o = {}, s = 1) {
    const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  // A fingerprint: nested arcs.
  function fingerprint(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx - r} ${cy + r * 0.6} Q${cx - r * 1.05} ${cy - r} ${cx} ${cy - r} Q${cx + r * 1.05} ${cy - r} ${cx + r} ${cy + r * 0.6}`, t0, 0.35, P(o, { w: 5 }));
    WB.path(`M${cx - r * 0.66} ${cy + r * 0.9} Q${cx - r * 0.7} ${cy - r * 0.62} ${cx} ${cy - r * 0.62} Q${cx + r * 0.7} ${cy - r * 0.62} ${cx + r * 0.66} ${cy + r * 0.7}`, t0 + 0.2, 0.3, P(o, { w: 5 }));
    WB.path(`M${cx - r * 0.32} ${cy + r} Q${cx - r * 0.36} ${cy - r * 0.26} ${cx} ${cy - r * 0.26} Q${cx + r * 0.36} ${cy - r * 0.26} ${cx + r * 0.32} ${cy + r * 0.9}`, t0 + 0.4, 0.25, P(o, { w: 5 }));
    WB.line(cx, cy + 4, cx, cy + r * 0.8, t0 + 0.55, 0.15, P(o, { w: 5 }));
  }
  // A server (box with slots) with an optional label below.
  function srv(x, y, w, h, t0, o = {}) { DRAW.server(x, y, w, h, t0, P(o)); }
  window.SC = { fader, idx, dashLine, dashRect, glow, dot, person, tag, coat, parcel, cabinet, card, lens, eye, eyeShut, bubble,
    stopwatch, warn, gear, ram, bolt, lock, fingerprint, srv, mu, P };
})();

// ---- the coat check board (s01-s02): counter, attendant behind it, a rack of coats on the right.
// CC.* positions; SC.checkBoard(at, F) draws counter + attendant + rack at at.counter / at.att / at.rack.
(function () {
  const SC = window.SC, mu = SC.mu;
  const CC = { cx: 740, cy: 560, cw: 520, ch: 300, ax: 1000, rail: 200, rx0: 1330, rx1: 1840, coats: [1420, 1580], slot: 1740, cs: 0.75, you: 300 };
  SC.CC = CC;
  SC.checkBoard = function (at, o = {}) {
    WB.seed(101); const sp = o.fast ? 0.4 : 1;
    // attendant first, then the counter (filled with the ground colour) hides the legs
    DRAW.person(CC.ax, 625, at.att, { s: 0.95, w: 7 });
    const c = WB.rect(CC.cx, CC.cy, CC.cw, CC.ch, at.counter, 0.6 * sp, { w: 7 }); c.setAttribute('fill', 'var(--ground)');
    WB.line(CC.cx - 30, CC.cy, CC.cx + CC.cw + 30, CC.cy, at.counter + 0.4 * sp, 0.3 * sp, { w: 8 });
    // the rack: a rail on two posts, coats hanging
    WB.line(CC.rx0, CC.rail, CC.rx1, CC.rail, at.rack, 0.4 * sp, { w: 8 });
    WB.line(CC.rx0 + 10, CC.rail, CC.rx0 + 10, 860, at.rack + 0.2 * sp, 0.3 * sp, { w: 7 });
    WB.line(CC.rx1 - 10, CC.rail, CC.rx1 - 10, 860, at.rack + 0.25 * sp, 0.3 * sp, { w: 7 });
    CC.coats.forEach((x, k) => SC.coat(x, CC.rail - 6, CC.cs, at.rack + (0.4 + k * 0.3) * sp, { w: 5, sp: o.fast ? 0.4 : 0.8 }));
    WB.seed(o.seed || 9);
  };
})();

// ---- the pipeline board (s15-s20): the course strip without its two headings, plus the key-value cabinet below.
(function () {
  const SC = window.SC;
  SC.PIPE = ['sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret'];
  SC.KV = { x: 860, y: 620, w: 260, h: 150 };
  // at: strip part times plus at.kv (cabinet). Returns the strip object; S.parts.kv is the cabinet part.
  SC.pipe = function (at, opt = {}) {
    const S = STRIP.make(at, { sub: false, ...opt });
    if (at.kv != null) {
      WB.seed(777); const g = WB.group(), els = [], K = SC.KV;
      SC.cabinet(K.x, K.y, K.w, K.h, at.kv, { w: 6, parent: g, sp: opt.fast ? 0.5 : 1 });
      els.push(WB.text('key-value store', K.x + K.w / 2, K.y + K.h + 10, at.kv + 0.4, { align: 'center', size: 40 }));
      S.parts.kv = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) };
      WB.seed(opt.seed || 9);
    }
    return S;
  };
  SC.PIPE_ALL = [...SC.PIPE, 'kv'];
  SC.focus = function (S, keep, f, lo = 0.22) { SC.PIPE_ALL.forEach((n) => S.op(n, keep.includes(n) ? 1 : 1 - (1 - lo) * f)); };
  // The strip as drawn at the start of a scene that continues the board: everything quickly in the first 0.5 s.
  SC.pipeBefore = () => { const at = {}; SC.PIPE.forEach((n, k) => (at[n] = -3)); at.kv = -3; return at; };
})();

// ---- the key-value job slots beside the cabinet (s15-s18): three dashed slots; fill[k] = [label, t] writes a
// job into slot k (a solid outline over the dashed one). t0: when the dashed slots are drawn.
(function () {
  const SC = window.SC;
  SC.SLOT = { x: 1170, y: 606, w: 300, h: 64, dy: 84 };
  SC.slots = function (t0, fill = [], o = {}) {
    const S = SC.SLOT; WB.seed(888);
    for (let k = 0; k < 3; k++) {
      const y = S.y + k * S.dy;
      const G = o.G, par = G ? G.g : undefined;
      SC.dashRect(S.x, y, S.w, S.h, t0 + k * 0.3, 0.4, { w: 4, color: SC.mu, dash: 14, gap: 10, parent: par });
      const f = fill[k];
      if (f) { WB.rect(S.x, y, S.w, S.h, f[1] - 0.2, 0.4, { w: 5, parent: par });
        const el = WB.text(f[0], S.x + S.w / 2, y + 8, f[1], { align: 'center', size: 38 }); if (G) G.k(el); }
    }
    WB.seed(o.seed || 9);
  };
})();
