// Project-only drawings for Lesson 6.3 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads:
//   - the library board (s01-s04): the editor on the left, the librarian behind her desk with a card in the
//     middle, the shelves of books on the right. A new answer is a tinted card (tinted = new, plain = old).
//   - the write-through board (s05-s12, s22): app (laptop) on the left, the cache box in the middle with its card,
//     the database on the right with its copy; the moving write is the same tinted card; "OK" comes back below.
//   - the pipeline scenes (s13-s18) reuse the cache box and database, with workers (gear) and readers (eyes).
//   - the exercise page (s19-s21).
// Helpers copied from Lesson 4.1 (fader, shift, dashes, arc, glow, dot, token, hourglass, padlock, bubble, warn),
// 5.10 (gear, eye, bell, pencil).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // Start index for NARR.at: a word index, or a phrase said earlier (the search starts at that phrase).
  // Scenes write: const A = (p, f) => NARR.at('sNN', p, SC.from('sNN', f));
  function from(key, f) {
    if (typeof f !== 'string') return f || 0;
    const ws = NARR.words(key).words, n = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), ps = f.split(/\s+/).map(n);
    for (let i = 0; i <= ws.length - ps.length; i++) if (ps.every((x, j) => n(ws[i + j].w) === x)) return i;
    throw new Error('phrase not found: ' + f);
  }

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
  function shift(G, dx, dy) {
    G.g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    G.els.forEach((el) => (el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`));
  }

  // ---- dashes
  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 }));
    }
  }
  function dashArrow(x1, y1, x2, y2, t0, dur, o = {}) {
    const L = o.head || 18, a = Math.atan2(y2 - y1, x2 - x1);
    dashLine(x1, y1, x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4, t0, dur, o);
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { amp: 0.5 }));
  }
  function dashRect(x, y, w, h, t0, dur, o = {}) {
    const per = 2 * (w + h), d = (s) => (dur * s) / per;
    dashLine(x, y, x + w, y, t0, d(w), o); dashLine(x + w, y, x + w, y + h, t0 + d(w), d(h), o);
    dashLine(x + w, y + h, x, y + h, t0 + d(w + h), d(w), o); dashLine(x, y + h, x, y, t0 + d(2 * w + h), d(h), o);
  }
  // Curved arrow (quadratic) bulging by `bend` (negative = up). o.dash draws it dashed.
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    let el;
    if (o.dash) { const n = 16; for (let k = 0; k < n; k += 1) { if (k % 2) continue;
      const a = arcAt(x1, y1, x2, y2, bend, k / n), b = arcAt(x1, y1, x2, y2, bend, (k + 1) / n);
      WB.line(a[0], a[1], b[0], b[1], t0 + (dur * k) / n, dur / n, P(o, { w: o.w || 5, amp: 0.4 })); } }
    else el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) {
      const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 }));
    }
    return el;
  }
  function arcAt(x1, y1, x2, y2, bend, p) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend, q = 1 - p;
    return [q * q * x1 + 2 * q * p * mx + p * p * x2, q * q * y1 + 2 * q * p * my + p * p * y2];
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  // A moving card (index card, w x h centred on 0,0); tinted = a new value. Returns the group.
  function cardTok(parent, w = 100, h = 64, tinted = true) {
    const g = document.createElementNS(NS, 'g');
    const r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, rx: 5, fill: 'var(--ground)', stroke: 'var(--ink)', 'stroke-width': 5 }).forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    if (tinted) { const f = document.createElementNS(NS, 'rect');
      Object.entries({ x: -w / 2 + 4, y: -h / 2 + 4, width: w - 8, height: h - 8, rx: 3, fill: 'var(--tint)' }).forEach(([k, v]) => f.setAttribute(k, v));
      f.style.opacity = 0.5; g.appendChild(f); }
    [-0.12, 0.18].forEach((fy, k) => { const l = document.createElementNS(NS, 'line');
      Object.entries({ x1: -w * 0.32, x2: k ? w * 0.1 : w * 0.32, y1: fy * h, y2: fy * h, stroke: mu, 'stroke-width': 4, 'stroke-linecap': 'round' }).forEach(([a, v]) => l.setAttribute(a, v));
      g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`); g.style.opacity = op; };
  // Move g from a to b between t0 and t1 (smooth); hidden before t0 and after tEnd (if given).
  function travel(g, t, t0, t1, a, b, tEnd = Infinity, s = 1) {
    if (t < t0 || t > tEnd) { g.style.opacity = 0; return; }
    const p = MG.prog(t, t0, t1 - t0, 'inOutCubic');
    place(g, a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, Math.min(1, (t - t0) / 0.15), s);
  }
  // A drawn index card at (x, y, w, h).
  function card(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    WB.rect(x, y, w, h, t0, 0.3 * d, P(o, { w: o.w || 5, amp: 0.6 }));
    WB.line(x + w * 0.16, y + h * 0.38, x + w * 0.84, y + h * 0.38, t0 + 0.25 * d, 0.12 * d, P(o, { w: 4, color: mu, amp: 0.5 }));
    WB.line(x + w * 0.16, y + h * 0.66, x + w * 0.58, y + h * 0.66, t0 + 0.32 * d, 0.12 * d, P(o, { w: 4, color: mu, amp: 0.5 }));
  }
  // A tint over a card or book from t0 (new value).
  const tint = (r, t0, parent, op = 0.5) => WB.fill(r[0] + 4, r[1] + 4, r[2] - 8, r[3] - 8, t0, 0.4, 'var(--tint)', { opacity: op, parent });

  function hourglass(cx, cy, h, t0, o = {}) {
    const w = h * 0.62, d = o.d == null ? 1 : o.d;
    WB.line(cx - w - 8, cy - h, cx + w + 8, cy - h, t0, 0.2 * d, P(o));
    WB.line(cx - w - 8, cy + h, cx + w + 8, cy + h, t0 + 0.1 * d, 0.2 * d, P(o));
    WB.poly([[cx - w, cy - h], [cx - 6, cy - 4], [cx - 6, cy + 4], [cx - w, cy + h]], t0 + 0.2 * d, 0.35 * d, P(o, { amp: 0.8 }));
    WB.poly([[cx + w, cy - h], [cx + 6, cy - 4], [cx + 6, cy + 4], [cx + w, cy + h]], t0 + 0.25 * d, 0.35 * d, P(o, { amp: 0.8 }));
    const g = o.parent || WB.group();
    const top = document.createElementNS(NS, 'path'), bot = document.createElementNS(NS, 'path');
    [top, bot].forEach((p) => { p.setAttribute('fill', 'var(--tint)'); p.style.opacity = 0; g.insertBefore(p, g.firstChild); });
    const at0 = t0 + 0.5 * d;
    return (t, f) => {
      const show = MG.prog(t, at0, 0.3);
      const a = 1 - f, hh = (h - 10) * Math.sqrt(Math.max(0.001, a)), ww = (w - 10) * Math.sqrt(Math.max(0.001, a));
      top.setAttribute('d', `M${cx - ww} ${cy - hh} L${cx + ww} ${cy - hh} L${cx} ${cy - 6} Z`);
      const b = Math.max(0.001, f), bh = (h - 10) * (1 - Math.sqrt(1 - b * 0.999));
      bot.setAttribute('d', `M${cx - (w - 8)} ${cy + h - 6} L${cx + (w - 8)} ${cy + h - 6} L${cx + (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} L${cx - (w - 8) * (1 - bh / h)} ${cy + h - 6 - bh} Z`);
      top.style.opacity = 0.55 * show * (a > 0.01 ? 1 : 0); bot.style.opacity = 0.55 * show * (f > 0.01 ? 1 : 0);
    };
  }
  function padlock(cx, cy, s, t0, o = {}) {
    const w = 80 * s, h = 62 * s, r = 24 * s;
    if (o.open) WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 22 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 22 * s} L${cx + r} ${cy - h / 2 - 34 * s}`, t0, 0.4, P(o));
    else WB.path(`M${cx - r} ${cy - h / 2} L${cx - r} ${cy - h / 2 - 16 * s} A${r} ${r} 0 0 1 ${cx + r} ${cy - h / 2 - 16 * s} L${cx + r} ${cy - h / 2}`, t0, 0.4, P(o));
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0 + 0.3, 0.35, P(o));
    WB.circle(cx, cy - 4 * s, 7 * s, t0 + 0.6, 0.15, P(o, { w: 4 })); WB.line(cx, cy + 3 * s, cx, cy + 16 * s, t0 + 0.7, 0.1, P(o, { w: 4 }));
  }
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    const pts = []; const n = 8;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = a + Math.PI / n * 0.5, c = a + Math.PI / n, d2 = c + Math.PI / n * 0.5;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(b) * r * 1.3, cy + Math.sin(b) * r * 1.3],
        [cx + Math.cos(c) * r * 1.3, cy + Math.sin(c) * r * 1.3], [cx + Math.cos(d2) * r, cy + Math.sin(d2) * r]); }
    WB.poly(pts, t0, 0.6, P(o, { closed: true, amp: 0.6 }));
    WB.circle(cx, cy, r * 0.38, t0 + 0.5, 0.2, P(o, { w: 5 }));
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  function bell(cx, cy, s, t0, o = {}) {
    const X = (v) => cx + v * s, Y = (v) => cy + v * s;
    WB.path(`M${X(-60)} ${Y(50)} L${X(-46)} ${Y(30)} L${X(-44)} ${Y(-14)} C${X(-44)} ${Y(-70)} ${X(44)} ${Y(-70)} ${X(44)} ${Y(-14)} L${X(46)} ${Y(30)} L${X(60)} ${Y(50)} Z`, t0, 0.6, P(o));
    WB.circle(X(0), Y(64), 12 * s, t0 + 0.5, 0.2, P(o, { w: 5 }));
    WB.line(X(0), Y(-56), X(0), Y(-70), t0 + 0.6, 0.12, P(o, { w: 5 }));
  }
  // A pencil pointing down-left, tip at (x, y).
  function pencil(x, y, s, t0, o = {}) {
    const L = 120 * s, W = 22 * s, a = -Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const tipL = 30 * s, b = [x + ux * tipL, y + uy * tipL];
    const c1 = [b[0] + nx * W / 2, b[1] + ny * W / 2], c2 = [b[0] - nx * W / 2, b[1] - ny * W / 2];
    const e1 = [c1[0] + ux * L, c1[1] + uy * L], e2 = [c2[0] + ux * L, c2[1] + uy * L];
    WB.poly([[x, y], c1, e1, e2, c2, [x, y]], t0, 0.45, P(o, { amp: 0.6 }));
    WB.line(c1[0], c1[1], c2[0], c2[1], t0 + 0.4, 0.1, P(o, { w: 4, amp: 0.3 }));
  }
  // A waste bin, top centre (cx, y), width w.
  function bin(cx, y, w, t0, o = {}) {
    const h = w * 1.1;
    WB.line(cx - w / 2 - 10, y, cx + w / 2 + 10, y, t0, 0.2, P(o));
    WB.poly([[cx - w / 2, y], [cx - w * 0.4, y + h], [cx + w * 0.4, y + h], [cx + w / 2, y]], t0 + 0.15, 0.4, P(o, { amp: 0.8 }));
    [-0.18, 0, 0.18].forEach((f, k) => WB.line(cx + f * w, y + h * 0.2, cx + f * w * 0.85, y + h * 0.85, t0 + 0.45 + k * 0.06, 0.12, P(o, { w: 4 })));
  }
  // A circular "restart" arrow, centre (cx, cy), radius r.
  function restart(cx, cy, r, t0, o = {}) {
    const pts = [...Array(15)].map((_, k) => { const a = -0.3 + (k / 14) * Math.PI * 1.6; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.6), t0, 0.5, P(o));
    const [ex, ey] = pts[pts.length - 1], a = -0.3 + Math.PI * 1.6 + Math.PI / 2;
    WB.poly([[ex - 18 * Math.cos(a - 0.6), ey - 18 * Math.sin(a - 0.6)], [ex, ey], [ex - 18 * Math.cos(a + 0.6), ey - 18 * Math.sin(a + 0.6)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // An office building: base centre (cx, y), width w (copied from Lesson 4.1).
  function office(cx, y, w, t0, o = {}) {
    const h = w * 1.25, x = cx - w / 2;
    WB.rect(x, y - h, w, h, t0, 0.45, P(o));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
      WB.rect(x + w * (0.2 + c * 0.38), y - h + h * (0.12 + r * 0.24), w * 0.22, h * 0.13, t0 + 0.35 + (r * 2 + c) * 0.04, 0.12, P(o, { w: 3, amp: 0.4 }));
    WB.rect(cx - w * 0.12, y - h * 0.2, w * 0.24, h * 0.2, t0 + 0.6, 0.15, P(o, { w: 3, amp: 0.4 }));
  }
  // A stick person (smaller default).
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A tick and a cross.
  const tick = (x, y, t0, o = {}) => DRAW.tick(x, y, t0, o);
  const cross = (x, y, s, t0, o = {}) => DRAW.cross(x, y, s, t0, o);
  // An "=" or "≠" sign drawn with strokes, centre (cx, cy).
  function equals(cx, cy, s, t0, o = {}) {
    WB.line(cx - 30 * s, cy - 14 * s, cx + 30 * s, cy - 14 * s, t0, 0.15, P(o, { w: o.w || 7 }));
    WB.line(cx - 30 * s, cy + 14 * s, cx + 30 * s, cy + 14 * s, t0 + 0.12, 0.15, P(o, { w: o.w || 7 }));
    if (o.not) WB.line(cx + 16 * s, cy - 34 * s, cx - 16 * s, cy + 34 * s, t0 + 0.25, 0.15, P(o, { w: o.w || 7 }));
  }

  // ---- thread 1: the library board ----
  const LIB = { ex: 230, ey: 760, desk: [580, 640, 420, 130], lx: 790, card: [596, 562, 126, 72], box: [870, 590, 110, 50],
    sh: [1380, 250, 360, 520], book: [1522, 466, 44, 134] };
  // Draws parts at times at.editor, at.desk (desk + librarian + card), at.shelves. o.d scales speeds (small = quick).
  // Returns label elements.
  function library(at, o = {}) {
    const d = o.d || 1, q = (e = {}) => P(o, e), els = [], L = LIB;
    if (at.desk != null) { const t = at.desk, [x, y, w, h] = L.desk;
      WB.line(x - 30, y, x + w + 30, y, t, 0.35 * d, q({ w: 7 }));
      WB.rect(x, y, w, h, t + 0.2 * d, 0.45 * d, q({ w: 6 }));
      els.push(WB.text('desk', x + w / 2, y + 36, t + 0.4 * d, { align: 'center', size: 44, color: mu, dur: 0.3 * d }));
      // the librarian behind the desk: head, body, arms
      const lt = at.lib != null ? at.lib : t + 0.3 * d, cx = L.lx;
      WB.circle(cx, 470, 28, lt, 0.3 * d, q({ w: 7 }));
      WB.line(cx, 498, cx, y - 4, lt + 0.25 * d, 0.2 * d, q({ w: 7 }));
      WB.poly([[cx - 44, y - 34], [cx, 540], [cx + 44, y - 34]], lt + 0.4 * d, 0.25 * d, q({ w: 7, amp: 0.6 }));
      if (o.libLabel !== false) els.push(WB.text('librarian', cx, 376, lt + 0.3 * d, { align: 'center', size: 40, dur: 0.35 * d }));
      // her card and a card box
      const ct = at.card != null ? at.card : t + 0.6 * d;
      if (o.card !== false) card(...L.card, ct, q({ d }));
      const [bx, by, bw, bh] = L.box;
      [0, 1, 2].forEach((k) => WB.rect(bx + 14 + k * 26, by - 26 + k * 6, 56, 40, ct + 0.15 * d + k * 0.06 * d, 0.15 * d, q({ w: 4, amp: 0.4 })));
      const br = WB.rect(bx, by, bw, bh, ct + 0.35 * d, 0.25 * d, q({ w: 6 })); br.setAttribute('fill', 'var(--ground)');
    }
    if (at.shelves != null) { const t = at.shelves, [x, y, w, h] = L.sh;
      WB.rect(x, y, w, h, t, 0.5 * d, q({ w: 7 }));
      [420, 600].forEach((yy, k) => WB.line(x, yy, x + w, yy, t + (0.3 + k * 0.08) * d, 0.2 * d, q({ w: 6 })));
      const rows = [[420, [40, 36, 46, 38, 44, 40, 34]], [600, [42, 38, 0, 40, 46, 36, 40]], [770, [36, 44, 40, 42, 38, 46, 36]]];
      rows.forEach(([bot, ws], r) => { let bx = x + 18;
        ws.forEach((bw, k) => { const real = bw || L.book[2], hh = [130, 118, 142, 124, 136, 112, 128][(k + r * 3) % 7];
          const H = r === 1 && k === 2 ? L.book[3] : hh;
          WB.rect(bx, bot - H, real, H, t + (0.45 + r * 0.12 + k * 0.03) * d, 0.12 * d, q({ w: 4, amp: 0.5 }));
          bx += real + 6; }); });
      els.push(WB.text('shelves', x + w / 2, y + h + 12, t + 0.5 * d, { align: 'center', size: 44, color: mu, dur: 0.3 * d }));
    }
    if (at.editor != null) { const t = at.editor;
      DRAW.person(L.ex, L.ey, t, q({ s: 1, w: 7 }));
      els.push(WB.text('editor', L.ex, L.ey + 14, t + 0.4 * d, { align: 'center', size: 44, dur: 0.3 * d }));
    }
    return els;
  }
  // The editor's new answer: a card in his hand with a pencil; tinted from tTint (o.d scales speeds).
  LIB.C = [292, 600, 110, 70];
  function newCard(t0, tTint, o = {}) {
    const d = o.d || 1, C = LIB.C;
    card(...C, t0, P(o, { d }));
    pencil(372, 640, 0.75, t0 + 0.2 * d, P(o, { w: 5 }));
    [0, 1, 2].forEach((k) => WB.path(`M${C[0] + 18} ${C[1] + 22 + k * 15} q12 -8 22 0 t22 0 t22 0`, t0 + (0.6 + k * 0.2) * d, 0.25 * d, P(o, { w: 3, color: mu })));
    return tint(C, tTint, o.parent);
  }
  // Where the editor's hand, the desk card and the book are (for moving cards).
  LIB.hand = [300, 650]; LIB.cardC = [LIB.card[0] + LIB.card[2] / 2, LIB.card[1] + LIB.card[3] / 2]; LIB.bookC = [LIB.book[0] + 22, LIB.book[1] + 67];

  // ---- thread 2: the write-through board ----
  const TB = { app: [140, 330, 230, 150], cache: [770, 300, 320, 200], cc: [855, 360, 150, 90], db: [1610, 320, 230, 170], dc: [1550, 384, 120, 76],
    a1: [392, 400, 756, 400], a2: [1106, 400, 1484, 400], ok: [1500, 610, 300, 610] };
  TB.appC = [255, 405]; TB.ccC = [930, 405]; TB.dcC = [1610, 422];
  // Draws app, cache and database at at.app, at.cache, at.db. o.sub adds the library names under them (muted).
  // Returns label elements.
  function board(at, o = {}) {
    const d = o.d || 1, q = (e = {}) => P(o, e), els = [], B = TB;
    if (at.app != null) { const [x, y, w, h] = B.app; DRAW.laptop(x, y, w, h, at.app, q({ w: 6 }));
      els.push(WB.text(o.appLabel || 'app', x + w / 2, y + h + 40, at.app + 0.4 * d, { align: 'center', size: 44, dur: 0.3 * d })); }
    if (at.cache != null) { const [x, y, w, h] = B.cache, t = at.cache; WB.rect(x, y, w, h, t, 0.45 * d, q({ w: 7 }));
      els.push(WB.text('cache', x + w / 2, y - 66, t + 0.3 * d, { align: 'center', size: 48, dur: 0.3 * d }));
      if (o.card !== false) card(...B.cc, t + 0.4 * d, q({ d }));
      if (o.sub) els.push(WB.text('the desk', x + w / 2, y + h + 14, (o.subAt || t) + 0.5, { align: 'center', size: 38, color: mu })); }
    if (at.db != null) { const t = at.db, [cx, y, w, h] = B.db; DRAW.db(cx, y, w, h, t, q({ w: 7 }));
      els.push(WB.text('database', cx, y + h + 44, t + 0.5 * d, { align: 'center', size: 44, dur: 0.35 * d }));
      if (o.card !== false) card(...B.dc, t + 0.5 * d, q({ d }));
      if (o.sub) els.push(WB.text('the shelves', cx, y + h + 104, (o.subAt2 || t) + 0.6, { align: 'center', size: 38, color: mu })); }
    return els;
  }

  window.SC = { from, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, cardTok, place, travel, card, tint, hourglass, padlock,
    bubble, warn, office, gear, eye, bell, pencil, bin, restart, person, tick, cross, equals, LIB, library, newCard, TB, board, mu, P };
})();
