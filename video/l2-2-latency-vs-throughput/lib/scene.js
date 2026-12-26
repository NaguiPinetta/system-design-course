// Project-only drawings for Lesson 2.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Several helpers are copied from Lesson 1.1 (lib/scene.js) and Lesson 0.3 (lib/l03.js), so the course looks alike.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  const mu = 'var(--muted)';
  const svg = () => document.querySelector('svg');

  // A fade layer: an SVG group plus its HTML labels. L.set(opacity, transform?).
  function layer() {
    const g = WB.group(), els = [];
    const L = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }),
      text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
      k: (el) => { if (el) els.push(el); return el; },
      set(op, tf) { g.style.opacity = op; els.forEach((el) => (el.style.opacity = op)); if (tf) g.setAttribute('transform', tf); } };
    return L;
  }
  // fade value from keyframes [[t, value, dur], ...] starting at 1 (or at `from`)
  function fadeKeys(t, ks, from = 1) { let v = from; for (const [t1, to, d] of ks) v = v + (to - v) * MG.prog(t, t1, d == null ? 0.6 : d, 'inOutCubic'); return v; }

  // ---- icons (from Lesson 1.1) ----
  function chip(cx, cy, s, t0, o = {}) {
    const r = 46 * s;
    WB.rect(cx - r, cy - r, 2 * r, 2 * r, t0, 0.4, P(o));
    [-0.5, 0, 0.5].forEach((f, k) => { const d = f * r * 1.2, tt = t0 + 0.35 + k * 0.05, q = P(o, { w: 4 });
      WB.line(cx + d, cy - r, cx + d, cy - r - 16 * s, tt, 0.1, q); WB.line(cx + d, cy + r, cx + d, cy + r + 16 * s, tt, 0.1, q);
      WB.line(cx - r, cy + d, cx - r - 16 * s, cy + d, tt, 0.1, q); WB.line(cx + r, cy + d, cx + r + 16 * s, cy + d, tt, 0.1, q); });
  }
  function disk(cx, cy, s, t0, o = {}) {
    const w = 110 * s, h = 80 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o));
    WB.circle(cx - 10 * s, cy, 26 * s, t0 + 0.35, 0.3, P(o, { w: 5 }));
    WB.circle(cx - 10 * s, cy, 5 * s, t0 + 0.55, 0.1, P(o, { w: 4 }));
    WB.line(cx + 40 * s, cy - 26 * s, cx + 4 * s, cy + 8 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  function globe(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.circle(cx, cy, r, t0 + 0.35, 0.35, P(o, { w: 4, ry: r * 0.32, amp: 1 }));
    WB.circle(cx, cy, r * 0.42, t0 + 0.5, 0.35, P(o, { w: 4, ry: r, amp: 1 }));
  }
  function robot(cx, cy, s, t0, o = {}) {
    const w = 120 * s, h = 96 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.45, P(o));
    WB.line(cx, cy - h / 2, cx, cy - h / 2 - 26 * s, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.circle(cx, cy - h / 2 - 34 * s, 8 * s, t0 + 0.45, 0.15, P(o, { w: 5 }));
    WB.circle(cx - 26 * s, cy - 8 * s, 11 * s, t0 + 0.5, 0.15, P(o, { w: 5 }));
    WB.circle(cx + 26 * s, cy - 8 * s, 11 * s, t0 + 0.55, 0.15, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy + 24 * s, cx + 24 * s, cy + 24 * s, t0 + 0.6, 0.15, P(o, { w: 5 }));
  }
  function servers(cx, cy, t0, o = {}) { DRAW.server(cx - 52, cy - 30, 42, 60, t0, P(o, { w: 5 })); DRAW.server(cx + 6, cy - 30, 42, 60, t0 + 0.1, P(o, { w: 5 })); }
  // A stopwatch; returns the hand group (rotate it about cx, cy).
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 16, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 16, cy - r - 18, cx + 16, cy - r - 18, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 6, t0 + 0.5, 0.1, P(o, { w: 5 }));
    return g;
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const c = 22, tl = o.tail === 'r' ? x + w * 0.7 : x + w * 0.22, dx = o.tail === 'r' ? 30 : -30;
    WB.poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [tl + 24, y + h], [tl + dx, y + h + 40], [tl - 6, y + h],
      [x + c, y + h], [x, y + h - c], [x, y + c], [x + c, y]], t0, 0.6, P(o, { amp: 1 }));
  }
  // A worker at a desk: a small person behind a counter line.
  function worker(cx, y, t0, o = {}) { DRAW.person(cx, y, t0, P(o, { s: o.s || 0.8 })); WB.line(cx - 70, y - 50, cx + 70, y - 50, t0 + 0.6, 0.25, P(o, { w: 7 })); }
  // A house.
  function house(cx, by, s, t0, o = {}) {
    const w = 90 * s, h = 64 * s;
    WB.poly([[cx - w / 2, by], [cx - w / 2, by - h], [cx, by - h - 46 * s], [cx + w / 2, by - h], [cx + w / 2, by]], t0, 0.45, P(o, { closed: true, amp: 0.8 }));
    WB.rect(cx - 12 * s, by - 34 * s, 24 * s, 34 * s, t0 + 0.35, 0.15, P(o, { w: 4 }));
  }
  // A few tall buildings (a town).
  function town(x, by, t0, o = {}) {
    [[0, 70, 120], [80, 60, 170], [150, 80, 100], [240, 56, 140]].forEach(([dx, w, h], k) => WB.rect(x + dx, by - h, w, h, t0 + k * 0.12, 0.3, P(o, { w: 5 })));
  }
  // A plane seen from the side, nose to the right.
  function plane(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 90 * s, cy - 6 * s], [cx + 70 * s, cy - 10 * s], [cx + 96 * s, cy], [cx + 70 * s, cy + 10 * s], [cx - 90 * s, cy + 8 * s], [cx - 90 * s, cy - 6 * s]], t0, 0.45, P(o, { amp: 0.6 }));
    WB.poly([[cx + 6 * s, cy], [cx - 30 * s, cy + 50 * s], [cx - 50 * s, cy + 50 * s], [cx - 26 * s, cy + 4 * s]], t0 + 0.35, 0.25, P(o, { amp: 0.6, w: 5 }));
    WB.poly([[cx - 74 * s, cy - 6 * s], [cx - 94 * s, cy - 40 * s], [cx - 76 * s, cy - 40 * s], [cx - 54 * s, cy - 8 * s]], t0 + 0.5, 0.2, P(o, { amp: 0.6, w: 5 }));
  }
  // A car body drawn at the origin (pointing right) inside its own group; the scene moves it with g.setAttribute.
  function car(t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const q = (e = {}) => ({ w: 5, parent: g, amp: 0.5, ...o.style, ...e });
    WB.poly([[-50, 10], [-50, -10], [-26, -12], [-14, -28], [22, -28], [34, -12], [50, -8], [50, 10], [-50, 10]], t0, 0.35, q());
    WB.circle(-28, 12, 9, t0 + 0.25, 0.12, q({ w: 4 })); WB.circle(28, 12, 9, t0 + 0.3, 0.12, q({ w: 4 }));
    return g;
  }

  // ---- marks (from Lesson 0.3) ----
  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 24, gap = o.gap || 16;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) { const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.06, dur / n), P(o, { amp: 0.6 })); }
  }
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.06, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }

  // ---- live shapes the scene sets each frame ----
  function dot(r = 14, color = 'var(--accent)', parent) {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.visibility = 'hidden'; (parent || svg()).appendChild(el);
    return { el, set(x, y, show = true) { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.visibility = show ? 'visible' : 'hidden'; } };
  }
  // A small square "request" (a work item) the scene places by its centre.
  function item(s = 40, parent, o = {}) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ width: s, height: s, rx: 6, fill: o.fill || 'var(--tint)', 'fill-opacity': o.op == null ? 0.55 : o.op, stroke: o.color || 'var(--ink)', 'stroke-width': o.w || 4 })
      .forEach(([k, v]) => el.setAttribute(k, v));
    el.style.visibility = 'hidden'; (parent || svg()).appendChild(el);
    return { el, set(x, y, show = true, op = 1) { el.setAttribute('x', (x - s / 2).toFixed(1)); el.setAttribute('y', (y - s / 2).toFixed(1));
      el.style.visibility = show && op > 0.01 ? 'visible' : 'hidden'; el.style.opacity = op; } };
  }
  function along(pts, p) {
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    let s = Math.max(0, Math.min(1, p)) * tot;
    for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const f = seg[i] ? Math.min(1, s / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } s -= seg[i]; }
    return pts[pts.length - 1];
  }
  // Diagonal hatching, used for "waiting" (so it reads without colour).
  function hatch() {
    if (document.getElementById('hatch')) return 'url(#hatch)';
    const defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = '<pattern id="hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<rect width="22" height="22" fill="var(--ground)"/><line x1="0" y1="0" x2="0" y2="22" stroke="var(--muted)" stroke-width="6" stroke-opacity="0.55"/></pattern>';
    svg().insertBefore(defs, svg().firstChild); return 'url(#hatch)';
  }
  // A bar whose width the scene sets each frame. o.kind: 'work' (tinted) or 'wait' (hatched).
  function liveBar(x, y, h, o = {}) {
    const el = document.createElementNS(NS, 'rect');
    const fill = o.kind === 'wait' ? hatch() : (o.fill || 'var(--tint)');
    Object.entries({ x, y, height: h, rx: 6, fill, 'fill-opacity': o.kind === 'wait' ? 1 : (o.op == null ? 0.5 : o.op),
      stroke: o.color || 'var(--ink)', 'stroke-width': o.w || 5 }).forEach(([k, v]) => el.setAttribute(k, v));
    el.setAttribute('width', 0); (o.parent || svg()).appendChild(el);
    const B = { el, x, set(w, show = true, nx) { if (nx != null) { el.setAttribute('x', nx.toFixed(1)); B.x = nx; }
      el.setAttribute('width', Math.max(0, w).toFixed(1)); el.style.visibility = show && w > 0.5 ? 'visible' : 'hidden'; } };
    return B;
  }
  // A latency bar in two parts: waiting (hatched) then working (tinted). set(waitW, workW).
  function splitBar(x, y, h, parent) {
    const a = liveBar(x, y, h, { kind: 'wait', parent }), b = liveBar(x, y, h, { kind: 'work', parent });
    return { a, b, set(wa, wo, show = true) { a.set(wa, show); b.set(wo, show, x + wa); } };
  }

  // ---- the pipeline board for s17-s19 (same seed and places every time) ----
  // Document path on top, question path below, the shared outside service on the right.
  const PB = {
    doc: { src: [130, 250], ing: [330, 200, 230, 100], emb: [700, 200, 230, 100], idx: [1170, 250] },
    q: { who: [160, 640], ret: [330, 520, 230, 100], ans: [700, 520, 230, 100] },
    out: [1460, 330, 330, 150],
  };
  function docPath(t0, L, f = 1) {
    WB.seed(901); const d = PB.doc, q = L.o, dd = f < 1 ? 0.2 : undefined;
    L.text('document path', 100, 84, t0, { size: 44, color: mu, dur: dd });
    DRAW.docs(d.src[0] - 60, d.src[1] - 50, 80, 100, 3, t0 + 0.2 * f, q({ w: 5 }));
    WB.arrow(220, 250, 318, 250, t0 + 0.5 * f, 0.3 * f, q({ w: 5, head: 16 }));
    L.k(DRAW.box(...d.ing, 'ingest', t0 + 0.6 * f, q({ size: 42 })));
    WB.arrow(570, 250, 688, 250, t0 + 0.9 * f, 0.3 * f, q({ w: 5, head: 16 }));
    L.k(DRAW.box(...d.emb, 'embed', t0 + 1.0 * f, q({ size: 42 })));
    WB.arrow(940, 250, 1078, 250, t0 + 1.3 * f, 0.3 * f, q({ w: 5, head: 16 }));
    DRAW.db(d.idx[0], 200, 150, 70, t0 + 1.4 * f, q());
    L.text('index', d.idx[0], 300, t0 + 1.7 * f, { align: 'center', size: 40, dur: dd });
  }
  function qPath(t0, L, f = 1) {
    WB.seed(902); const p = PB.q, q = L.o, dd = f < 1 ? 0.2 : undefined;
    L.text('question path', 100, 404, t0, { size: 44, color: mu, dur: dd });
    DRAW.person(p.who[0], p.who[1], t0 + 0.2 * f, q({ s: 0.75 }));
    WB.arrow(210, 570, 318, 570, t0 + 0.5 * f, 0.3 * f, q({ w: 5, head: 16 }));
    L.k(DRAW.box(...p.ret, 'retrieve', t0 + 0.6 * f, q({ size: 42 })));
    WB.arrow(570, 570, 688, 570, t0 + 0.9 * f, 0.3 * f, q({ w: 5, head: 16 }));
    L.k(DRAW.box(...p.ans, 'answer', t0 + 1.0 * f, q({ size: 42 })));
    WB.path(WB.roughD([[815, 630], [815, 690], [160, 690], [160, 668]], 1), t0 + 1.3 * f, 0.5 * f, q({ w: 5 }));
    WB.poly([[146, 684], [160, 664], [174, 684]], t0 + 1.75 * f, 0.12, q({ w: 5, amp: 0.4 }));
  }

  // ---- the queue board of s05-s06 (identical calls in both, so the cut does not jitter) ----
  // tm: times for each part; f < 1 draws faster. Returns the live parts.
  const QB = { QX: 340, QY: 330, QW: 600, QH: 100, BX: 340, BY: 640, BH: 70, WA: 600, WO: 400 };
  function qBoard(tm, f = 1) {
    WB.seed(51);
    const { QX, QY, QW, QH, BX, BY, BH, WA, WO } = QB, d = f < 1 ? 0.2 : undefined;
    DRAW.title('inside latency', tm.title, { size: 64, cps: f < 1 ? 80 : 24 });
    const qHatch = liveBar(QX + 4, QY + 4, QH - 8, { kind: 'wait', w: 0 });
    const dash = WB.group(); const q = tm.dash;
    dashLine(QX, QY, QX + QW, QY, q - 0.2 * f, 0.4 * f, { w: 5, color: mu, parent: dash }); dashLine(QX + QW, QY, QX + QW, QY + QH, q + 0.2 * f, 0.2 * f, { w: 5, color: mu, parent: dash });
    dashLine(QX + QW, QY + QH, QX, QY + QH, q + 0.4 * f, 0.4 * f, { w: 5, color: mu, parent: dash }); dashLine(QX, QY + QH, QX, QY, q + 0.8 * f, 0.2 * f, { w: 5, color: mu, parent: dash });
    const qm = WB.text('?', QX + QW / 2, QY - 110, tm.qm, { align: 'center', size: 84, dur: 0.15 });
    const solid = WB.group();
    queue(QX, QY, QW, QH, 6, tm.req - 0.4 * f, { w: 6, parent: solid });
    WB.arrow(100, 380, QX - 12, 380, tm.req - 0.2 * f, 0.3 * f, { w: 5, head: 18 });
    WB.arrow(QX + QW + 10, 380, 1100, 380, tm.line - 0.2 * f, 0.3 * f, { w: 5, head: 18 });
    worker(1240, 450, tm.wk - 0.3 * f, { s: 0.75 });
    WB.text('worker', 1240, 470, tm.wk + 0.1 * f, { align: 'center', size: 40, dur: d });
    DRAW.db(1460, 320, 120, 80, tm.db - 0.3 * f, { w: 6 });
    WB.text('connection', 1460, 470, tm.conn - 0.1 * f, { align: 'center', size: 40, dur: d });
    robot(1690, 380, 0.85, tm.sl - 0.4 * f, { w: 6 });
    WB.text('model slot', 1690, 470, tm.sl + 0.1 * f, { align: 'center', size: 40, dur: d });
    WB.text('free?', 1460, 200, tm.free - 0.1 * f, { align: 'center', size: 48, color: mu, dur: d });
    DRAW.person(190, 800, tm.person - 0.2 * f, { s: 0.75 });
    WB.text('latency', 840, 552, tm.feels - 0.2 * f, { align: 'center', size: 46, dur: d });
    WB.arrow(250, 700, 322, 676, tm.feels + 0.3 * f, 0.3 * f, { w: 5, head: 16 });
    const ticks = WB.group();
    WB.line(BX, BY - 24, BX, BY + BH + 24, tm.two - 0.1 * f, 0.2 * f, { w: 6 });
    WB.line(BX + WA + WO, BY - 24, BX + WA + WO, BY + BH + 24, tm.two + 0.1 * f, 0.2 * f, { w: 6, parent: ticks });
    dashLine(BX + WA, BY - 20, BX + WA, BY + BH + 20, tm.parts + 0.1 * f, 0.3 * f, { w: 4, color: mu, parent: ticks });
    const barWo = liveBar(BX + WA, BY, BH, { kind: 'work' }), barWa = liveBar(BX, BY, BH, { kind: 'wait' });
    const lWo = WB.text('working', BX + WA + WO / 2, BY + BH + 30, tm.wo, { align: 'center', size: 46, dur: d });
    const lWa = WB.text('waiting', BX + WA / 2, BY + BH + 30, tm.wa, { align: 'center', size: 46, cls: 'accent', dur: d });
    const ring = WB.group();
    WB.circle(1240, 340, 110, tm.starts - 0.3 * f, 0.6 * f, { ry: 130, w: 5, color: mu, amp: 3, parent: ring });
    return { qm, solid, dash, ticks, ring, barWo, barWa, lWo, lWa, qHatch };
  }

  // ---- Little's law board of s11-s12 (same calls and seed in both, so the cut does not jitter) ----
  // Pictures in a row (work in progress, throughput, latency) with the formula written under them.
  const LB = { wip: 370, eq: 700, thr: 965, x: 1250, lat: 1520, iy: 330, fy: 460 };
  function littleBoard(tm, f = 1) {
    WB.seed(111);
    const d = f < 1 ? 0.2 : undefined, B = LB;
    const pre = WB.group(), preEl = tm.pre == null ? null : WB.text('one simple rule', 960, 50, tm.pre, { align: 'center', size: 64 });
    if (preEl) WB.line(760, 130, 1160, 130, tm.pre + 0.7, 0.4, { w: 5, color: mu, parent: pre });
    const tg = WB.group();
    const tEl = WB.text("Little's law", 960, 50, tm.title, { align: 'center', size: 68, cps: f < 1 ? 80 : 24 });
    WB.line(800, 132, 1120, 132, tm.title + (f < 1 ? 0.1 : 0.5), 0.4, { w: 5, color: mu, parent: tg });
    // latency: the stopwatch
    const hand = stopwatch(B.lat, B.iy, 70, tm.lat, { w: 6 });
    // throughput: a stream of items
    WB.arrow(B.thr - 150, B.iy, B.thr + 150, B.iy, tm.thr, 0.4 * f, { w: 5, head: 18 });
    const flow = [...Array(4)].map(() => item(36));
    // the link between them (fades when the formula starts)
    const link = WB.group();
    WB.arrow(B.thr + 190, B.iy - 20, B.lat - 110, B.iy - 20, tm.links, 0.35 * f, { w: 5, head: 16, color: mu, parent: link });
    WB.arrow(B.lat - 110, B.iy + 20, B.thr + 190, B.iy + 20, tm.links + 0.25 * f, 0.35 * f, { w: 5, head: 16, color: mu, parent: link });
    // work in progress: items inside a box
    WB.rect(B.wip - 140, B.iy - 80, 280, 160, tm.wip, 0.5 * f, { w: 6 });
    const inside = [...Array(3)].map(() => item(44));
    // the formula
    const terms = [
      WB.text('work in progress', B.wip, B.fy, tm.wip + 0.2 * f, { align: 'center', size: 56, cls: 'accent', dur: d }),
      WB.text('=', B.eq, B.fy - 6, tm.eq, { align: 'center', size: 72, dur: 0.15 }),
      WB.text('throughput', B.thr, B.fy, tm.tw, { align: 'center', size: 56, dur: d }),
      WB.text('×', B.x, B.fy - 6, tm.x, { align: 'center', size: 72, dur: 0.15 }),
      WB.text('latency', B.lat, B.fy, tm.lw, { align: 'center', size: 56, dur: d }),
    ];
    return { terms, inside, link, render(t, o = {}) {
      hand.setAttribute('transform', `rotate(${(Math.max(0, t - tm.lat - 0.6) * 90).toFixed(1)} ${B.lat} ${B.iy})`);
      flow.forEach((it, k) => { const s = (t - tm.thr - 0.3) * 160 - k * 75, x = B.thr - 150 + ((s % 300) + 300) % 300;
        it.set(x, B.iy, s >= 0, Math.max(0, Math.min(1, (x - B.thr + 150) / 30, (B.thr + 140 - x) / 40))); });
      const shown = o.inside == null ? 1 : o.inside;
      inside.forEach((it, k) => it.set(B.wip - 70 + k * 70, B.iy, t > tm.wip + 0.4 * f + k * 0.15 * f && shown > 0, shown));
      link.style.opacity = 1 - MG.prog(t, tm.wip - 0.3, 0.5);
      if (preEl) { const v = 1 - MG.prog(t, tm.title - 0.6, 0.5); pre.style.opacity = v; preEl.style.opacity = v; }
    } };
  }

  // ---- the five latency numbers (s14-s16): icons in one fixed order ----
  const ICONS5 = [
    (cx, cy, t0, o) => chip(cx, cy, 0.6, t0, o),
    (cx, cy, t0, o) => disk(cx, cy, 0.7, t0, o),
    (cx, cy, t0, o) => servers(cx, cy, t0, o),
    (cx, cy, t0, o) => globe(cx, cy, 38, t0, o),
    (cx, cy, t0, o) => robot(cx, cy + 6, 0.55, t0, o),
  ];

  // ---- the latency-numbers table of s15-s16 (same calls and seed in both, so the cut does not jitter) ----
  // tm.rows[i] = {icon, name, val, rt?} times. Returns per row: value element, round-trip group, centre y.
  const NR = { Y: [215, 345, 475, 605, 735], IX: 160, NX: 280, VX: 1100,
    names: ['memory', 'fast disk', 'same data centre', 'between continents', 'model answer'],
    vals: ['≈ 0.1 µs', '≈ 0.1 ms', '≈ 0.5 ms', '100–150 ms', 'several seconds'] };
  function numRows(tm, f = 1) {
    WB.seed(151);
    const d = f < 1 ? 0.2 : undefined;
    const tg = WB.group();
    const tEl = WB.text('latency numbers', 960, 40, tm.title, { align: 'center', size: 60, dur: d });
    WB.line(760, 116, 1160, 116, tm.title + (f < 1 ? 0.1 : 0.6), 0.4 * f, { w: 5, color: mu, parent: tg });
    const rows = tm.rows.map((r, i) => {
      const y = NR.Y[i];
      ICONS5[i](NR.IX, y, r.icon, { w: 6 });
      const name = WB.text(NR.names[i], NR.NX, y - 34, r.name, { size: 52, dur: d });
      const rt = WB.group();
      if (r.rt != null) { WB.arrow(NR.VX - 120, y - 12, NR.VX - 30, y - 12, r.rt, 0.3 * f, { w: 4, head: 12, parent: rt });
        WB.arrow(NR.VX - 30, y + 12, NR.VX - 120, y + 12, r.rt + 0.3 * f, 0.3 * f, { w: 4, head: 12, parent: rt }); }
      const val = WB.text(NR.vals[i], NR.VX, y - 38, r.val, { size: 60, cls: i === 4 ? 'accent' : '', dur: r.vdur || d });
      return { y, name, rt, val };
    });
    return { rows, title: { g: tg, el: tEl } };
  }

  // ---- s17: the question path and its latency bar (s18-s19 redraw it with the same calls, then fade parts) ----
  function q17(tm, f = 1) {
    const d = f < 1 ? 0.2 : undefined;
    const qL = layer(); qPath(tm.path, qL, f);
    WB.seed(171);
    const latL = layer(); latL.text('latency', 430, 404, tm.lat, { size: 44, cls: 'accent', dur: d });
    // the latency bar: a little, retrieve, answer (biggest), a little
    const barL = layer(), BY = 760, BH = 64;
    const segs = [[330, 60], [390, 130], [520, 600], [1120, 60]];
    const bars = segs.map(([x, w], k) => liveBar(x, BY, BH, { kind: 'work', op: k === 2 ? 0.6 : 0.25, color: k === 2 ? 'var(--accent)' : 'var(--ink)', parent: barL.g }));
    barL.text('answer', 820, BY + 6, tm.big, { align: 'center', size: 44, dur: d });
    // the requirement: a limit line near the end of the bar
    const reqL = layer();
    dashLine(1250, BY - 40, 1250, BY + BH + 40, tm.reqLine == null ? tm.req - 0.2 : tm.reqLine, 0.3 * f, { w: 5, parent: reqL.g });
    reqL.text('most within 5 seconds', 1280, BY + 4, tm.req, { size: 44, dur: d });
    // ... is a requirement on that step
    const ringL = layer();
    WB.fill(PB.q.ans[0] + 4, PB.q.ans[1] + 4, PB.q.ans[2] - 8, PB.q.ans[3] - 8, tm.step + (f < 1 ? 0.2 : 1.6), 0.4, 'var(--tint)', { opacity: 0.3, parent: ringL.g });
    WB.circle(PB.q.ans[0] + PB.q.ans[2] / 2, PB.q.ans[1] + PB.q.ans[3] / 2, 170, tm.step, 0.6 * f, { ry: 84, w: 6, amp: 3, parent: ringL.g });
    WB.arrow(1180, BY - 20, 950, 640, tm.step + (f < 1 ? 0.3 : 0.9), 0.4 * f, { w: 5, head: 18, parent: ringL.g });
    return { qL, latL, barL, reqL, ringL, render(t) {
      let x0 = 0; const total = 860, p = MG.prog(t, tm.bar, 1.4 * f, 'inOutQuad') * total;
      segs.forEach(([x, w], k) => { const vis = Math.max(0, Math.min(w, p - x0)); bars[k].set(vis, vis > 0); x0 += w; });
    } };
  }
  // ---- s18: the document path, about throughput (s19 redraws it the same way) ----
  function d18(tm, f = 1) {
    const d = f < 1 ? 0.2 : undefined;
    const dL = layer(); docPath(tm.path, dL, f);
    WB.seed(181);
    const thL = layer(); thL.text('throughput', 430, 84, tm.thr, { size: 44, cls: 'accent', dur: d });
    // nobody watches one document: a closed, crossed-out eye above "embed"
    const eyeL = layer(), ex = 815, ey = 140;
    WB.path(`M${ex - 50} ${ey} Q${ex} ${ey - 40} ${ex + 50} ${ey}`, tm.eye, 0.3 * f, { w: 5, parent: eyeL.g });
    WB.path(`M${ex - 50} ${ey} Q${ex} ${ey + 40} ${ex + 50} ${ey}`, tm.eye + 0.2 * f, 0.3 * f, { w: 5, parent: eyeL.g });
    WB.circle(ex, ey, 10, tm.eye + 0.4 * f, 0.15, { w: 5, parent: eyeL.g });
    WB.line(ex - 46, ey + 30, ex + 46, ey - 30, tm.eye + 0.6 * f, 0.2, { w: 7, parent: eyeL.g });
    // keeps up with the changes? / how long a full rebuild takes?
    if (tm.emb != null) WB.fill(PB.doc.emb[0] + 4, PB.doc.emb[1] + 4, PB.doc.emb[2] - 8, PB.doc.emb[3] - 8, tm.emb, 0.4, 'var(--tint)', { opacity: 0.25, parent: eyeL.g });
    const kuL = layer(); kuL.text('keeps up?', 445, 318, tm.keeps, { align: 'center', size: 42, dur: d });
    if (tm.ing != null) WB.fill(PB.doc.ing[0] + 4, PB.doc.ing[1] + 4, PB.doc.ing[2] - 8, PB.doc.ing[3] - 8, tm.ing, 0.4, 'var(--tint)', { opacity: 0.25, parent: kuL.g });
    if (tm.chg != null) kuL.text('changes', 130, 318, tm.chg, { align: 'center', size: 40, color: mu, dur: d });
    const rbL = layer();
    DRAW.clock(1440, 236, 46, tm.rebuild, { w: 5, parent: rbL.g });
    rbL.text('full rebuild: ?', 1440, 296, tm.rebuild + 0.3 * f, { align: 'center', size: 40, dur: d });
    // documents flowing along the path
    const flow = [...Array(10)].map(() => item(34, dL.g));
    return { dL, thL, eyeL, kuL, rbL, render(t, speed = 1) {
      flow.forEach((it, k) => { const s = (t - tm.flow) * 190 * speed - k * 85, x = 230 + ((s % 850) + 850) % 850;
        const hidden = (x > 322 && x < 568) || (x > 692 && x < 938);
        it.set(x, 250, s >= 0 && !hidden && t >= tm.flow, Math.max(0, Math.min(1, (x - 230) / 30, (1080 - x) / 40))); });
    } };
  }

  window.S = { mu, layer, fadeKeys, chip, disk, globe, robot, servers, stopwatch, bubble, worker, house, town, plane, car, dashLine, queue,
    dot, item, along, hatch, liveBar, splitBar, PB, docPath, qPath, QB, qBoard, LB, littleBoard, ICONS5, NR, numRows, q17, d18 };
})();
