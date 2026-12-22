// Project-only drawings for Lesson 7.2 (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Visual threads: the task card (a ticket with a gear: what to run, inputs, rules; s01-s05, s14, s16, s19),
// the queue-and-workers board (queue on the left, workers with slots in the middle, the embedding service cloud on
// the right: s03, s06, s07, s17, s18, s20), the two lanes (fast above, bulk below: s11, s12, s15), the clock and
// hourglass for time (s09, s13). Helpers fader, shift, dashes, arc, glow, dot, token, place, hourglass, bubble,
// coin and warn are copied from Lesson 4.1's scene.js.
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });

  // ---- fading groups: SVG group + HTML labels share one opacity (keys: [t, to, dur] applied in order)
  function fader() {
    const list = [];
    return {
      group(tOut = Infinity, to = 0, dur = 0.6) {
        const g = WB.group(), els = [];
        const G = { g, els, keys: [[tOut, to, dur]], o: (o = {}) => ({ w: 6, ...o, parent: g }), k: (el) => (el && (Array.isArray(el) ? els.push(...el) : els.push(el)), el),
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
  // A curved arrow (quadratic) bulging by `bend` (negative = up). Returns the path.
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
  const place = (g, x, y, op = 1, rot = 0) => { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})` + (rot ? ` rotate(${rot.toFixed(1)})` : '')); g.style.opacity = op; };
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); parent.appendChild(e); return e; };

  // ---- moving tokens (solid SVG, placed by the scene with place())
  // A small note: a page with two lines (what a message queue carries).
  function note(parent, s = 1, color = 'var(--ink)') {
    const g = el('g', {}, parent || WB.group());
    el('path', { d: `M${-16 * s} ${-20 * s} L${8 * s} ${-20 * s} L${16 * s} ${-12 * s} L${16 * s} ${20 * s} L${-16 * s} ${20 * s} Z`, fill: 'var(--ground)', stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    [-6, 4].forEach((y) => el('line', { x1: -9 * s, x2: 9 * s, y1: y * s, y2: y * s, stroke: mu, 'stroke-width': 3 }, g));
    g.style.opacity = 0; return g;
  }
  // A small task card: a card with a gear on it (what a task queue carries). o.tint fills it lightly.
  function chip(parent, s = 1, o = {}) {
    const g = el('g', {}, parent || WB.group()), c = o.color || 'var(--ink)';
    el('rect', { x: -22 * s, y: -18 * s, width: 44 * s, height: 36 * s, rx: 5 * s, fill: 'var(--ground)', stroke: c, 'stroke-width': 4 }, g);
    if (o.tint) el('rect', { x: -20 * s, y: -16 * s, width: 40 * s, height: 32 * s, rx: 4 * s, fill: 'var(--tint)', opacity: 0.35 }, g);
    el('circle', { cx: 0, cy: 0, r: 7 * s, fill: 'none', stroke: c, 'stroke-width': 3.5 }, g);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3;
      el('line', { x1: Math.cos(a) * 7 * s, y1: Math.sin(a) * 7 * s, x2: Math.cos(a) * 11 * s, y2: Math.sin(a) * 11 * s, stroke: c, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g); }
    g.style.opacity = 0; return g;
  }

  // ---- drawn pictures
  // A gear outline: ring with teeth.
  function gear(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 5 }));
    WB.circle(cx, cy, r * 0.38, t0 + 0.3, 0.2, P(o, { w: 4 }));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4;
      WB.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * r * 1.38, cy + Math.sin(a) * r * 1.38, t0 + 0.35 + k * 0.03, 0.08, P(o, { w: o.w || 6, amp: 0.2 })); }
  }
  // A ticket clipped to a rail: a card with a clip at the top. o.gear draws a gear at its top left.
  function ticket(x, y, w, h, t0, o = {}) {
    const page = WB.rect(x, y, w, h, t0, 0.45, P(o));
    if (o.opaque) page.setAttribute('fill', 'var(--ground)');
    WB.rect(x + w / 2 - 22, y - 22, 44, 34, t0 + 0.3, 0.2, P(o, { w: 4, amp: 0.4 }));
    if (o.fill) WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.4, 0.4, 'var(--tint)', { opacity: o.fill, parent: o.parent });
    if (o.gear) gear(x + 44, y + 48, 16, t0 + 0.4, P(o, { w: 4 }));
  }
  // A queue: a long box with n slots.
  function queue(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.5, P(o));
    for (let k = 1; k < n; k++) WB.line(x + (w * k) / n, y + 6, x + (w * k) / n, y + h - 6, t0 + 0.4 + k * 0.05, 0.12, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  // A worker: a box with a gear at its left and a row of n slots (its concurrency). Returns the slot centres.
  function worker(x, y, w, h, n, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    if (o.gear !== false) gear(x + 40, y + h / 2, Math.min(18, h * 0.16), t0 + 0.3, P(o, { w: 4 }));
    const sx = x + (o.gear === false ? 16 : 84), sw = (x + w - 16 - sx - (n - 1) * 10) / n, sh = h - 28, out = [];
    for (let k = 0; k < n; k++) { const xx = sx + k * (sw + 10);
      WB.rect(xx, y + 14, sw, sh, t0 + 0.4 + k * 0.08, 0.2, P(o, { w: 3, amp: 0.4, color: o.slot || mu })); out.push([xx + sw / 2, y + h / 2]); }
    return out;
  }
  // A circular "try again" arrow.
  function retry(cx, cy, r, t0, o = {}) {
    const a0 = -Math.PI * 0.35, a1 = a0 + Math.PI * 1.6, pts = [...Array(21)].map((_, k) => { const a = a0 + (a1 - a0) * k / 20; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    WB.path(WB.roughD(pts, 0.6), t0, 0.4, P(o, { w: o.w || 5 }));
    const [ex, ey] = pts[20], ta = a1 + Math.PI / 2, L = r * 0.55;
    WB.poly([[ex - L * Math.cos(ta - 0.5), ey - L * Math.sin(ta - 0.5)], [ex, ey], [ex - L * Math.cos(ta + 0.5), ey - L * Math.sin(ta + 0.5)]], t0 + 0.4, 0.12, P(o, { w: o.w || 5, amp: 0.3 }));
  }
  // A flame.
  function flame(cx, by, s, t0, o = {}) {
    WB.path(`M${cx} ${by} C${cx - 34 * s} ${by} ${cx - 34 * s} ${by - 40 * s} ${cx - 14 * s} ${by - 62 * s} C${cx - 10 * s} ${by - 44 * s} ${cx} ${by - 44 * s} ${cx + 2 * s} ${by - 80 * s} C${cx + 30 * s} ${by - 56 * s} ${cx + 34 * s} ${by - 20 * s} ${cx} ${by}`, t0, 0.45, P(o, { w: o.w || 5 }));
  }
  // A star (importance).
  function star(cx, cy, s, t0, o = {}) {
    WB.poly([...Array(10)].map((_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? s * 0.45 : s; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), t0, 0.4, P(o, { closed: true, amp: 0.4, w: o.w || 5 }));
  }
  // A clock with given hand angles (degrees clockwise from 12). Returns the minute-hand group (rotate it about cx,cy).
  function clock(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.4, P(o, { amp: 1 }));
    const ha = ((o.h == null ? 90 : o.h) - 90) * Math.PI / 180;
    WB.line(cx, cy, cx + Math.cos(ha) * r * 0.45, cy + Math.sin(ha) * r * 0.45, t0 + 0.35, 0.15, P(o, { w: 8 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const ma = ((o.m == null ? 0 : o.m) - 90) * Math.PI / 180;
    WB.line(cx, cy, cx + Math.cos(ma) * r * 0.68, cy + Math.sin(ma) * r * 0.68, t0 + 0.45, 0.15, { w: 5, parent: g, color: o.color });
    return g;
  }
  // The embedding service: a cloud with a label under it.
  function svc(cx, cy, t0, o = {}) {
    DRAW.cloud(cx, cy, t0, P(o, { r: o.r || 1.6, w: o.w || 6 }));
    if (o.label !== false) return WB.text(o.label || 'embedding service', cx, cy + 32 * (o.r || 1.6) + 12, t0 + 0.4, { align: 'center', size: o.size || 38, color: mu });
  }
  // An hourglass (from Lesson 4.1), centred at (cx, cy), height 2h. Returns sand(t, f) with f 0..1 run out.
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
  function bubble(x, y, w, h, t0, o = {}) {
    const pts = o.right ? [[x, y], [x + w, y], [x + w, y + h], [x + w - 40, y + h], [x + w - 30, y + h + 36], [x + w - 70, y + h], [x, y + h]]
      : [[x, y], [x + w, y], [x + w, y + h], [x + 70, y + h], [x + 30, y + h + 36], [x + 40, y + h], [x, y + h]];
    WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 1.0 }));
  }
  function coin(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o));
    return WB.text('$', cx, cy - r * 0.78, t0 + 0.25, { align: 'center', size: Math.max(34, Math.round(r * 1.2)), dur: 0.15, color: o.color });
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  // A pencil, tip at (x, y), pointing down-left.
  function pencil(x, y, s, t0, o = {}) {
    const L = 110 * s, wd = 18 * s, a = -Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const b = [x + ux * 30 * s, y + uy * 30 * s];
    WB.poly([[x, y], [b[0] + nx * wd / 2, b[1] + ny * wd / 2], [b[0] + nx * wd / 2 + ux * L, b[1] + ny * wd / 2 + uy * L], [b[0] - nx * wd / 2 + ux * L, b[1] - ny * wd / 2 + uy * L], [b[0] - nx * wd / 2, b[1] - ny * wd / 2]], t0, 0.45, P(o, { closed: true, amp: 0.4, w: o.w || 5 }));
  }


  // The s06 board (queue on the left, one big worker with four slots), shared by s06 and the start of s07.
  // Returns { slots, label } . o.parent / o.k(el) let a fader collect it.
  const B6 = { qx: 120, qy: 420, qw: 560, qh: 110, wx: 900, wy: 380, ww: 760, wh: 170 };
  function board6(t0, o = {}) {
    const q = (e = {}) => P(o, e), keep = o.k || ((e) => e);
    queue(B6.qx, B6.qy, B6.qw, B6.qh, 5, t0, q());
    keep(WB.text('task queue', B6.qx + B6.qw / 2, B6.qy + B6.qh + 16, t0 + 0.2, { align: 'center', size: 44 }));
    const slots = worker(B6.wx, B6.wy, B6.ww, B6.wh, 4, t0 + (o.dw || 0.2), q({ w: 7 }));
    keep(WB.text('worker', B6.wx + B6.ww / 2, B6.wy - 72, t0 + (o.dw || 0.2) + 0.3, { align: 'center', size: 48 }));
    WB.arrow(B6.qx + B6.qw + 20, B6.qy + B6.qh / 2, B6.wx - 20, B6.qy + B6.qh / 2, t0 + (o.da || 0.5), 0.35, q({ w: 5, head: 18 }));
    return slots;
  }

  // ---- the queue-and-workers board
  const QW = { qx: 150, qy: 420, qw: 560, qh: 110, n: 6, wx: 900, ww: 470, wh: 110, sx: 1650, sy: 470 };
  // Points inside the queue's slots, from the exit (right) back.
  const qSlot = (k) => [QW.qx + QW.qw - (QW.qw / QW.n) * (k + 0.5), QW.qy + QW.qh / 2];

  window.SC = { B6, board6, fader, shift, dashLine, dashArrow, dashRect, arc, arcAt, glow, dot, place, note, chip, gear, ticket, queue, worker, retry, flame,
    star, clock, svc, hourglass, bubble, coin, warn, person, pencil, QW, qSlot, mu, P };
})();
