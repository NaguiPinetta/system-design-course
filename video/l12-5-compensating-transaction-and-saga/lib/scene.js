// Project-only drawings for Lesson 12.5 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Part 1 (SC) copied from Lesson 10.4's lib/scene.js: fader, shift, dashes, arcs, glow, place, track, again, clock,
// hourglass, padlock, shield, bolt, eye, grid, bubble, coin, music note. Part 2 (S5) is this lesson's own:
// booking cards (train, hotel, concert), envelope, flag, step and undo boxes, and the removal board.
// Visual threads: the three booking cards (s01-s02); step box with a dashed arrow back to its undo box (s03,
// s06-s10, s12-s19, s22-s23); the saga row compensable | pivot | retryable (s08-s10, cuts); the removal board:
// five places along the bottom, six steps above them, undo boxes for steps one and two, the owner and the old
// wiki top right (s12-s19, cuts).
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
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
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
  function dashArc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const n = o.n || 16;
    for (let k = 0; k < n; k++) {
      const [ax, ay] = arcAt(x1, y1, x2, y2, bend, k / n), [bx, by] = arcAt(x1, y1, x2, y2, bend, (k + 0.6) / n);
      WB.line(ax, ay, bx, by, t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.4 }));
    }
    const [ex, ey] = arcAt(x1, y1, x2, y2, bend, 0.97), a = Math.atan2(y2 - ey, x2 - ex), L = o.hl || 18;
    WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { amp: 0.4 }));
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  const place = (g, x, y, op = 1, s = 1) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${s !== 1 ? ` scale(${s.toFixed(3)})` : ''}`); g.style.opacity = op; };
  // Keyframed placement: keys [[t, x, y, op, s?], ...]; eased between keys; held before the first and after the last.
  function track(g, keys, t, e = 'inOutCubic') {
    let k = keys.findIndex((q) => q[0] > t);
    let v;
    if (k === 0) v = keys[0]; else if (k < 0) v = keys[keys.length - 1];
    else { const a = keys[k - 1], b = keys[k], p = MG.prog(t, a[0], b[0] - a[0], e); v = a.map((x, i) => (i === 0 ? t : (x == null ? 1 : x) + ((b[i] == null ? 1 : b[i]) - (x == null ? 1 : x)) * p)); }
    place(g, v[1], v[2], v[3] == null ? 1 : v[3], v[4] == null ? 1 : v[4]);
  }
  // A token: filled dot (SVG group, hidden until placed).
  function token(parent, r = 16, color = 'var(--accent)') {
    const g = document.createElementNS(NS, 'g'), c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', r); c.setAttribute('fill', color); g.appendChild(c); g.style.opacity = 0; (parent || WB.group()).appendChild(g); return g;
  }
  // A circular "again" arrow (retry), centre (cx, cy), radius r. o.parent to spin it.
  function again(cx, cy, r, t0, o = {}) {
    const a0 = -0.3, a1 = 4.9, pts = [...Array(25)].map((_, k) => { const a = a0 + (a1 - a0) * k / 24; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    WB.path(WB.roughD(pts, 0.8), t0, 0.5, P(o));
    const [ex, ey] = pts[24], a = a1 + Math.PI / 2, L = o.hl || 18;
    WB.poly([[ex - L * Math.cos(a - 0.5), ey - L * Math.sin(a - 0.5)], [ex, ey], [ex - L * Math.cos(a + 0.5), ey - L * Math.sin(a + 0.5)]], t0 + 0.5, 0.15, P(o, { amp: 0.4 }));
  }
  // A clock whose hand the scene turns: returns the hand group (rotate about cx, cy).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.7, t0 + 0.35, 0.2, { w: 5, parent: g, color: o.color });
    WB.circle(cx, cy, 4, t0 + 0.4, 0.1, P(o, { w: 5 }));
    return g;
  }
  const spin = (g, cx, cy, deg) => g.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  function hourglass(cx, cy0, s, t0, o = {}) {
    WB.poly([[cx - 34 * s, cy0 - 50 * s], [cx + 34 * s, cy0 - 50 * s], [cx - 34 * s, cy0 + 50 * s], [cx + 34 * s, cy0 + 50 * s], [cx - 34 * s, cy0 - 50 * s]], t0, 0.6, P(o, { amp: 0.8 }));
    WB.line(cx - 14 * s, cy0 + 42 * s, cx + 14 * s, cy0 + 42 * s, t0 + 0.6, 0.15, P(o, { w: 7 }));
  }
  // A padlock: body top-left at (x - 30s, y).
  function lock(x, y, s, t0, o = {}) {
    WB.rect(x - 30 * s, y, 60 * s, 46 * s, t0, 0.3, P(o));
    WB.path(`M${x - 18 * s} ${y} L${x - 18 * s} ${y - 16 * s} A${18 * s} ${18 * s} 0 0 1 ${x + 18 * s} ${y - 16 * s} L${x + 18 * s} ${y}`, t0 + 0.25, 0.3, P(o));
  }
  function bolt(cx, cy, s, t0, o = {}) {
    const p = (x, y) => [cx + x * s, cy + y * s];
    WB.poly([p(12, -55), p(-26, 6), p(2, 6), p(-14, 55), p(28, -10), p(0, -10), p(12, -55)], t0, o.dur || 0.4, P(o, { closed: false, amp: 0.6, w: o.w || 6 }));
  }
  function shield(cx, cy, s, t0, o = {}) {
    const p = (dx, dy) => `${cx + dx * s} ${cy + dy * s}`;
    WB.path(`M${p(0, -45)} Q${p(20, -32)} ${p(38, -34)} L${p(38, 0)} Q${p(36, 30)} ${p(0, 46)} Q${p(-36, 30)} ${p(-38, 0)} L${p(-38, -34)} Q${p(-20, -32)} ${p(0, -45)}`, t0, 0.5, P(o));
  }
  function eye(cx, cy, w, t0, o = {}) {
    const h = w * 0.36;
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy - h * 1.4} ${cx + w / 2} ${cy}`, t0, 0.35, P(o));
    WB.path(`M${cx - w / 2} ${cy} Q${cx} ${cy + h * 1.4} ${cx + w / 2} ${cy}`, t0 + 0.25, 0.35, P(o));
    WB.circle(cx, cy, h * 0.55, t0 + 0.5, 0.3, P(o));
  }
  // A table: outer frame, header line, column and row lines. cols = widths.
  function grid(x, y, cols, rh, nRows, t0, o = {}) {
    const W = cols.reduce((a, b) => a + b, 0), H = rh * (nRows + 1), d = o.d || 1;
    WB.rect(x, y, W, H, t0, 0.6 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + rh, x + W, y + rh, t0 + 0.4 * d, 0.3 * d, P(o, { w: 5 }));
    let xx = x; cols.slice(0, -1).forEach((c, i) => { xx += c; WB.line(xx, y, xx, y + H, t0 + 0.5 * d + i * 0.06 * d, 0.25 * d, P(o, { w: 3, color: mu })); });
    for (let j = 2; j <= nRows; j++) WB.line(x, y + j * rh, x + W, y + j * rh, t0 + 0.6 * d + j * 0.05 * d, 0.25 * d, P(o, { w: 3, color: mu }));
    const X = (i) => x + cols.slice(0, i).reduce((a, b) => a + b, 0);
    return { x: X, y: (j) => y + j * rh, cx: (i) => X(i) + cols[i] / 2, cy: (j) => y + j * rh + rh / 2, W, H };
  }
  // Speech bubble; o.right puts the tail at the bottom right.
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 10, y + h + 40], [x + w - 80, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  function mnote(x, y, s, t0, o = {}) {
    WB.circle(x, y, 15 * s, t0, 0.2, P(o, { ry: 11 * s, w: 5, amp: 1 }));
    WB.line(x + 14 * s, y, x + 14 * s, y - 58 * s, t0 + 0.15, 0.15, P(o, { w: 5 }));
    WB.poly([[x + 14 * s, y - 58 * s], [x + 36 * s, y - 42 * s], [x + 32 * s, y - 26 * s]], t0 + 0.28, 0.12, P(o, { w: 5, amp: 0.4 }));
  }
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }

  window.SC = { fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, dashArc, glow, place, track, token, again, clock, spin, hourglass,
    lock, bolt, shield, eye, grid, bubble, coin, mnote, tick, cross, mu, P };
})();

// ---- Part 2: this lesson's own drawings (S5)
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', P = SC.P;
  // A small train front-on-side: body with windows, two wheels. (x, y) top-left of a 160 x 90 body (s scales).
  function train(x, y, s, t0, o = {}) {
    const W = 160 * s, H = 80 * s;
    WB.poly([[x, y + H], [x, y + 16 * s], [x + 20 * s, y], [x + W, y], [x + W, y + H]], t0, 0.45, P(o, { closed: true, amp: 0.8 }));
    [0, 1, 2].forEach((k) => WB.rect(x + (24 + k * 44) * s, y + 16 * s, 30 * s, 24 * s, t0 + 0.35 + k * 0.06, 0.12, P(o, { w: 4 })));
    WB.circle(x + 36 * s, y + H + 10 * s, 12 * s, t0 + 0.5, 0.15, P(o, { w: 5 })); WB.circle(x + W - 36 * s, y + H + 10 * s, 12 * s, t0 + 0.55, 0.15, P(o, { w: 5 }));
    WB.line(x - 14 * s, y + H + 24 * s, x + W + 14 * s, y + H + 24 * s, t0 + 0.6, 0.2, P(o, { w: 4, color: mu }));
  }
  // A hotel: building with a window grid and a door. (x, y) top-left of a 120 x 130 block.
  function hotel(x, y, s, t0, o = {}) {
    const W = 120 * s, H = 130 * s;
    WB.rect(x, y, W, H, t0, 0.45, P(o));
    [0, 1].forEach((r) => [0, 1, 2].forEach((c) => WB.rect(x + (14 + c * 34) * s, y + (16 + r * 34) * s, 22 * s, 20 * s, t0 + 0.3 + (r * 3 + c) * 0.04, 0.1, P(o, { w: 4 }))));
    WB.rect(x + 46 * s, y + 92 * s, 28 * s, 38 * s, t0 + 0.6, 0.15, P(o, { w: 4 }));
  }
  // A booking card: ticket-shaped outline with notches on the sides. Returns nothing.
  function card(x, y, w, h, t0, o = {}) {
    const n = 16;
    WB.path(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h / 2 - n} A${n} ${n} 0 0 0 ${x + w} ${y + h / 2 + n} L${x + w} ${y + h} L${x} ${y + h} L${x} ${y + h / 2 + n} A${n} ${n} 0 0 0 ${x} ${y + h / 2 - n} Z`,
      t0, o.dur || 0.6, P(o));
  }
  // An envelope (x, y) top-left, w x h.
  function envelope(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.poly([[x, y], [x + w / 2, y + h * 0.55], [x + w, y]], t0 + 0.3, 0.2, P(o, { w: o.w || 5, amp: 0.5 }));
  }
  // A flag on a pole: pole foot at (x, y), height h.
  function flag(x, y, h, t0, o = {}) {
    WB.line(x, y, x, y - h, t0, 0.25, P(o, { w: o.w || 6 }));
    WB.poly([[x, y - h], [x + h * 0.55, y - h * 0.8], [x, y - h * 0.6]], t0 + 0.2, 0.25, P(o, { w: o.w || 6, closed: true, amp: 0.5 }));
  }
  // A step box with one or two lines of label (HTML). Returns the label elements.
  function step(x, y, w, h, lines, t0, o = {}) {
    WB.rect(x, y, w, h, t0, o.dur || 0.45, P(o, { w: o.w || 6 }));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.3, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    const size = o.size || 40, L = [].concat(lines || []), els = [];
    const top = y + h / 2 - (L.length * size * 1.1) / 2 - size * 0.08;
    L.forEach((s, i) => els.push(WB.text(s, x + w / 2, top + i * size * 1.1, (o.lt != null ? o.lt : t0 + 0.25) + i * 0.15, { align: 'center', size, color: o.color, cls: o.cls, dur: o.ld })));
    return els;
  }
  // An undo box: dashed outline with label lines. Returns the label elements.
  function undo(x, y, w, h, lines, t0, o = {}) {
    SC.dashRect(x, y, w, h, t0, o.dur || 0.6, P(o, { w: o.w || 5, dash: 18, gap: 12 }));
    const size = o.size || 38, L = [].concat(lines || []), els = [];
    const top = y + h / 2 - (L.length * size * 1.1) / 2 - size * 0.08;
    L.forEach((s, i) => els.push(WB.text(s, x + w / 2, top + i * size * 1.1, (o.lt != null ? o.lt : t0 + 0.3) + i * 0.15, { align: 'center', size, color: o.color || mu, dur: o.ld })));
    return els;
  }
  // A numbered circle.
  function num(cx, cy, n, t0, o = {}) {   // a step number: a bold digit
    const size = o.size || 46;
    return WB.text(String(n), cx, cy - size * 0.62, t0, { align: 'center', size, dur: 0.15 });
  }

  // ---- the removal board (s12-s19)
  const B = { cx: (i) => 215 + i * 300, sy: 400, sh: 120, sw: 260, uy: 168, uh: 112, uw: 250, py: 640, ly: 770,
    STEPS: [['hide', 'source'], ['remove', 'rules'], ['delete', 'chunks'], ['delete', 'keywords'], ['purge', 'caches'], ['write', 'audit']],
    PLACES: ['metadata', 'access rules', 'vector index', 'keyword index', 'caches'],
    UNDO: [['unhide'], ['restore', 'rules']],
    ox: 1490, oy: 290, wx: 1590, wy: 84, ww: 130, wh: 156 };
  const at = (A, k, d) => (A && A[k] != null ? A[k] : d);
  // Place icon i (0..4) under column i.
  function placeIcon(i, t0, o = {}) {
    const cx = B.cx(i), y = B.py;
    if (i === 1) { SC.lock(cx, y + 34, 1.4, t0, P(o)); return; }
    if (i === 4) { WB.rect(cx - 62, y + 4, 124, 96, t0, 0.4, P(o)); SC.bolt(cx, y + 52, 0.62, t0 + 0.35, P(o, { w: 5, dur: 0.3 })); return; }
    DRAW.db(cx, y + 14, 124, 78, t0, P(o));
    if (i === 2) [-30, 0, 30].forEach((dx, k) => WB.circle(cx + dx, y + 66, 8, t0 + 0.6 + k * 0.06, 0.12, P(o, { w: 5 })));
    if (i === 3) [0, 1].forEach((k) => WB.line(cx - 34, y + 54 + k * 22, cx + (k ? 10 : 34), y + 54 + k * 22, t0 + 0.6 + k * 0.08, 0.15, P(o, { w: 4, color: mu })));
  }
  // Stage pieces. F = fader; each piece draws into groups and returns { G (main group), els } where useful.
  // A = times (null: already drawn, for a cut).
  const Q = -3;
  function places(F, A) {
    WB.seed(1201); const G = F.group();
    B.PLACES.forEach((s, i) => { const t0 = at(A, 'p' + i, Q); placeIcon(i, t0, { parent: G.g }); G.text(s, B.cx(i), B.ly, t0 + 0.4, { align: 'center', size: 38, color: mu, dur: 0.5 }); });
    return G;
  }
  function owner(F, A) {
    WB.seed(1202); const G = F.group(), t1 = at(A, 'owner', Q), t2 = at(A, 'wiki', Q);
    DRAW.person(B.ox, B.oy, t1, { s: 0.85, w: 6, parent: G.g });
    DRAW.doc(B.wx, B.wy, B.ww, B.wh, t2, { parent: G.g });
    G.text('old wiki', B.wx + B.ww / 2, B.wy + B.wh + 24, t2 + 0.5, { align: 'center', size: 38, color: mu });
    return G;
  }
  // Speech bubble left of the owner (s12 "remove", s17 "wrong wiki!").
  function say(F, str, t0, size = 46) {
    WB.seed(1203); const G = F.group();
    SC.bubble(1100, 92, 300, 96, t0, { right: true, parent: G.g, w: 5 });
    G.text(str, 1250, 112, t0 + 0.3, { align: 'center', size });
    return G;
  }
  function stepCol(F, i, A, o = {}) {
    WB.seed(1210 + i); const G = F.group(), cx = B.cx(i), tb = at(A, 'box', Q), ta = at(A, 'arrow', tb + 0.4);
    G.els.push(...step(cx - B.sw / 2, B.sy, B.sw, B.sh, B.STEPS[i], tb, { parent: G.g, w: 6, lt: at(A, 'label', tb + 0.25) }));
    G.k(num(cx - B.sw / 2 + 10, B.sy - 46, i + 1, at(A, 'num', tb - 0.1), { parent: G.g }));
    if (i < 5) WB.arrow(cx, B.sy + B.sh + 8, cx, B.py - 14, ta, 0.3, { w: 5, head: 16, parent: G.g });
    return G;
  }
  function undoCol(F, i, A) {
    WB.seed(1220 + i); const G = F.group(), cx = B.cx(i), tu = at(A, 'undo', Q), td = at(A, 'dash', tu - 0.4);
    SC.dashArrow(cx, B.sy - 8, cx, B.uy + B.uh + 8, td, 0.35, { w: 5, parent: G.g, head: 16 });
    G.els.push(...undo(cx - B.uw / 2, B.uy, B.uw, B.uh, B.UNDO[i], tu, { parent: G.g, lt: at(A, 'label', tu + 0.3) }));
    if (i === 1) { const ts = at(A, 'saved', Q);   // the saved copy of the rules
      DRAW.doc(cx + 70, 84, 46, 60, ts, { parent: G.g, w: 4, lines: 2 });
      G.text('saved', cx + 10, 88, ts + 0.2, { align: 'center', size: 38, color: mu }); }
    return G;
  }
  // Pivot marks on step 3: accent frame, flag, "pivot".
  function pivot(F, A) {
    WB.seed(1230); const G = F.group(), cx = B.cx(2), t0 = at(A, 'pivot', Q);
    WB.rect(cx - B.sw / 2 - 8, B.sy - 8, B.sw + 16, B.sh + 16, t0, 0.5, { w: 7, color: 'var(--accent)', parent: G.g });
    flag(cx + 40, B.sy - 10, 70, t0 + 0.4, { parent: G.g, w: 5 });
    G.text('pivot', cx + 74, B.sy + B.sh + 24, t0 + 0.3, { align: 'center', size: 42 });
    return G;
  }
  // Checks before the pivot, above step 3: a clock with "7 days", "no legal hold", "not cancelled".
  function checks(F, A) {
    WB.seed(1231); const G = F.group(), x = 690, t1 = at(A, 'clock', Q), t2 = at(A, 'hold', Q), t3 = at(A, 'cancel', Q);
    const hand = SC.clock(x + 32, 128, 34, t1, { parent: G.g, w: 5 });
    G.text('7 days', x + 82, 98, t1 + 0.3, { size: 40 });
    SC.tick(x + 12, 204, t2 + 0.6, { parent: G.g, w: 6, s: 0.8 });
    G.text('no legal hold', x + 62, 178, t2, { size: 38 });
    SC.tick(x + 12, 264, t3 + 0.6, { parent: G.g, w: 6, s: 0.8 });
    G.text('not cancelled', x + 62, 238, t3, { size: 38 });
    return { G, hand };
  }
  // Steps 4-6 extras: audit doc under step 6, "removed" tag on the wiki, retry arrows above steps 4-6.
  function audit(F, A) {
    WB.seed(1240); const G = F.group(), cx = B.cx(5), t0 = at(A, 'audit', Q);
    DRAW.doc(cx - 50, B.py - 4, 100, 124, t0, { parent: G.g, w: 5 });
    WB.arrow(cx, B.sy + B.sh + 8, cx, B.py - 18, t0 - 0.3, 0.3, { w: 5, head: 16, parent: G.g });
    G.text('audit', cx, B.ly, t0 + 0.4, { align: 'center', size: 38, color: mu });
    return G;
  }
  function removed(F, A) {
    WB.seed(1241); const G = F.group(), t0 = at(A, 'removed', Q);
    WB.rect(B.wx - 30, B.wy + 60, B.ww + 60, 58, t0, 0.35, { w: 5, parent: G.g });
    WB.fill(B.wx - 27, B.wy + 63, B.ww + 54, 52, t0 + 0.2, 0.3, 'var(--ground)', { opacity: 1, parent: G.g });
    G.text('removed', B.wx + B.ww / 2, B.wy + 62, t0 + 0.25, { align: 'center', size: 38 });
    return G;
  }
  // Retry arrows above steps 4-6: returns their spin groups and centres.
  function retries(F, A) {
    WB.seed(1242); const G = F.group(), out = [];
    [3, 4, 5].forEach((i, k) => { const cx = B.cx(i) + 82, cy = B.sy - 40, g = WB.group(); G.g.appendChild(g);
      SC.again(cx, cy, 24, at(A, 'r' + k, Q), { parent: g, w: 5, hl: 13 }); out.push({ g, cx, cy }); });
    return { G, out };
  }
  // The whole board up to a stage (12..16), already drawn (for cuts). Returns the groups by name.
  function board(F, stage) {
    const R = {};
    R.places = places(F, null); R.owner = owner(F, null);
    if (stage >= 13) { R.s1 = stepCol(F, 0, null); R.u1 = undoCol(F, 0, null); R.veil = veil(F, null); }
    if (stage >= 14) { R.s2 = stepCol(F, 1, null); R.u2 = undoCol(F, 1, null); }
    if (stage >= 15) { R.s3 = stepCol(F, 2, null); R.pv = pivot(F, null); R.ck = checks(F, null); }
    if (stage >= 16) { R.s4 = stepCol(F, 3, null); R.s5 = stepCol(F, 4, null); R.s6 = stepCol(F, 5, null); R.au = audit(F, null); R.rm = removed(F, null); R.rt = retries(F, null); }
    return R;
  }
  // Hidden source: a tint and a dashed frame over the old wiki.
  function veil(F, A) {
    WB.seed(1250); const G = F.group(), t0 = at(A, 'veil', Q);
    WB.fill(B.wx - 14, B.wy - 14, B.ww + 28, B.wh + 28, t0 + 0.3, 0.5, 'var(--muted)', { opacity: 0.22, parent: G.g });
    SC.dashRect(B.wx - 18, B.wy - 18, B.ww + 36, B.wh + 36, t0, 0.6, { w: 4, parent: G.g, color: mu });
    return G;
  }
  window.S5 = { train, hotel, card, envelope, flag, step, undo, num, B, placeIcon, places, owner, say, stepCol, undoCol, pivot, checks, audit, removed, retries, veil, board };
})();

// ---- the weekend trip (s01-s02): a person, three booking cards, three companies, three booking arrows, the button.
(function () {
  const mu = 'var(--muted)', Q = -3, at = (A, k, d) => (A && A[k] != null ? A[k] : d);
  const TR = { px: 230, py: 640, cy: 200, ch: 220, cw: 320, cx: (i) => 720 + i * 380, bx: 840, by: 600, bw: 520, bh: 110 };
  function trip(F, A) {
    const R = {};
    WB.seed(1101); R.p = F.group();
    DRAW.person(TR.px, TR.py, at(A, 'person', Q), { s: 1.1, w: 7, parent: R.p.g });
    const ts = at(A, 'case', Q);   // a suitcase: weekend away
    WB.rect(TR.px + 50, TR.py - 86, 96, 86, ts, 0.35, { w: 6, parent: R.p.g });
    WB.path(`M${TR.px + 78} ${TR.py - 86} L${TR.px + 78} ${TR.py - 104} L${TR.px + 118} ${TR.py - 104} L${TR.px + 118} ${TR.py - 86}`, ts + 0.3, 0.2, { w: 5, parent: R.p.g });
    R.cards = [0, 1, 2].map((i) => {
      WB.seed(1110 + i); const G = F.group(), x = TR.cx(i) - TR.cw / 2, t0 = at(A, 'c' + i, Q);
      S5.card(x, TR.cy, TR.cw, TR.ch, t0, { parent: G.g, w: 6 });
      if (i === 0) S5.train(TR.cx(0) - 80, TR.cy + 40, 1, t0 + 0.3, { parent: G.g, w: 5 });
      if (i === 1) S5.hotel(TR.cx(1) - 54, TR.cy + 22, 0.9, t0 + 0.3, { parent: G.g, w: 5 });
      if (i === 2) { SC.mnote(TR.cx(2) - 40, TR.cy + 130, 1.3, t0 + 0.3, { parent: G.g }); SC.mnote(TR.cx(2) + 30, TR.cy + 112, 1.3, t0 + 0.5, { parent: G.g }); }
      G.text(['train', 'hotel', 'concert'][i], TR.cx(i), TR.cy + 150, t0 + 0.4, { align: 'center', size: 42 });
      return G;
    });
    R.cos = [0, 1, 2].map((i) => {   // three companies: a small office above each card
      WB.seed(1120 + i); const G = F.group(), cx = TR.cx(i), t0 = at(A, 'co' + i, Q);
      WB.poly([[cx - 60, 166], [cx - 60, 96], [cx, 66], [cx + 60, 96], [cx + 60, 166]], t0, 0.4, { w: 5, parent: G.g, amp: 0.8 });
      [-1, 1].forEach((k) => WB.rect(cx + k * 30 - 12, 110, 24, 22, t0 + 0.3, 0.12, { w: 4, parent: G.g }));
      return G;
    });
    R.arrows = [0, 1, 2].map((i) => {   // three separate bookings
      WB.seed(1130 + i); const G = F.group(), t0 = at(A, 'a' + i, Q);
      const tx = TR.cx(i) - TR.cw / 2 + (i === 0 ? -12 : 60), ty = i === 0 ? TR.cy + 150 : TR.cy + TR.ch + 12;
      SC.arc(TR.px + 70, TR.py - 200, tx, ty, i === 0 ? -10 : 70 + i * 30, t0, 0.45, { parent: G.g, w: 5, hl: 18 });
      return G;
    });
    WB.seed(1140); R.btn = F.group(); const tb = at(A, 'btn', Q);
    WB.rect(TR.bx, TR.by, TR.bw, TR.bh, tb, 0.5, { w: 7, parent: R.btn.g });
    WB.fill(TR.bx + 5, TR.by + 5, TR.bw - 10, TR.bh - 10, tb + 0.3, 0.4, 'var(--tint)', { opacity: 0.18, parent: R.btn.g });
    R.btn.text('book all, or none', TR.bx + TR.bw / 2, TR.by + 24, at(A, 'btnText', tb + 0.3), { align: 'center', size: 46 });
    const tl = at(A, 'links', Q);
    [0, 1, 2].forEach((i) => SC.dashLine(TR.bx + 100 + i * 160, TR.by - 8, TR.cx(i), TR.cy + TR.ch + 14 + (i === 0 ? 0 : 0), tl + i * 0.12, 0.35, { w: 4, color: mu, parent: R.btn.g }));
    const tx = at(A, 'cross', Q);
    WB.line(TR.bx - 20, TR.by - 20, TR.bx + TR.bw + 20, TR.by + TR.bh + 20, tx, 0.3, { w: 9, color: 'var(--accent)', parent: R.btn.g });
    WB.line(TR.bx + TR.bw + 20, TR.by - 20, TR.bx - 20, TR.by + TR.bh + 20, tx + 0.25, 0.3, { w: 9, color: 'var(--accent)', parent: R.btn.g });
    return R;
  }
  S5.TR = TR; S5.trip = trip;
})();

// ---- the saga row (s08-s10): compensable, compensable | pivot | retryable, retryable.
(function () {
  const mu = 'var(--muted)', Q = -3, at = (A, k, d) => (A && A[k] != null ? A[k] : d);
  const RW = { cx: (i) => 260 + i * 340, y: 400, w: 300, h: 120, uy: 170, uh: 100, ky: 560 };
  const KX = [[110, 750], [790, 1090], [1130, 1770]];
  function boxes(F, A) {
    WB.seed(1301); const G = F.group();
    [0, 1, 2, 3, 4].forEach((i) => G.els.push(...S5.step(RW.cx(i) - RW.w / 2, RW.y, RW.w, RW.h, ['step'], at(A, 'b' + i, Q), { parent: G.g, size: 44 })));
    [0, 1, 2, 3].forEach((i) => WB.arrow(RW.cx(i) + RW.w / 2 + 4, RW.y + RW.h / 2, RW.cx(i + 1) - RW.w / 2 - 4, RW.y + RW.h / 2, at(A, 'b' + (i + 1), Q) - 0.1, 0.12, { w: 4, head: 12, parent: G.g }));
    return G;
  }
  function brackets(F, A) {
    WB.seed(1302); const G = F.group();
    KX.forEach(([a, b], k) => WB.poly([[a, RW.ky], [a, RW.ky + 22], [b, RW.ky + 22], [b, RW.ky]], at(A, 'k' + k, Q), 0.35, { w: 5, color: mu, parent: G.g, amp: 0.6 }));
    return G;
  }
  function kind(F, k, str, t0, o = {}) {
    const G = F.group(); const [a, b] = KX[k];
    G.text(str, (a + b) / 2, RW.ky + 36, t0, { align: 'center', size: o.size || 48, color: o.color });
    return G;
  }
  function tint(F, list, t0, op = 0.25) {
    const G = F.group();
    list.forEach((i, k) => WB.fill(RW.cx(i) - RW.w / 2 + 4, RW.y + 4, RW.w - 8, RW.h - 8, t0 + k * 0.15, 0.4, 'var(--tint)', { opacity: op, parent: G.g }));
    return G;
  }
  function undos(F, A) {   // undo boxes above the two compensable steps
    WB.seed(1303); const G = F.group();
    [0, 1].forEach((i) => { const cx = RW.cx(i), tu = at(A, 'u' + i, Q);
      SC.dashArrow(cx, RW.y - 8, cx, RW.uy + RW.uh + 8, tu - 0.3, 0.3, { w: 5, parent: G.g, head: 16 });
      G.els.push(...S5.undo(cx - 130, RW.uy, 260, RW.uh, ['undo'], tu, { parent: G.g, size: 44, lt: at(A, 'l' + i, tu + 0.3) })); });
    return G;
  }
  function pivot(F, A) {
    WB.seed(1304); const G = F.group(), cx = RW.cx(2), t0 = at(A, 'pivot', Q);
    WB.rect(cx - RW.w / 2 - 9, RW.y - 9, RW.w + 18, RW.h + 18, t0, 0.5, { w: 8, color: 'var(--accent)', parent: G.g });
    return G;
  }
  S5.RW = RW; S5.KX = KX; S5.row = { boxes, brackets, kind, tint, undos, pivot };
})();

// ---- short tints that keep the frame moving (MARK.hl): list of [t, x, y, w, h, hold?]; area x opacity ~ 70 000.
S5.tints = function (MK, list) {
  list.forEach(([t, x, y, w, h, hold]) => {
    let op = Math.min(0.42, Math.max(0.2, 70000 / (w * h)));
    if (w * h * op < 70000) { const k = Math.sqrt(70000 / (w * h * op)); x -= (w * k - w) / 2; y -= (h * k - h) / 2; w *= k; h *= k; }
    MARK.hl(x, y, w, h, t, { hold: hold || 0.6, opacity: op, parent: MK });
  });
};
