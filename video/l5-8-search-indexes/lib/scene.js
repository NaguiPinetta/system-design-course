// Project-only drawings for Lesson 5.8 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the cookbook and its index page (s01-s03), the inverted index box with word rows and chunk
// cards (s03-s05), the three ranking ideas (s06-s09), the two searches side by side, keyword (magnifier) and
// vector (dots in a space) (s10-s14), and the hybrid board: question -> two searches -> two lists -> merge
// (s14-s17). Some helpers are copied from Lesson 4.5 (lib/scene.js there) and Lesson 0.3 (lib/l03.js).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && els.push(el), el),
          text: (s, x, y, t0, o) => { const el = WB.text(s, x, y, t0, o); els.push(el); return el; },
          then(t1, v, d = 0.6) { G.keys.push([t1, v, d]); return G; } };
        list.push(G); return G;
      },
      apply(t) {
        for (const G of list) {
          let v = 1;
          for (const [t1, to, d] of G.keys) v = v + (to - v) * MG.prog(t, t1, d, 'inOutCubic');
          G.g.style.opacity = v; G.els.forEach((el) => (el.style.opacity = v));
        }
      },
    };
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
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  // A filled dot the scene places (opacity starts at 0).
  function dot(parent, r = 12, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // Magnifying glass: lens centre (x, y), radius r, handle down-right.
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  // A small padlock: body top at y.
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }
  // A speech bubble with a tail at the lower left.
  function bubble(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + 0.3 * w, y + h], [x + 0.12 * w, y + h + 50], [x + 0.16 * w, y + h], [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  // A small document card (o.fresh tints it). Returns nothing.
  function page(x, y, t0, o = {}) {
    const w = o.dw || 56, h = o.dh || 70;
    if (o.fresh) WB.fill(x + 3, y + 3, w - 14, h - 6, t0 + 0.25, 0.3, 'var(--tint)', { opacity: o.fresh === true ? 0.5 : o.fresh, parent: o.parent });
    DRAW.doc(x, y, w, h, t0, { w: o.w || 5, lines: o.lines == null ? 2 : o.lines, parent: o.parent, color: o.color });
  }
  // A word chip: rounded box around a label. Returns the label element. o.parent, o.size, o.G (fader group).
  function chip(str, x, y, t0, o = {}) {
    const size = o.size || 40, w = o.cw || Math.max(90, str.length * size * 0.62 + 44), h = size + 34;
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5, amp: 0.8 }));
    if (o.fill) WB.fill(x + 3, y + 3, w - 6, h - 6, t0 + 0.2, 0.3, 'var(--tint)', { opacity: o.fill === true ? 0.35 : o.fill, parent: o.parent });
    const el = WB.text(str, x + w / 2, y + h / 2 - size * 0.62, t0 + 0.15, { align: 'center', size, color: o.color, dur: o.dur });
    if (o.G) o.G.k(el);
    return { el, w, h };
  }
  // Vector space: two axes from origin (x, y) (bottom-left), w x h. Returns a point mapper (fx, fy in 0..1).
  function space(x, y, w, h, t0, o = {}) {
    WB.arrow(x, y, x, y - h, t0, 0.4, P(o, { w: 5, head: 18, color: mu }));
    WB.arrow(x, y, x + w, y, t0 + 0.2, 0.4, P(o, { w: 5, head: 18, color: mu }));
    return (fx, fy) => [x + fx * w, y - fy * h];
  }
  // A ring of small dots at (cx, cy) drawn as tiny circles, one by one.
  function dots(pts, t0, dt, o = {}) { pts.forEach(([x, y], k) => WB.circle(x, y, o.r || 9, t0 + k * dt, 0.15, P(o, { w: o.w || 8 }))); }
  // A knob (a setting to tune): circle with a pointer line, ticks around.
  function knob(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.8 + k * 0.35);
      WB.line(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10), cx + Math.cos(a) * (r + 24), cy + Math.sin(a) * (r + 24), t0 + 0.3 + k * 0.05, 0.08, P(o, { w: 4, color: mu })); }
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.75, t0 + 0.4, 0.2, { w: 7, parent: g, color: o.color });
    return g;   // rotate about (cx, cy)
  }
  // A coin with a currency sign.
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o)); WB.circle(cx, cy, r * 0.72, t0 + 0.25, 0.3, P(o, { w: 3, color: mu }));
    const el = WB.text('$', cx, cy - r * 0.62, t0 + 0.35, { align: 'center', size: Math.max(34, r * 0.95), dur: 0.15 });
    if (o.G) o.G.k(el); return el;
  }
  // A stopwatch.
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.3, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.35, 0.1, P(o)); WB.line(cx, cy, cx + r * 0.5, cy - r * 0.45, t0 + 0.45, 0.15, P(o, { w: 5 }));
  }
  // A gear.
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: 9 })); }
  }
  // Two curved arrows in a circle (refresh / keep fresh).
  function refresh(cx, cy, r, t0, o = {}) {
    const arc = (a0, a1) => [...Array(13)].map((_, k) => { const a = a0 + (a1 - a0) * k / 12; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const A1 = arc(-2.6, -0.3), A2 = arc(0.55, 2.85);
    WB.poly(A1, t0, 0.35, P(o, { amp: 0.6 })); WB.poly(A2, t0 + 0.3, 0.35, P(o, { amp: 0.6 }));
    const head = (pts, t) => { const [x2, y2] = pts[12], [x1, y1] = pts[10], a = Math.atan2(y2 - y1, x2 - x1), L = 18;
      WB.poly([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], t, 0.12, P(o, { amp: 0.3 })); };
    head(A1, t0 + 0.35); head(A2, t0 + 0.65);
  }
  // A bin (deletion).
  function bin(cx, y, s, t0, o = {}) {
    WB.line(cx - 50 * s, y, cx + 50 * s, y, t0, 0.2, P(o)); WB.line(cx - 16 * s, y - 12 * s, cx + 16 * s, y - 12 * s, t0 + 0.15, 0.1, P(o));
    WB.poly([[cx - 40 * s, y + 6], [cx - 32 * s, y + 100 * s], [cx + 32 * s, y + 100 * s], [cx + 40 * s, y + 6]], t0 + 0.2, 0.35, P(o, { amp: 0.6 }));
    [-14, 0, 14].forEach((dx, k) => WB.line(cx + dx * s, y + 26 * s, cx + dx * s, y + 82 * s, t0 + 0.45 + k * 0.05, 0.1, P(o, { w: 4, color: mu })));
  }
  // Funnel (a filter).
  function funnel(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 60 * s, cy - 50 * s], [cx + 60 * s, cy - 50 * s], [cx + 14 * s, cy + 10 * s], [cx + 14 * s, cy + 56 * s], [cx - 14 * s, cy + 40 * s], [cx - 14 * s, cy + 10 * s]], t0, 0.5, P(o, { closed: true, amp: 0.6 }));
  }
  // A light bulb (an idea).
  function bulb(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { turns: 0.85 }));
    WB.rect(cx - r * 0.45, cy + r * 0.85, r * 0.9, r * 0.5, t0 + 0.3, 0.2, P(o, { w: 5 }));
    [-1, 0, 1].forEach((k) => { const a = -Math.PI / 2 + k * 0.7;
      WB.line(cx + Math.cos(a) * (r + 14), cy + Math.sin(a) * (r + 14), cx + Math.cos(a) * (r + 34), cy + Math.sin(a) * (r + 34), t0 + 0.45 + Math.abs(k) * 0.08, 0.1, P(o, { w: 5, color: mu })); });
  }
  // A brain-free "model" box: rounded box with a little spark (used for the embedding model / re-ranker / LLM).
  function model(x, y, w, h, label, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o, { w: o.w || 6 }));
    const cx = x + 40, cy = y + h / 2;
    [0, 1, 2, 3].forEach((k) => { const a = k * Math.PI / 4; WB.line(cx - Math.cos(a) * 18, cy - Math.sin(a) * 18, cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, t0 + 0.35 + k * 0.05, 0.08, P(o, { w: 4, color: mu })); });
    const el = WB.text(label, x + w / 2 + 20, y + h / 2 - (o.size || 40) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 40 });
    if (o.G) o.G.k(el); return el;
  }
  // Keyword-search badge (magnifier over "abc" lines) and vector-search badge (three dots in a small space).
  function kwBadge(cx, cy, t0, o = {}) { magnifier(cx - 10, cy - 10, 34, t0, P(o, { w: 6 }));
    WB.line(cx - 28, cy - 18, cx + 8, cy - 18, t0 + 0.4, 0.12, P(o, { w: 4, color: mu })); WB.line(cx - 28, cy - 2, cx, cy - 2, t0 + 0.45, 0.12, P(o, { w: 4, color: mu })); }
  function vecBadge(cx, cy, t0, o = {}) {
    WB.line(cx - 40, cy + 34, cx - 40, cy - 40, t0, 0.2, P(o, { w: 4, color: mu })); WB.line(cx - 40, cy + 34, cx + 44, cy + 34, t0 + 0.1, 0.2, P(o, { w: 4, color: mu }));
    dots([[cx - 14, cy - 14], [cx + 2, cy - 22], [cx + 20, cy + 6]], t0 + 0.25, 0.08, P(o, { r: 6, w: 7 }));
  }

  // ---- the cookbook: closed thick book (front view) at (x, y), w x h.
  function bookClosed(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o, { w: 7 }));
    WB.line(x + 30, y, x + 30, y + h, t0 + 0.35, 0.25, P(o, { w: 5 }));                       // spine fold
    WB.poly([[x + w, y + 10], [x + w + 26, y + 26], [x + w + 26, y + h + 16], [x + 26, y + h + 16], [x, y + h]], t0 + 0.45, 0.35, P(o, { w: 5, amp: 0.8 }));   // thickness
    for (let k = 1; k < 5; k++) WB.line(x + w + 5 * k, y + 12 + 3 * k, x + w + 5 * k, y + h + 3 * k, t0 + 0.6 + k * 0.04, 0.12, P(o, { w: 2, color: mu }));
  }
  // An open book seen from above: two pages, spine at cx. Returns { L, R } page rects.
  function bookOpen(cx, y, pw, h, t0, o = {}) {
    WB.path(`M${cx} ${y + 16} Q${cx - pw / 2} ${y - 18} ${cx - pw} ${y + 6} L${cx - pw} ${y + h} Q${cx - pw / 2} ${y + h - 20} ${cx} ${y + h + 10} Z`, t0, 0.6, P(o, { w: 6 }));
    WB.path(`M${cx} ${y + 16} Q${cx + pw / 2} ${y - 18} ${cx + pw} ${y + 6} L${cx + pw} ${y + h} Q${cx + pw / 2} ${y + h - 20} ${cx} ${y + h + 10} Z`, t0 + 0.3, 0.6, P(o, { w: 6 }));
    WB.line(cx, y + 16, cx, y + h + 10, t0 + 0.7, 0.25, P(o, { w: 4 }));
    return { L: { x: cx - pw, y, w: pw, h }, R: { x: cx, y, w: pw, h } };
  }

  // ---- the inverted index box: rows of word -> chunk cards. rows: [{ word, n, t }], at (x, y), row height rh.
  // Returns { rowY(i), endX(i) } so scenes can add cards at the end of a row.
  function invIndex(x, y, w, rows, t0, o = {}) {
    const rh = o.rh || 120, h = rows.length * rh + 90, cw = o.cw || 46, gap = o.gap || 62, wx = x + (o.wordW || 200);
    WB.rect(x, y, w, h, t0, 0.6, P(o, { w: 7 }));
    const head = WB.text(o.title || 'index', x + w / 2, y + 12, t0 + 0.4, { align: 'center', size: 46 }); if (o.G) o.G.k(head);
    const rowY = (i) => y + 90 + i * rh;
    rows.forEach((r, i) => {
      const yy = rowY(i), tt = r.t != null ? r.t : t0 + 0.6 + i * 0.3;
      const el = WB.text(r.word, x + 30, yy + 14, tt, { size: o.size || 42 }); if (o.G) o.G.k(el);
      WB.arrow(wx - 24, yy + 40, wx + 30, yy + 40, tt + 0.25, 0.2, P(o, { w: 4, head: 14, color: mu }));
      for (let k = 0; k < (r.n || 0); k++) page(wx + 44 + k * gap, yy + 6, tt + 0.35 + k * 0.12, { parent: o.parent, dw: cw, dh: 64, w: 4, lines: 2 });
    });
    return { rowY, endX: (i, k) => wx + 44 + k * gap, h };
  }

  // ---- the hybrid board (s14-s17): question on the left, keyword search above, vector search below, two
  // ranked lists, a merge box, one final list. at: { q, kw, vec, l1, l2, merge, out } (omit to skip a part).
  const HB = { qx: 170, qy: 520, kw: { x: 470, y: 170, w: 360, h: 130 }, vec: { x: 470, y: 600, w: 360, h: 130 },
    l1: { x: 940, y: 150 }, l2: { x: 940, y: 580 }, mg: { x: 1260, y: 385, w: 250, h: 130 }, out: { x: 1610, y: 330 } };
  function listCard(x, y, n, t0, o = {}) {          // a ranked list: n stacked bars (chunks), top first
    for (let k = 0; k < n; k++) { WB.rect(x, y + k * 56, 190, 42, t0 + k * 0.15, 0.25, P(o, { w: 5, amp: 0.6 }));
      if (o.fill && k === 0) WB.fill(x + 3, y + 3, 184, 36, t0 + 0.3, 0.3, 'var(--tint)', { opacity: 0.4, parent: o.parent }); }
  }
  function hybrid(at, o = {}) {
    const G = o.G, q = (e = {}) => ({ w: 6, parent: o.parent, ...e }), tx = (s, x, y, t, e) => { const el = WB.text(s, x, y, t, e); if (G) G.k(el); return el; };
    const B = HB, sp = o.fast ? 0.5 : 1;
    if (at.q != null) { person(B.qx, B.qy + 110, at.q, { s: 0.75, parent: o.parent });
      tx('question', B.qx, B.qy + 130, at.q + 0.4, { align: 'center', size: 40, color: mu }); }
    if (at.kw != null) { const K = B.kw;
      WB.arrow(B.qx + 60, B.qy - 40, K.x - 12, K.y + K.h / 2, at.kw - 0.2, 0.35 * sp, q({ w: 5, head: 18 }));
      WB.rect(K.x, K.y, K.w, K.h, at.kw, 0.45 * sp, q({ w: 6 })); kwBadge(K.x + 70, K.y + K.h / 2 + 4, at.kw + 0.2, q());
      tx('keywords', K.x + 225, K.y + K.h / 2 - 28, at.kw + 0.3, { align: 'center', size: 44 }); }
    if (at.vec != null) { const V = B.vec;
      WB.arrow(B.qx + 60, B.qy + 20, V.x - 12, V.y + V.h / 2, at.vec - 0.2, 0.35 * sp, q({ w: 5, head: 18 }));
      WB.rect(V.x, V.y, V.w, V.h, at.vec, 0.45 * sp, q({ w: 6 })); vecBadge(V.x + 70, V.y + V.h / 2, at.vec + 0.2, q());
      tx('meaning', V.x + 225, V.y + V.h / 2 - 28, at.vec + 0.3, { align: 'center', size: 44 }); }
    if (at.l1 != null) { WB.arrow(B.kw.x + B.kw.w + 10, B.kw.y + B.kw.h / 2, B.l1.x - 14, B.l1.y + 76, at.l1 - 0.2, 0.25 * sp, q({ w: 5, head: 16 }));
      listCard(B.l1.x, B.l1.y, 3, at.l1, q()); }
    if (at.l2 != null) { WB.arrow(B.vec.x + B.vec.w + 10, B.vec.y + B.vec.h / 2, B.l2.x - 14, B.l2.y + 76, at.l2 - 0.2, 0.25 * sp, q({ w: 5, head: 16 }));
      listCard(B.l2.x, B.l2.y, 3, at.l2, q()); }
    if (at.merge != null) { const M = B.mg;
      WB.arrow(B.l1.x + 204, B.l1.y + 76, M.x - 12, M.y + 30, at.merge - 0.3, 0.3 * sp, q({ w: 5, head: 16 }));
      WB.arrow(B.l2.x + 204, B.l2.y + 76, M.x - 12, M.y + M.h - 30, at.merge - 0.2, 0.3 * sp, q({ w: 5, head: 16 }));
      WB.rect(M.x, M.y, M.w, M.h, at.merge, 0.45 * sp, q({ w: 7 }));
      tx('merge', M.x + M.w / 2, M.y + M.h / 2 - 28, at.merge + 0.3, { align: 'center', size: 46 }); }
    if (at.out != null) { WB.arrow(B.mg.x + B.mg.w + 10, B.mg.y + B.mg.h / 2, B.out.x - 14, B.mg.y + B.mg.h / 2, at.out - 0.2, 0.25 * sp, q({ w: 5, head: 16 }));
      listCard(B.out.x, B.out.y, 4, at.out, q({ fill: true })); }
  }

  window.SC = { fader, dashLine, dashRect, glow, dot, person, magnifier, lock, bubble, page, chip, space, dots, knob, coin, stopwatch,
    gear, refresh, bin, funnel, bulb, model, kwBadge, vecBadge, bookClosed, bookOpen, invIndex, HB, listCard, hybrid, mu, P };
})();
