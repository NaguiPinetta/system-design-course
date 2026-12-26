// Project-only drawings for Lesson 9.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// layer, fadeKeys, dashLine, stopwatch, bubble, magnifier, glow are copied from Lesson 2.4 (lib/scene.js).
// Visual threads: the round car dial (S.dial, s01-s03) becomes the signal dial of the four golden signals
// (S.strip, s04-s08); the pipeline board (S.pipe, s12-s13, s16) carries the question and document paths.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';

  // A fade layer: an SVG group plus its HTML labels. L.set(opacity, transform?).
  function layer(parent) {
    const g = WB.group(), els = [];
    if (parent) parent.appendChild(g);
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op, tf) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); if (tf) g.setAttribute('transform', tf); } };
    return L;
  }
  // value from keyframes [[t, value, dur], ...] starting at `from`
  function fadeKeys(t, ks, from = 1) { let v = from; for (const [t1, to, d] of ks) v = v + (to - v) * MG.prog(t, t1, d == null ? 0.6 : d, 'inOutCubic'); return v; }

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, out = [];
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      out.push(WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 })));
    }
    return out;
  }
  // A stopwatch; returns the hand group (rotate it about cx, cy).
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 5, t0 + 0.5, 0.1, P(o, { w: 4 }));
    return g;
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 22, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.22, dx = o.tail === 'r' ? 30 : -30;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 24, y + h], [tl + dx, y + h + 40], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, o.d || 0.6, P(o, { amp: 1 }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // Tinted rect that the scene fades itself (no wipe). Returns the element.
  function glow(x, y, w, h, parent, rx = 8, color = 'var(--tint)') {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0;
    let p = parent; if (!p) { const svg = document.querySelector('svg'); p = document.createElementNS(NS, 'g'); svg.insertBefore(p, svg.firstChild); }
    p.insertBefore(el, p.firstChild); return el;
  }
  // A filled circle the scene fades in.
  function dot(cx, cy, r, parent, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle');
    Object.entries({ cx, cy, r, fill: color }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; (parent || document.querySelector('svg')).appendChild(el); return el;
  }
  // Arc points (degrees, SVG: 0 = right, clockwise).
  const arcPts = (cx, cy, r, a0, a1, n = 24) => [...Array(n + 1)].map((_, k) => { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

  // A round dial like a car gauge: rim, ticks over a 270 degree sweep, optional red zone at the top end
  // (o.red: start fraction, drawn in accent), a needle. Returns { g, set(frac) } (frac 0 = lowest, 1 = highest).
  function dial(cx, cy, r, t0, o = {}) {
    const d = o.d || 1;
    WB.circle(cx, cy, r, t0, 0.5 * d, P(o, { w: o.w || 6 }));
    const nt = o.ticks == null ? 7 : o.ticks;
    for (let k = 0; k < nt; k++) { const a = (135 + 270 * k / (nt - 1)) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      WB.line(cx + c * r * 0.86, cy + s * r * 0.86, cx + c * r * 0.7, cy + s * r * 0.7, t0 + (0.35 + 0.05 * k) * d, 0.1 * d, P(o, { w: Math.max(3, (o.w || 6) - 2) })); }
    if (o.red != null) WB.path(WB.roughD(arcPts(cx, cy, r * 0.78, 135 + 270 * o.red, 405, 10), 0.6), o.redAt != null ? o.redAt : t0 + 0.6 * d, 0.35 * d, P(o, { w: (o.w || 6) + 3, color: 'var(--accent)' }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const a = 135 * Math.PI / 180;
    WB.line(cx, cy, cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66, t0 + 0.7 * d, 0.2 * d, { w: Math.max(4, (o.w || 6) + 1), parent: g, color: o.needleColor });
    WB.circle(cx, cy, Math.max(5, r * 0.08), t0 + 0.8 * d, 0.12 * d, { w: 5, parent: g });
    return { g, set: (f) => g.setAttribute('transform', `rotate(${(270 * f).toFixed(2)} ${cx} ${cy})`) };
  }

  // ---- the four golden signals as a strip of small dials along the top (s04-s08) ----
  const SIG = { names: ['latency', 'traffic', 'errors', 'saturation'], x: [250, 690, 1130, 1570], y: 112, r: 38 };
  // Draws the strip from t0 (fast). Returns { items: [layer x4], dials: [x4], focus(t, i, tIn) }.
  function strip(t0, o = {}) {
    const items = [], dials = [], d = o.d || 0.5;
    SIG.names.forEach((n, i) => {
      const L = layer(o.parent), x = SIG.x[i], t = t0 + i * 0.15;
      dials.push(dial(x, SIG.y, SIG.r, t, L.o({ w: 5, ticks: 5, d })));
      L.text(n, x + 56, SIG.y - 30, t + 0.2, { size: 44, dur: 0.3 });
      items.push(L);
    });
    return { items, dials };
  }

  // ---- jobs in a queue: n boxes left to right, the front of the queue on the right ----
  function jobs(x, y, n, t0, o = {}) {
    const w = o.bw || 52, h = o.bh || 64, dx = o.dx || 66, out = [];
    for (let k = 0; k < n; k++) out.push(WB.rect(x + k * dx, y, w, h, t0 + k * (o.step || 0.1), o.d || 0.3, P(o, { w: o.w || 5 })));
    return out;
  }

  // ---- the pipeline board (s12, s13, s16): question path on top, document path below ----
  const PQ = { y: 230, h: 120, w: 230, boxes: [['access', 'check', 250], ['embed', 'question', 530], ['search', null, 810], ['fetch', 'chunk text', 1090], ['model', null, 1370]] };
  const PD = { y: 640, h: 110, label: 520 };
  PQ.cx = (k) => PQ.boxes[k][2] + PQ.w / 2;
  // t: { qLabel, person, access, embed, search, fetch, model, answer, dLabel, sources, queue, workers, dembed, index }
  // (each optional). o.d scales the draw durations. Returns { Q, D } layers.
  function pipe(t, o = {}) {
    const d = o.d || 1, Q = layer(), D = layer();
    const tx = (L, s, x, y, t0, e = {}) => L.text(s, x, y, t0, { dur: o.fast ? 0.15 : undefined, ...e });
    if (t.qLabel != null) { tx(Q, 'question path', 60, 128, t.qLabel, { size: 44, color: mu }); }
    if (t.person != null) { DRAW.person(130, 360, t.person, Q.o({ s: 0.8 })); WB.arrow(176, 290, 240, 290, t.person + 0.4 * d, 0.2 * d, Q.o({ w: 5, head: 16 })); }
    ['access', 'embed', 'search', 'fetch', 'model'].forEach((n, k) => { if (t[n] == null) return;
      const [a, b, x] = PQ.boxes[k], t0 = t[n];
      WB.rect(x, PQ.y, PQ.w, PQ.h, t0, 0.4 * d, Q.o());
      if (b) { tx(Q, a, x + PQ.w / 2, PQ.y + 12, t0 + 0.2 * d, { align: 'center', size: 40 }); tx(Q, b, x + PQ.w / 2, PQ.y + 62, t0 + 0.3 * d, { align: 'center', size: 40 }); }
      else tx(Q, a, x + PQ.w / 2, PQ.y + 34, t0 + 0.2 * d, { align: 'center', size: 44 });
      if (k < 4) WB.arrow(x + PQ.w + 6, PQ.y + 60, x + 274, PQ.y + 60, t0 + 0.35 * d, 0.2 * d, Q.o({ w: 5, head: 16 })); });
    if (t.answer != null) { bubble(1660, PQ.y + 4, 190, 96, t.answer, Q.o({ w: 6, d: 0.5 * d }));
      WB.arrow(1606, PQ.y + 60, 1650, PQ.y + 60, t.answer - 0.15 * d, 0.15 * d, Q.o({ w: 5, head: 14 }));
      [0, 1].forEach((k) => WB.line(1690, PQ.y + 36 + k * 30, 1820 - k * 40, PQ.y + 36 + k * 30, t.answer + (0.4 + k * 0.1) * d, 0.15 * d, Q.o({ w: 4, color: mu }))); }
    const dy = o.dy || 0;
    if (t.dLabel != null) tx(D, 'document path', 60, PD.label + dy, t.dLabel, { size: 44, color: mu });
    if (t.sources != null) { DRAW.docs(70, 650 + dy, 80, 100, 3, t.sources, D.o({ w: 5 })); WB.arrow(196, 695 + dy, 262, 695 + dy, t.sources + 0.5 * d, 0.2 * d, D.o({ w: 5, head: 16 })); }
    if (t.queue != null) { jobs(280, 663 + dy, 5, t.queue, D.o({ step: 0.06 * d })); tx(D, 'queue', 440, 744 + dy, t.queue + 0.3 * d, { align: 'center', size: 40 });
      WB.arrow(616, 695 + dy, 680, 695 + dy, t.queue + 0.45 * d, 0.2 * d, D.o({ w: 5, head: 16 })); }
    if (t.workers != null) { WB.rect(690, PD.y + dy, 230, PD.h, t.workers, 0.4 * d, D.o()); tx(D, 'workers', 805, PD.y + dy + 30, t.workers + 0.2 * d, { align: 'center', size: 44 });
      WB.arrow(926, 695 + dy, 990, 695 + dy, t.workers + 0.4 * d, 0.2 * d, D.o({ w: 5, head: 16 })); }
    if (t.dembed != null) { WB.rect(1000, PD.y + dy, 230, PD.h, t.dembed, 0.4 * d, D.o()); tx(D, 'embed', 1115, PD.y + dy + 30, t.dembed + 0.2 * d, { align: 'center', size: 44 });
      WB.arrow(1236, 695 + dy, 1300, 695 + dy, t.dembed + 0.4 * d, 0.2 * d, D.o({ w: 5, head: 16 })); }
    if (t.index != null) { DRAW.db(1400, 650 + dy, 170, 80, t.index, D.o()); tx(D, 'index', 1400, 760 + dy, t.index + 0.4 * d, { align: 'center', size: 40 }); }
    return { Q, D };
  }


  // ---- the car dashboard (s01-s03): outline and four round dials (speed, distance, faults, strain) ----
  // t: { outline, d1, d2, d3, d4, red, road, light } start times; o.d scales durations; o.parent puts it in a group.
  // Returns { L, dials: [d1, d4], road (group to translate), lit (glow), ex (the "!"), DX, DY, R }.
  const DASH = { DX: [500, 820, 1140, 1460], DY: 560, R: 125 };
  function dash(t, o = {}) {
    const d = o.d || 1, L = layer(o.parent), { DX, DY, R } = DASH, svg = document.querySelector('svg');
    WB.seed(901);
    const arcTop = [...Array(21)].map((_, k) => { const u = k / 20, x = 250 + 1420 * u; return [x, 440 - 170 * Math.sin(Math.PI * u)]; });
    WB.path(WB.roughD([[250, 780], ...arcTop, [1670, 780], [250, 780]], 1.5), t.outline, 1.2 * d, L.o({ w: 8 }));
    WB.seed(902);
    const d1 = dial(DX[0], DY, R, t.d1, L.o({ w: 7, d }));
    WB.circle(DX[1], DY, R, t.d2, 0.5 * d, L.o({ w: 7 }));
    WB.circle(DX[2], DY, R, t.d3, 0.5 * d, L.o({ w: 7 }));
    const d4 = dial(DX[3], DY, R, t.d4, L.o({ w: 7, d, red: 0.7, redAt: t.red }));
    WB.seed(903);
    const hf = t.road, x2 = DX[1];
    WB.line(x2 - 70, DY + 100, x2 - 12, DY - 70, hf - 0.2 * d, 0.3 * d, L.o({ w: 6 }));
    WB.line(x2 + 70, DY + 100, x2 + 12, DY - 70, hf, 0.3 * d, L.o({ w: 6 }));
    const id = 'rc' + Math.floor(Math.random() * 1e6), clip = document.createElementNS(NS, 'clipPath'); clip.id = id;
    const cr = document.createElementNS(NS, 'polygon'); cr.setAttribute('points', `${x2 - 60},${DY + 90} ${x2 + 60},${DY + 90} ${x2 + 10},${DY - 60} ${x2 - 10},${DY - 60}`);
    clip.appendChild(cr); svg.appendChild(clip);
    const RDc = document.createElementNS(NS, 'g'); RDc.setAttribute('clip-path', `url(#${id})`); L.g.appendChild(RDc);
    const road = document.createElementNS(NS, 'g'); RDc.appendChild(road);
    [0, 1, 2, 3, 4].forEach((k) => WB.line(x2, DY - 80 + k * 50, x2, DY - 56 + k * 50, hf + (0.3 + k * 0.05) * d, 0.1, { w: 6, parent: road }));
    WB.seed(904);
    const wl = t.light, x3 = DX[2];
    WB.poly([[x3 - 62, DY + 46], [x3, DY - 62], [x3 + 62, DY + 46], [x3 - 62, DY + 46]], wl - 0.2 * d, 0.5 * d, L.o({ w: 7, color: 'var(--accent)', amp: 1 }));
    const ex = L.text('!', x3, DY - 30, wl + 0.3 * d, { align: 'center', size: 64, dur: 0.15 });
    const lit = glow(x3 - 112, DY - 112, 224, 224, L.g, 112);
    return { L, d1, d4, road, lit, ex, DX, DY, R };
  }

  window.S = { mu, layer, fadeKeys, dashLine, stopwatch, bubble, magnifier, glow, dot, arcPts, dial, SIG, strip, jobs, PQ, PD, pipe, DASH, dash };
})();
