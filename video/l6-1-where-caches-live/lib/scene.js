// Project-only drawings for Lesson 6.1 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads:
// - the library board (s01-s07): the person asking on the left, the librarian behind her desk with answer cards
//   on it, the shelves on the right (the originals). The card is the cache entry throughout.
// - the small stack of cards = "a cache" (s04, s06, s08-s14, s16, s22).
// - the layer board (s08-s14): a person, then browser, CDN, web server, application, database along one line,
//   a card stack under each station.
// - the three pipeline items (s15-s19): embedding (bars), search results (magnifier + list), answer (bubble).
// fader, idx, dashLine, dashRect, glow, dot, lock, fingerprint, gear, ram, bolt, warn: copied from Lesson 5.5;
// hourglass, coin, arc, arcAt, token, place: copied from Lesson 4.1.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading (and moving) groups: SVG group + HTML labels share one opacity and one offset.
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], mv: [], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => ([].concat(el || []).forEach((e) => e && els.push(e)), el),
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

  // ---- dashes, arcs, tokens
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
  // A curved arrow (quadratic) bulging by `bend` (negative = up). o.dash draws it dashed.
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    let el;
    if (o.dash) { const n = 14; for (let k = 0; k < n; k += 1) { if (k % 2) continue;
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
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 14, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  const at = (el, x, y, op = 1) => { el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1)); el.style.opacity = op; };
  // A small moving card (filled, with two lines) the scene places with place(). s scales (1 = 64 x 40).
  function chip(parent, s = 1, color = 'var(--ink)') {
    const g = document.createElementNS(NS, 'g'), r = document.createElementNS(NS, 'rect');
    Object.entries({ x: -32 * s, y: -20 * s, width: 64 * s, height: 40 * s, rx: 4, fill: 'var(--ground)', stroke: color, 'stroke-width': 4 }).forEach(([k, v]) => r.setAttribute(k, v));
    g.appendChild(r);
    [-6, 6].forEach((y, k) => { const l = document.createElementNS(NS, 'line');
      Object.entries({ x1: -20 * s, x2: (k ? 8 : 20) * s, y1: y * s, y2: y * s, stroke: mu, 'stroke-width': 3, 'stroke-linecap': 'round' }).forEach(([a, v]) => l.setAttribute(a, v)); g.appendChild(l); });
    g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  const place = (g, x, y, op = 1, rot = 0) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`); g.style.opacity = op; };

  // ---- small pictures
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  function lock(cx, y, t0, o = {}, s = 1) {
    const a = 30 * s, b = 50 * s, h = 64 * s;
    WB.path(`M${cx - a} ${y} L${cx - a} ${y - 16 * s} A${a} ${a} 0 0 1 ${cx + a} ${y - 16 * s} L${cx + a} ${y}`, t0, 0.35, P(o));
    WB.rect(cx - b, y, 2 * b, h, t0 + 0.25, 0.35, P(o)); WB.circle(cx, y + h * 0.42, 7 * s, t0 + 0.55, 0.15, P(o, { w: 4 }));
  }
  function fingerprint(cx, cy, r, t0, o = {}) {
    WB.path(`M${cx - r} ${cy + r * 0.6} Q${cx - r * 1.05} ${cy - r} ${cx} ${cy - r} Q${cx + r * 1.05} ${cy - r} ${cx + r} ${cy + r * 0.6}`, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.path(`M${cx - r * 0.66} ${cy + r * 0.9} Q${cx - r * 0.7} ${cy - r * 0.62} ${cx} ${cy - r * 0.62} Q${cx + r * 0.7} ${cy - r * 0.62} ${cx + r * 0.66} ${cy + r * 0.7}`, t0 + 0.2, 0.3, P(o, { w: o.w || 5 }));
    WB.path(`M${cx - r * 0.32} ${cy + r} Q${cx - r * 0.36} ${cy - r * 0.26} ${cx} ${cy - r * 0.26} Q${cx + r * 0.36} ${cy - r * 0.26} ${cx + r * 0.32} ${cy + r * 0.9}`, t0 + 0.4, 0.25, P(o, { w: o.w || 5 }));
    WB.line(cx, cy + 4, cx, cy + r * 0.8, t0 + 0.55, 0.15, P(o, { w: o.w || 5 }));
  }
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o)); WB.circle(cx, cy, r * 0.35, t0 + 0.3, 0.2, P(o, { w: 5 }));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r + r * 0.4), cy + Math.sin(a) * (r + r * 0.4), t0 + 0.4 + k * 0.03, 0.08, P(o, { w: o.tw || 9 })); }
  }
  function ram(cx, cy, s, t0, o = {}) {
    const w = 220 * s, h = 70 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.4, P(o));
    [0, 1, 2, 3].forEach((k) => WB.rect(cx - w / 2 + 18 * s + k * 50 * s, cy - h / 2 + 12 * s, 34 * s, 28 * s, t0 + 0.3 + k * 0.06, 0.15, P(o, { w: 4 })));
    for (let k = 0; k < 9; k++) WB.line(cx - w / 2 + 20 * s + k * 22 * s, cy + h / 2 - 4, cx - w / 2 + 20 * s + k * 22 * s, cy + h / 2 + 12, t0 + 0.5 + k * 0.02, 0.06, P(o, { w: 3 }));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const q = (dx, dy) => [cx + dx * s, cy + dy * s];
    WB.poly([q(14, -80), q(-36, 6), q(4, 6), q(-14, 80), q(40, -14), q(0, -14), q(14, -80)], t0, 0.45, P(o, { amp: 0.6 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - Math.max(34, Math.round(r * 1.2)) * 0.62, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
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
  // A clock face whose hand group is returned (rotate it about (cx, cy)).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    WB.line(cx, cy, cx + r * 0.45, cy, t0 + 0.4, 0.15, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.3, 0.15, { w: 5, parent: g, color: o.color });
    return g;
  }
  // A speech bubble, tail at the lower left (o.tx moves the tail's base, 0..1).
  function bubble(x, y, w, h, t0, o = {}) {
    const tx = o.tx || 0.3;
    WB.poly([[x, y], [x + w, y], [x + w, y + h], [x + tx * w + 30, y + h], [x + tx * w - 10, y + h + 38], [x + tx * w, y + h], [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 0.8 }));
  }
  function tick(x, y, t0, o = {}) { return WB.poly([[x, y], [x + 14, y + 18], [x + 40, y - 20]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 })); }
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }
  // A tag (key label): pointed left end and a hole.
  function tag(x, y, w, h, t0, o = {}) {
    WB.poly([[x, y + h / 2], [x + 26, y], [x + w, y], [x + w, y + h], [x + 26, y + h]], t0, o.dur || 0.4, P(o, { w: o.w || 5, closed: true, amp: 0.8 }));
    WB.circle(x + 22, y + h / 2, 6, t0 + 0.35, 0.12, P(o, { w: 4 }));
  }

  // A circular arrow (refresh / loop) around (cx, cy), radius r.
  function loop(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = 4.6, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    WB.path(WB.roughD(pts, 0.6), t0, 0.6, P(o, { w: o.w || 5 }));
    const [ex, ey] = pts[20], ang = a1 + Math.PI / 2, L = o.hl || 16;
    WB.poly([[ex - L * Math.cos(ang - 0.45), ey - L * Math.sin(ang - 0.45)], [ex, ey], [ex - L * Math.cos(ang + 0.45), ey - L * Math.sin(ang + 0.45)]], t0 + 0.6, 0.15, P(o, { w: o.w || 5, amp: 0.3 }));
  }

  // ---- the answer card (a cache entry): w x h, label written on it, a rule under it. Returns the label.
  function card(x, y, w, h, label, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, o.dur || 0.4, P(o, { w: o.w || 5, amp: 0.8 }));
    if (o.opaque !== false) r.setAttribute('fill', 'var(--ground)');
    if (label == null) { [0.4, 0.62].forEach((f, k) => WB.line(x + w * 0.16, y + h * f, x + w * (k ? 0.6 : 0.84), y + h * f, t0 + 0.3 + k * 0.08, 0.15, P(o, { w: 3, color: mu }))); return null; }
    const size = o.size || 38;
    WB.line(x + 16, y + h * 0.74, x + w - 16, y + h * 0.74, t0 + 0.3, 0.2, P(o, { w: 3, color: mu, amp: 0.6 }));
    return WB.text(label, x + w / 2, y + h * 0.36 - size * 0.62, t0 + 0.25, { align: 'center', size, color: o.lc });
  }
  // The cache symbol: a small stack of three cards (front card at (x, y), w x h).
  function stack(x, y, t0, o = {}) {
    const w = o.cw || 120, h = o.ch || 76;
    for (let k = 2; k >= 0; k--) card(x + k * 14, y - k * 12, w, h, null, t0 + (2 - k) * 0.12, P(o, { w: o.w || 4, dur: 0.3 }));
  }
  // A bookcase: frame, shelves, book spines. Returns the spine rects [[x, y, w, h]...] for picking a book.
  function shelves(x, y, w, h, t0, o = {}) {
    const sp = o.sp || 1, rows = o.rows || 4, rh = h / rows, books = [];
    WB.rect(x, y, w, h, t0, 0.5 * sp, P(o, { w: o.w || 7 }));
    for (let r = 1; r < rows; r++) WB.line(x, y + r * rh, x + w, y + r * rh, t0 + (0.3 + r * 0.06) * sp, 0.2 * sp, P(o, { w: 5 }));
    const R = MG.rng(o.seed || 5);
    for (let r = 0; r < rows; r++) { let bx = x + 14; let k = 0;
      while (bx < x + w - 50) { const bw = 26 + Math.floor(R() * 22), bh = rh * (0.58 + R() * 0.3);
        if (R() < 0.12 && bx > x + 30) { bx += 22; continue; }
        books.push([bx, y + (r + 1) * rh - bh - 4, bw, bh]);
        WB.rect(bx, y + (r + 1) * rh - bh - 4, bw, bh, t0 + (0.5 + r * 0.12 + k * 0.025) * sp, 0.12 * sp, P(o, { w: 3, amp: 0.4, color: o.bc || mu }));
        bx += bw + 6; k++; } }
    return books;
  }

  // ---- the library board
  const LIB = { ax: 400, ay: 790, lx: 720, ly: 640, desk: [560, 600, 680, 180], shelf: [1450, 230, 380, 560],
    cards: [[800, 492], [1020, 492]], cw: 190, ch: 104, labels: ['holiday', 'password'] };
  // at: { desk, lib, shelf, asker, cards } (times; any may be missing). sp speeds the drawing (for cut redraws).
  // Returns { els, books }.
  function library(at, o = {}) {
    const B = LIB, els = [], sp = o.sp || 1, q = (e = {}) => P(o, e), g = o.parent;
    let books = [];
    if (at.shelf != null) books = shelves(...B.shelf, at.shelf, q({ sp, seed: 7 }));
    if (at.lib != null) DRAW.person(B.lx, B.ly, at.lib, q({ s: 1, w: 7 }));
    if (at.desk != null) { const [x, y, w, h] = B.desk;
      const f = WB.rect(x, y, w, h, at.desk, 0.5 * sp, q({ w: 7 })); f.setAttribute('fill', 'var(--ground)');
      WB.line(x - 24, y, x + w + 24, y, at.desk + 0.3 * sp, 0.25 * sp, q({ w: 9 }));
      WB.line(x + 40, y + 60, x + w - 40, y + 60, at.desk + 0.45 * sp, 0.25 * sp, q({ w: 4, color: mu })); }
    if (at.asker != null) DRAW.person(B.ax, B.ay, at.asker, q({ s: 1, w: 7 }));
    if (at.cards != null) B.cards.forEach(([x, y], k) => els.push(card(x, y, B.cw, B.ch, B.labels[k], at.cards + k * 0.3 * sp, q({ size: 38, dur: 0.4 * sp }))));
    return { els, books };
  }

  // ---- the layer board: a person, then five stations along one line, a card stack under each.
  const LB = { y: 470, px: 150, cx: [420, 760, 1100, 1440, 1760], ly: 568, sy: 690,
    names: ['browser', 'CDN', 'web server', 'application', 'database'] };
  function station(k, t0, o = {}) {
    const cx = LB.cx[k], y = LB.y, q = (e = {}) => P(o, e), sp = o.sp || 1;
    if (k === 0) { WB.rect(cx - 100, y - 70, 200, 140, t0, 0.45 * sp, q({ w: 6 }));
      WB.line(cx - 100, y - 36, cx + 100, y - 36, t0 + 0.3 * sp, 0.15 * sp, q({ w: 4 }));
      [0, 1, 2].forEach((j) => WB.circle(cx - 80 + j * 18, y - 53, 5, t0 + (0.35 + j * 0.04) * sp, 0.08, q({ w: 3 })));
      WB.line(cx - 70, y, cx + 50, y, t0 + 0.45 * sp, 0.12 * sp, q({ w: 3, color: mu })); WB.line(cx - 70, y + 30, cx + 20, y + 30, t0 + 0.5 * sp, 0.12 * sp, q({ w: 3, color: mu })); }
    if (k === 1) DRAW.cloud(cx, y + 6, t0, q({ r: 1.75, w: 6 }));
    if (k === 2) { DRAW.server(cx - 100, y - 65, 200, 130, t0, q({ w: 6 })); }
    if (k === 3) { WB.rect(cx - 100, y - 70, 200, 140, t0, 0.45 * sp, q({ w: 6 })); gear(cx, y, 28, t0 + 0.3 * sp, q({ w: 5, tw: 8 })); }
    if (k === 4) DRAW.db(cx, y - 52, 160, 100, t0, q({ w: 6 }));
    return WB.text(LB.names[k], cx, LB.ly, t0 + 0.3 * sp, { align: 'center', size: o.size || 40, color: o.lc });
  }
  // at: { person, line, st: [t0..t4], stacks: [t0..t4] }. G: a fader group per station is up to the scene.
  // Returns { person: G, st: [G...], links: G } built from a fader F.
  function layers(F, at, o = {}) {
    const sp = o.sp || 1, R = { st: [], stk: [] };
    R.person = F.group(); if (at.person != null) person(LB.px, LB.y + 90, at.person, R.person.o({ s: 0.8, w: 6 }));
    R.links = F.group();
    const xs = [[194, 314], [526, 660], [866, 994], [1206, 1334], [1546, 1674]];
    if (at.line != null) xs.forEach(([a, b], k) => WB.arrow(a, LB.y, b, LB.y, at.line + k * 0.15 * sp, 0.25 * sp, R.links.o({ w: 5, head: 16 })));
    LB.cx.forEach((cx, k) => {
      const G = F.group(); R.st.push(G);
      if (at.st && at.st[k] != null) { WB.seed(900 + k * 17); G.k(station(k, at.st[k], G.o({ sp, lc: o.lc }))); }
      const S = F.group(); R.stk.push(S);
      if (at.stacks && at.stacks[k] != null) { WB.seed(950 + k * 13); stack(cx - 70, LB.sy, at.stacks[k], S.o({ sp })); }
    });
    WB.seed(o.seed || 3);
    return R;
  }

  // The whole layer board redrawn quickly (for cuts), with focus(k, t) dimming every other station and stack.
  function board(F, t0 = 0, o = {}) {
    const sp = o.sp || 0.4;
    const L = layers(F, { person: t0, line: t0 + 0.1, st: [0, 1, 2, 3, 4].map((k) => t0 + k * 0.06) }, { sp });
    const S = layers(F, { stacks: [0, 1, 2, 3, 4].map((k) => t0 + 0.2 + k * 0.06) }, { sp });
    L.stk = S.stk;
    L.focus = (k, t, to = 0.3) => [0, 1, 2, 3, 4].forEach((j) => { if (j !== k) { L.st[j].then(t, to); L.stk[j].then(t, to); } });
    return L;
  }

  // ---- the three pipeline items
  // An embedding: a row of bars in brackets, centre (cx, cy), s scales (1 = 200 x 110).
  function vec(cx, cy, s, t0, o = {}) {
    const H = [0.6, 0.9, 0.35, 0.75, 0.5], w = 200 * s, h = 110 * s;
    WB.path(`M${cx - w / 2 + 14} ${cy - h / 2} L${cx - w / 2} ${cy - h / 2} L${cx - w / 2} ${cy + h / 2} L${cx - w / 2 + 14} ${cy + h / 2}`, t0, 0.25, P(o, { w: o.w || 5 }));
    WB.path(`M${cx + w / 2 - 14} ${cy - h / 2} L${cx + w / 2} ${cy - h / 2} L${cx + w / 2} ${cy + h / 2} L${cx + w / 2 - 14} ${cy + h / 2}`, t0 + 0.1, 0.25, P(o, { w: o.w || 5 }));
    H.forEach((f, k) => { const x = cx - w / 2 + 36 * s + k * 32 * s;
      WB.line(x, cy + h / 2 - 12 * s, x, cy + h / 2 - 12 * s - f * (h - 24 * s), t0 + 0.25 + k * 0.07, 0.15, P(o, { w: o.bw || 8 })); });
  }
  // Search results: a list (three rows with bullets) and a magnifier on its corner. Box w x h at (x, y).
  function results(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 5 }));
    [0, 1, 2].forEach((k) => { const yy = y + h * (0.26 + k * 0.24);
      WB.circle(x + w * 0.16, yy, 5, t0 + 0.3 + k * 0.08, 0.1, P(o, { w: 4 }));
      WB.line(x + w * 0.27, yy, x + w * (k === 2 ? 0.6 : 0.84), yy, t0 + 0.32 + k * 0.08, 0.15, P(o, { w: 4, color: o.lc || mu })); });
    const r = Math.min(w, h) * 0.22, cx = x + w * 0.92, cy = y + h * 0.88;
    WB.circle(cx, cy, r, t0 + 0.5, 0.3, P(o, { w: o.w || 6 })); WB.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.5, cy + r * 1.5, t0 + 0.75, 0.15, P(o, { w: (o.w || 6) + 2 }));
  }
  // An answer: a speech bubble with text lines.
  function answer(x, y, w, h, t0, o = {}) {
    bubble(x, y, w, h, t0, P(o, { w: o.w || 6, tx: o.tx || 0.75 }));
    [0, 1, 2].forEach((k) => WB.line(x + w * 0.14, y + h * (0.3 + k * 0.2), x + w * (k === 2 ? 0.55 : 0.86), y + h * (0.3 + k * 0.2), t0 + 0.4 + k * 0.08, 0.15, P(o, { w: 4, color: o.lc || mu })));
  }
  // A badge (who is asking): a card with a head-and-shoulders mark. Centre (cx, cy), s scales (1 = 70 x 50).
  function badge(cx, cy, s, t0, o = {}) {
    const w = 70 * s, h = 50 * s;
    WB.rect(cx - w / 2, cy - h / 2, w, h, t0, 0.3, P(o, { w: o.w || 4 }));
    WB.circle(cx - w * 0.22, cy - h * 0.08, h * 0.16, t0 + 0.2, 0.12, P(o, { w: 3 }));
    WB.path(`M${cx - w * 0.38} ${cy + h * 0.32} Q${cx - w * 0.22} ${cy + h * 0.02} ${cx - w * 0.06} ${cy + h * 0.32}`, t0 + 0.28, 0.12, P(o, { w: 3 }));
    WB.line(cx + w * 0.06, cy - h * 0.1, cx + w * 0.36, cy - h * 0.1, t0 + 0.3, 0.1, P(o, { w: 3, color: mu }));
    WB.line(cx + w * 0.06, cy + h * 0.14, cx + w * 0.26, cy + h * 0.14, t0 + 0.34, 0.1, P(o, { w: 3, color: mu }));
  }

  window.SC = { fader, idx, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, at, chip, place, person, lock, fingerprint, gear, ram, bolt,
    warn, coin, hourglass, clock, bubble, tick, cross, tag, loop, card, stack, shelves, LIB, library, LB, station, layers, board, vec, results, answer, badge, mu, P };
})();
