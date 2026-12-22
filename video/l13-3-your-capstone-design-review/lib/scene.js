// Project-only drawings for Lesson 13.3 Your capstone design review (not a kit file). Part 1: Lesson 13.2's lib/scene.js (window.SC).
// Part 2: the course pipeline strip (window.STRIP, via Lesson 13.1 / 9.1). Part 3: Lesson 13.1's drawings (window.L: design-doc
// page, kit cards, grid, tag ...). Part 4: this lesson's own drawings (window.C), at the end.
// Project-only drawings for Lesson 13.2 Running a design review (not a kit file; sync.sh leaves it alone). Load after draw.js.
// Generic helpers (fader, shift, dashLine, arc, glow, dot, along, card, sbox, bubble, warn, tick, cross, coin, heart,
// lock, wall, robot, breaker, eye) copied from Lesson 12.3's lib/scene.js; stopwatch from Lesson 9.2; clipboard idea
// from Lesson 11.8 (S9.clipboard); the mini pipeline from the course strip (Lesson 0.4 / 9.1).
// New here: house plan (blueprint), hard hat, magnifier, eraser, calendar, gavel, pie sector, design-doc page,
// findings table, ballot box, stop sign, sticky note, log book, megaphone.
// Visual threads: the house plan (s01-s03) becomes the design document (s04, s09, s12, s14, s18-s21);
// the four role seats (s05-s08, cut transitions); the findings table (s04, s15, s17); the agenda clock (s10).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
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

  function dashLine(x1, y1, x2, y2, t0, dur, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1), dash = o.dash || 22, gap = o.gap || 14;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap))), step = (len - n * dash) / Math.max(1, n - 1) + dash;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    for (let k = 0; k < n; k++) {
      const a = k * (n > 1 ? step : 0), b = a + dash;
      WB.line(x1 + ux * a, y1 + uy * a, x1 + ux * Math.min(len, b), y1 + uy * Math.min(len, b), t0 + (dur * k) / n, Math.max(0.05, dur / n), P(o, { amp: 0.5 }));
    }
  }
  function arc(x1, y1, x2, y2, bend, t0, dur, o = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
    const el = WB.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, t0, dur, P(o, { w: o.w || 5 }));
    if (o.head !== false) { const a = Math.atan2(y2 - my, x2 - mx), L = o.hl || 18;
      WB.poly([[x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], [x2, y2], [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)]], t0 + dur, 0.15, P(o, { w: o.w || 5, amp: 0.4 })); }
    return el;
  }
  // A tinted rect the scene fades itself (opacity starts at 0).
  function glow(x, y, w, h, parent, rx = 8) {
    const el = document.createElementNS(NS, 'rect');
    Object.entries({ x, y, width: w, height: h, rx, fill: 'var(--tint)' }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.opacity = 0; const p = parent || WB.group(); p.insertBefore(el, p.firstChild); return el;
  }
  function dot(parent, r = 13, color = 'var(--ink)') {
    const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', r); el.setAttribute('fill', color);
    el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el;
  }
  function along(d, pts, p) {
    if (p <= 0 || p >= 1) { d.style.opacity = 0; return; }
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); L += l; }
    let s = p * L, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const f = seg[i] ? s / seg[i] : 0;
    d.setAttribute('cx', (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f).toFixed(1));
    d.setAttribute('cy', (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f).toFixed(1));
    d.style.opacity = 1;
  }
  function card(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, o.dur || 0.5, P(o)); r.setAttribute('fill', 'var(--ground)');
    if (o.fill) { const f = WB.fill(x + 4, y + 4, w - 8, h - 8, t0 + 0.35, 0.4, 'var(--tint)', { opacity: o.fill === true ? 0.25 : o.fill, parent: o.parent });
      r.parentNode.insertBefore(f, r.nextSibling); }
    return r;
  }
  function sbox(x, y, w, h, label, t0, o = {}) {
    card(x, y, w, h, t0, o);
    if (label) return WB.text(label, x + w / 2, y + h / 2 - (o.size || 42) * 0.62, t0 + 0.3, { align: 'center', size: o.size || 42, color: o.color, dur: o.tdur });
  }
  // Speech bubble: box with a tail at the bottom (left by default, o.right for the right side).
  function bubble(x, y, w, h, t0, o = {}) {
    const tx = o.right ? x + w - 60 : x + 60, tip = o.right ? x + w - 24 : x + 24;
    const el = WB.poly([[x, y], [x + w, y], [x + w, y + h], ...(o.right ? [[tx + 10, y + h], [tip, y + h + 34], [tx, y + h]] : [[tx, y + h], [tip, y + h + 34], [tx - 10, y + h]]), [x, y + h]], t0, o.dur || 0.5, P(o, { closed: true, amp: 1, w: o.w || 5 }));
    if (o.opaque) el.setAttribute('fill', 'var(--ground)');
    return el;
  }
  // Thought bubble: an ellipse with two small circles towards (tx, ty).
  function thought(cx, cy, rx, ry, tx, ty, t0, o = {}) {
    WB.circle(cx, cy, rx, t0, 0.5, P(o, { ry, w: o.w || 5, amp: 3 }));
    WB.circle(cx + (tx - cx) * 0.55, cy + ry + (ty - cy - ry) * 0.45, 12, t0 + 0.4, 0.12, P(o, { w: 4 }));
    WB.circle(tx, ty, 7, t0 + 0.5, 0.1, P(o, { w: 4 }));
  }
  function warn(cx, cy, s, t0, o = {}) {
    WB.poly([[cx, cy - 52 * s], [cx + 58 * s, cy + 46 * s], [cx - 58 * s, cy + 46 * s]], t0, 0.4, P(o, { closed: true, amp: 1 }));
    WB.line(cx, cy - 18 * s, cx, cy + 14 * s, t0 + 0.35, 0.15, P(o, { w: 7 }));
    WB.circle(cx, cy + 30 * s, 3, t0 + 0.45, 0.1, P(o, { w: 7 }));
  }
  const tick = (x, y, t0, o = {}) => WB.poly([[x, y], [x + 14 * (o.s || 1), y + 18 * (o.s || 1)], [x + 40 * (o.s || 1), y - 20 * (o.s || 1)]], t0, 0.3, P(o, { w: o.w || 7, amp: 0.5 }));
  function cross(x, y, s, t0, o = {}) { WB.line(x - s, y - s, x + s, y + s, t0, 0.2, P(o, { w: o.w || 8 })); WB.line(x + s, y - s, x - s, y + s, t0 + 0.15, 0.2, P(o, { w: o.w || 8 })); }
  function coin(cx, cy, r, t0, o = {}) { WB.circle(cx, cy, r, t0, 0.3, P(o)); WB.circle(cx, cy, r * 0.62, t0 + 0.25, 0.2, P(o, { w: 4 })); }
  function heart(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    return WB.path(`M${k(0, 36)} C${k(-24, 18)} ${k(-44, 4)} ${k(-40, -16)} C${k(-36, -38)} ${k(-8, -40)} ${k(0, -18)} C${k(8, -40)} ${k(36, -38)} ${k(40, -16)} C${k(44, 4)} ${k(24, 18)} ${k(0, 36)}`, t0, 0.6, P(o));
  }
  // A heartbeat line (reliability) inside a width w.
  function pulse(x, y, w, t0, o = {}) {
    const s = w / 160;
    WB.poly([[x, y], [x + 50 * s, y], [x + 64 * s, y - 34 * s], [x + 82 * s, y + 30 * s], [x + 96 * s, y - 10 * s], [x + 104 * s, y], [x + 160 * s, y]], t0, 0.45, P(o, { amp: 0.4 }));
  }
  function lock(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 24 * s} ${cy - 14 * s} L${cx - 24 * s} ${cy - 26 * s} A${24 * s} ${24 * s} 0 0 1 ${cx + 24 * s} ${cy - 26 * s} L${cx + 24 * s} ${cy - 14 * s}`, t0, 0.3, P(o));
    WB.rect(cx - 40 * s, cy - 14 * s, 80 * s, 62 * s, t0 + 0.2, 0.35, P(o));
    WB.circle(cx, cy + 12 * s, 7 * s, t0 + 0.5, 0.12, P(o, { w: Math.max(3, (o.w || 6) - 2) }));
  }
  // A key (cache key): ring and a toothed shaft, centred on the ring.
  function key(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 20 * s, t0, 0.3, P(o));
    WB.line(cx + 20 * s, cy, cx + 90 * s, cy, t0 + 0.25, 0.2, P(o));
    WB.line(cx + 70 * s, cy, cx + 70 * s, cy + 20 * s, t0 + 0.4, 0.1, P(o)); WB.line(cx + 86 * s, cy, cx + 86 * s, cy + 16 * s, t0 + 0.45, 0.1, P(o));
  }
  function wall(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    const rows = o.rows || 3; for (let r = 1; r < rows; r++) WB.line(x, y + (h * r) / rows, x + w, y + (h * r) / rows, t0 + 0.25 + r * 0.05, 0.12, P(o, { w: 4 }));
    for (let r = 0; r < rows; r++) { const off = r % 2 ? 0.25 : 0.5; [off, off + 0.5].filter((f) => f < 1).forEach((f, k) =>
      WB.line(x + w * f, y + (h * r) / rows, x + w * f, y + (h * (r + 1)) / rows, t0 + 0.4 + r * 0.05 + k * 0.03, 0.08, P(o, { w: 4 }))); }
  }
  function robot(x, y, t0, o = {}) {
    const s = o.s || 1, top = y - 200 * s, q = (e = {}) => P(o, { w: o.w || 6, ...e });
    WB.line(x, top, x, top + 22 * s, t0, 0.15, q()); WB.circle(x, top - 6 * s, 7 * s, t0 + 0.1, 0.15, q({ w: 4 }));
    WB.rect(x - 38 * s, top + 22 * s, 76 * s, 60 * s, t0 + 0.15, 0.35, q());
    WB.circle(x - 15 * s, top + 50 * s, 6 * s, t0 + 0.4, 0.12, q({ w: 4 })); WB.circle(x + 15 * s, top + 50 * s, 6 * s, t0 + 0.45, 0.12, q({ w: 4 }));
    WB.rect(x - 46 * s, top + 92 * s, 92 * s, 70 * s, t0 + 0.4, 0.35, q());
    WB.line(x - 46 * s, top + 104 * s, x - 70 * s, top + 140 * s, t0 + 0.6, 0.15, q()); WB.line(x + 46 * s, top + 104 * s, x + 70 * s, top + 140 * s, t0 + 0.6, 0.15, q());
    WB.line(x - 22 * s, top + 162 * s, x - 22 * s, y, t0 + 0.7, 0.12, q()); WB.line(x + 22 * s, top + 162 * s, x + 22 * s, y, t0 + 0.75, 0.12, q());
  }
  // A circuit breaker: two contacts and a lever group (rotate it about (cx - 40, cy) to open).
  function breaker(cx, cy, t0, o = {}) {
    WB.circle(cx - 40, cy, 9, t0, 0.15, P(o, { w: 5 })); WB.circle(cx + 40, cy, 9, t0 + 0.1, 0.15, P(o, { w: 5 }));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx - 34, cy - 2, cx + 36, cy - 2, t0 + 0.2, 0.2, { w: 7, parent: g });
    WB.rect(cx - 90, cy - 70, 180, 120, t0 - 0.2, 0.4, P(o, { w: 5, color: mu }));
    return g;
  }
  function eye(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 50 * s} ${cy} Q${cx} ${cy - 44 * s} ${cx + 50 * s} ${cy} Q${cx} ${cy + 44 * s} ${cx - 50 * s} ${cy}`, t0, 0.4, P(o));
    WB.circle(cx, cy, 11 * s, t0 + 0.3, 0.15, P(o, { w: Math.max(3, (o.w || 6) - 1) }));
  }
  // A stopwatch; returns the hand group (rotate it about cx, cy). (Lesson 9.2)
  function stopwatch(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.45, P(o));
    WB.line(cx, cy - r, cx, cy - r - 14, t0 + 0.35, 0.1, P(o));
    WB.line(cx - 14, cy - r - 16, cx + 14, cy - r - 16, t0 + 0.4, 0.1, P(o));
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    WB.line(cx, cy, cx, cy - r * 0.68, t0 + 0.45, 0.2, P(o, { parent: g, w: 5 }));
    WB.circle(cx, cy, 5, t0 + 0.5, 0.1, P(o, { w: 4 }));
    return g;
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function sun(cx, cy, r, t0, o = {}) {
    WB.circle(cx, cy, r, t0, 0.35, P(o, { w: o.w || 5 }));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4;
      WB.line(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 1.35, cx + Math.cos(a) * r * 1.8, cy + Math.sin(a) * r * 1.8, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: o.w || 5 })); }
  }

  // ---- people with role marks (stick person from DRAW, feet on y; s scales, head centre at y - 154*s)
  const person = (x, y, t0, o = {}) => DRAW.person(x, y, t0, { s: o.s || 0.8, w: o.w || 6, parent: o.parent, color: o.color });
  const headY = (y, s) => y - 154 * s;
  // A hard hat on a head at (x, hy) of radius r.
  function hardhat(x, hy, r, t0, o = {}) {
    WB.path(`M${x - r * 1.05} ${hy - r * 0.35} A${r * 1.05} ${r * 1.05} 0 0 1 ${x + r * 1.05} ${hy - r * 0.35}`, t0, 0.3, P(o));
    WB.line(x - r * 1.45, hy - r * 0.35, x + r * 1.45, hy - r * 0.35, t0 + 0.25, 0.15, P(o, { w: (o.w || 6) + 1 }));
  }
  // A flat cap (inspector).
  function cap(x, hy, r, t0, o = {}) {
    WB.poly([[x - r, hy - r * 0.5], [x - r * 0.9, hy - r * 1.3], [x + r * 0.9, hy - r * 1.3], [x + r, hy - r * 0.5]], t0, 0.3, P(o, { amp: 0.5 }));
    WB.line(x + r * 0.4, hy - r * 0.5, x + r * 1.6, hy - r * 0.45, t0 + 0.25, 0.15, P(o));
  }
  // A flame (fire).
  function flame(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(0, 40)} C${k(-34, 36)} ${k(-36, 0)} ${k(-14, -16)} C${k(-12, -2)} ${k(-4, 0)} ${k(0, 2)} C${k(-4, -20)} ${k(4, -34)} ${k(14, -44)} C${k(14, -24)} ${k(36, -10)} ${k(32, 14)} C${k(30, 32)} ${k(14, 40)} ${k(0, 40)}`, t0, 0.5, P(o));
  }

  // ---- the house plan (s01-s03): a sheet with a floor plan. (x, y) top-left, w x h.
  // Returns room geometry for marks: { rooms: [[x,y,w,h]...], door: [x,y], win: [x,y] }.
  function plan(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    const sheet = WB.rect(x, y, w, h, t0, 0.5 * d, P(o, { w: o.sw || 6 }));
    if (o.opaque) sheet.setAttribute('fill', 'var(--ground)');
    const ix = x + w * 0.1, iy = y + h * 0.2, iw = w * 0.8, ih = h * 0.66;
    // roof outline above the plan reads as "house"
    WB.poly([[ix - 10, iy], [ix + iw / 2, y + h * 0.06], [ix + iw + 10, iy]], t0 + 0.35 * d, 0.4 * d, P(o, { w: 5, amp: 0.8 }));
    WB.rect(ix, iy, iw, ih, t0 + 0.6 * d, 0.5 * d, P(o, { w: 7 }));
    const inner = o.inner ? { parent: o.inner } : {};
    WB.line(ix + iw * 0.55, iy, ix + iw * 0.55, iy + ih * 0.62, t0 + 1.0 * d, 0.25 * d, P(o, { w: 5, ...inner }));
    WB.line(ix, iy + ih * 0.55, ix + iw * 0.55, iy + ih * 0.55, t0 + 1.15 * d, 0.25 * d, P(o, { w: 5, ...inner }));
    // door gap marker and window marks
    WB.path(`M${ix + iw * 0.75} ${iy + ih} A${iw * 0.12} ${iw * 0.12} 0 0 1 ${ix + iw * 0.87} ${iy + ih - iw * 0.12}`, t0 + 1.3 * d, 0.2 * d, P(o, { w: 4, color: mu }));
    WB.line(ix + iw * 0.15, iy, ix + iw * 0.35, iy, t0 + 1.4 * d, 0.15 * d, P(o, { w: 12, color: mu }));
    return { ix, iy, iw, ih, door: [ix + iw * 0.81, iy + ih], win: [ix + iw * 0.25, iy],
      rooms: [[ix, iy, iw * 0.55, ih * 0.55], [ix + iw * 0.55, iy, iw * 0.45, ih], [ix, iy + ih * 0.55, iw * 0.55, ih * 0.45]] };
  }
  // An eraser (a slanted block).
  function eraser(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 60 * s, cy + 20 * s], [cx - 20 * s, cy - 30 * s], [cx + 60 * s, cy - 30 * s], [cx + 20 * s, cy + 20 * s]], t0, 0.4, P(o, { closed: true, amp: 0.6 }));
    WB.line(cx - 34 * s, cy - 12 * s, cx + 46 * s, cy - 12 * s, t0 + 0.35, 0.15, P(o, { w: 4 }));
  }
  // A pencil, tip at (x, y), pointing down-left.
  function pencil(x, y, s, t0, o = {}) {
    const a = -0.8, L = 150 * s, wd = 14 * s, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const b = [x + ux * 30 * s, y + uy * 30 * s], e = [x + ux * L, y + uy * L];
    WB.poly([[x, y], [b[0] + nx * wd, b[1] + ny * wd], [e[0] + nx * wd, e[1] + ny * wd], [e[0] - nx * wd, e[1] - ny * wd], [b[0] - nx * wd, b[1] - ny * wd], [x, y]], t0, 0.45, P(o, { amp: 0.5 }));
  }

  // ---- the design document page (s04 on): a page with a title bar and a tiny pipeline sketch.
  function docPage(x, y, w, h, t0, o = {}) {
    const d = o.d || 1, c = Math.min(w, h) * 0.16;
    const pg = WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.5 * d, P(o));
    if (o.opaque) pg.setAttribute('fill', 'var(--ground)');
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.4 * d, 0.15 * d, P(o, { w: 4 }));
    WB.line(x + w * 0.12, y + h * 0.13, x + w * 0.66, y + h * 0.13, t0 + 0.45 * d, 0.2 * d, P(o, { w: 6 }));
    // mini pipeline: four small boxes and arrows
    const by = y + h * 0.3, bw = w * 0.15, bh = h * 0.1, gap = (w * 0.8 - 4 * bw) / 3;
    for (let k = 0; k < 4; k++) { const bx = x + w * 0.1 + k * (bw + gap);
      WB.rect(bx, by, bw, bh, t0 + (0.55 + k * 0.08) * d, 0.15 * d, P(o, { w: 4, amp: 0.6 }));
      if (k) WB.line(bx - gap + 4, by + bh / 2, bx - 4, by + bh / 2, t0 + (0.6 + k * 0.08) * d, 0.1 * d, P(o, { w: 3, amp: 0.3 })); }
    const n = o.lines == null ? 4 : o.lines, ly = [];
    for (let k = 0; k < n; k++) { const yy = y + h * (0.55 + k * 0.1); ly.push(yy);
      WB.line(x + w * 0.12, yy, x + w * (k % 2 ? 0.7 : 0.86), yy, t0 + (0.9 + k * 0.08) * d, 0.15 * d, P(o, { w: 4, color: mu })); }
    return { x, y, w, h, ly };
  }

  // ---- the findings table: header row + n rows; columns given as [label, width]. Returns cell geometry.
  function table(x, y, cols, n, rh, t0, o = {}) {
    const W = cols.reduce((s, c) => s + c[1], 0), H = rh * (n + 1), d = o.d || 1, out = { x, y, W, H, rh, cx: [], els: [] };
    const r = WB.rect(x, y, W, H, t0, 0.5 * d, P(o)); if (o.opaque) r.setAttribute('fill', 'var(--ground)');
    WB.line(x, y + rh, x + W, y + rh, t0 + 0.35 * d, 0.25 * d, P(o, { w: 5 }));
    for (let j = 2; j <= n; j++) WB.line(x + 6, y + rh * j, x + W - 6, y + rh * j, t0 + (0.4 + j * 0.04) * d, 0.2 * d, P(o, { w: 3, color: mu }));
    let cx = x;
    cols.forEach(([lab, cw], i) => {
      out.cx.push(cx);
      if (i) WB.line(cx, y + 6, cx, y + H - 6, t0 + (0.45 + i * 0.05) * d, 0.2 * d, P(o, { w: 3, color: mu }));
      if (lab) out.els.push(WB.text(lab, cx + cw / 2, y + rh / 2 - (o.size || 40) * 0.62, (o.th == null ? t0 + 0.5 * d : o.th[i]), { align: 'center', size: o.size || 40, color: o.hc }));
      cx += cw;
    });
    return out;
  }

  // ---- calendar page: rings, header bar, a grid of days (cols x rows). Returns the cell centres.
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.45, P(o));
    WB.line(x, y + h * 0.24, x + w, y + h * 0.24, t0 + 0.3, 0.2, P(o, { w: 5 }));
    [0.3, 0.7].forEach((f, k) => WB.line(x + w * f, y - 14, x + w * f, y + 18, t0 + 0.35 + k * 0.05, 0.1, P(o, { w: 6 })));
    const cols = o.cols || 4, rows = o.rows || 2, cw = w / cols, ch = (h * 0.76) / rows, c = [];
    for (let i = 1; i < cols; i++) WB.line(x + i * cw, y + h * 0.24, x + i * cw, y + h, t0 + 0.45 + i * 0.03, 0.12, P(o, { w: 3, color: mu }));
    for (let j = 1; j < rows; j++) WB.line(x, y + h * 0.24 + j * ch, x + w, y + h * 0.24 + j * ch, t0 + 0.5, 0.12, P(o, { w: 3, color: mu }));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) c.push([x + i * cw + cw / 2, y + h * 0.24 + j * ch + ch / 2, cw, ch]);
    return c;
  }
  // A clipboard with n check boxes and lines. Returns the row y list.
  function clipboard(x, y, w, h, n, t0, o = {}) {
    const d = o.d || 1, ys = [];
    const r = WB.rect(x, y, w, h, t0, 0.5 * d, P(o)); if (o.opaque) r.setAttribute('fill', 'var(--ground)');
    WB.rect(x + w / 2 - w * 0.18, y - 18, w * 0.36, 36, t0 + 0.3 * d, 0.2 * d, P(o, { w: 5 }));
    const dy = (h - 60) / n;
    for (let k = 0; k < n; k++) { const yy = y + 50 + dy * k + dy / 2 - 10; ys.push(yy);
      const bs = Math.min(36, dy * 0.6);
      WB.rect(x + 24, yy - bs / 2, bs, bs, t0 + (0.4 + k * 0.06) * d, 0.12 * d, P(o, { w: 4, amp: 0.4 }));
      if (o.lines !== false) WB.line(x + 40 + bs, yy, x + w - (k % 2 ? 60 : 30), yy, t0 + (0.45 + k * 0.06) * d, 0.15 * d, P(o, { w: 4, color: mu })); }
    return ys;
  }
  // A gavel (the decider): head block and handle, centred on the head.
  function gavel(cx, cy, s, t0, o = {}) {
    const g = WB.group(); if (o.parent) o.parent.appendChild(g);
    const q = (e = {}) => P(o, { parent: g, ...e });
    WB.poly([[cx - 50 * s, cy - 22 * s], [cx + 50 * s, cy - 22 * s], [cx + 50 * s, cy + 22 * s], [cx - 50 * s, cy + 22 * s]], t0, 0.35, q({ closed: true, amp: 0.6 }));
    WB.line(cx, cy + 22 * s, cx, cy + 120 * s, t0 + 0.3, 0.2, q({ w: (o.w || 6) + 2 }));
    return g;
  }
  // A ballot box with a slot and a card going in.
  function ballot(cx, y, s, t0, o = {}) {
    WB.rect(cx - 60 * s, y, 120 * s, 90 * s, t0, 0.35, P(o));
    WB.line(cx - 30 * s, y + 14 * s, cx + 30 * s, y + 14 * s, t0 + 0.3, 0.12, P(o, { w: 5 }));
    WB.rect(cx - 20 * s, y - 40 * s, 40 * s, 50 * s, t0 + 0.4, 0.25, P(o, { w: 4 }));
  }
  // An exam sheet with a big grade circle (no letters).
  function exam(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o));
    for (let k = 0; k < 3; k++) { WB.line(x + w * 0.14, y + h * (0.48 + k * 0.17), x + w * 0.62, y + h * (0.48 + k * 0.17), t0 + 0.3 + k * 0.06, 0.12, P(o, { w: 3, color: mu }));
      tick(x + w * 0.7, y + h * (0.48 + k * 0.17), t0 + 0.4 + k * 0.08, P(o, { w: 4, s: 0.55 })); }
    WB.circle(x + w * 0.72, y + h * 0.2, Math.min(w, h) * 0.13, t0 + 0.5, 0.25, P(o, { w: 5 }));
  }
  // A stop sign (octagon).
  function stopSign(cx, cy, r, t0, o = {}) {
    const pts = []; for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    WB.poly(pts, t0, 0.5, P(o, { closed: true, amp: 0.6 }));
    WB.line(cx - r * 0.5, cy, cx + r * 0.5, cy, t0 + 0.45, 0.15, P(o, { w: (o.w || 6) + 3 }));
  }
  // A wrench.
  function wrench(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 52 * s} ${cy + 52 * s} L${cx + 14 * s} ${cy - 14 * s}`, t0, 0.25, P(o, { w: (o.w || 6) + 4 }));
    WB.path(`M${cx + 6 * s} ${cy - 30 * s} A${28 * s} ${28 * s} 0 1 0 ${cx + 30 * s} ${cy - 6 * s} L${cx + 26 * s} ${cy - 22 * s} L${cx + 22 * s} ${cy - 26 * s} Z`, t0 + 0.2, 0.35, P(o));
  }
  // A sticky note with a folded corner.
  function sticky(x, y, s, t0, o = {}) {
    const w = 110 * s, c = 26 * s;
    WB.poly([[x, y], [x + w, y], [x + w, y + w - c], [x + w - c, y + w], [x, y + w]], t0, 0.4, P(o, { closed: true, amp: 0.6 }));
    WB.poly([[x + w, y + w - c], [x + w - c, y + w - c], [x + w - c, y + w]], t0 + 0.35, 0.12, P(o, { w: 4, amp: 0.3 }));
    WB.line(x + 18 * s, y + 36 * s, x + w - 22 * s, y + 36 * s, t0 + 0.4, 0.1, P(o, { w: 3, color: mu }));
    WB.line(x + 18 * s, y + 60 * s, x + w - 44 * s, y + 60 * s, t0 + 0.45, 0.1, P(o, { w: 3, color: mu }));
  }
  // A log book (decision log): closed book with a spine and lines.
  function logBook(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o));
    WB.line(x + w * 0.16, y, x + w * 0.16, y + h, t0 + 0.3, 0.15, P(o, { w: 5 }));
    for (let k = 0; k < 3; k++) WB.line(x + w * 0.3, y + h * (0.3 + k * 0.2), x + w * (k === 2 ? 0.66 : 0.84), y + h * (0.3 + k * 0.2), t0 + 0.4 + k * 0.06, 0.12, P(o, { w: 3, color: mu }));
  }
  // A megaphone pointing right (loud feelings).
  function megaphone(cx, cy, s, t0, o = {}) {
    WB.poly([[cx - 50 * s, cy - 16 * s], [cx + 30 * s, cy - 46 * s], [cx + 30 * s, cy + 46 * s], [cx - 50 * s, cy + 16 * s]], t0, 0.4, P(o, { closed: true, amp: 0.6 }));
    WB.rect(cx - 70 * s, cy - 16 * s, 20 * s, 32 * s, t0 + 0.3, 0.15, P(o, { w: 5 }));
    [-1, 0, 1].forEach((k, i) => WB.line(cx + 48 * s, cy + k * 30 * s, cx + 80 * s, cy + k * 48 * s, t0 + 0.4 + i * 0.06, 0.1, P(o, { w: 5 })));
  }

  // ---- a pie sector path (agenda clock): from minute m0 to m1 of 60.
  function sectorD(cx, cy, r, m0, m1) {
    const a0 = -Math.PI / 2 + (m0 / 60) * 2 * Math.PI, a1 = -Math.PI / 2 + (m1 / 60) * 2 * Math.PI, big = m1 - m0 > 30 ? 1 : 0;
    return `M${cx} ${cy} L${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} A${r} ${r} 0 ${big} 1 ${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)} Z`;
  }
  function sector(parent) { const el = document.createElementNS(NS, 'path'); el.setAttribute('fill', 'var(--tint)'); el.style.opacity = 0; (parent || WB.group()).appendChild(el); return el; }

  window.SC = { mu, ac, P, fader, shift, dashLine, arc, glow, dot, along, card, sbox, bubble, thought, warn, tick, cross, coin, heart, pulse,
    lock, key, wall, robot, breaker, eye, stopwatch, magnifier, sun, person, headY, hardhat, cap, flame, plan, eraser, pencil, docPage, table,
    calendar, clipboard, gavel, ballot, exam, stopSign, wrench, sticky, logBook, megaphone, sectorD, sector };
})();
// The course pipeline strip, copied from Lesson 0.4's lib/strip.js (one layout across the course).
// STRIP.make({ part: t0, ... }) draws only the parts listed; parts are SVG groups + HTML labels (S.op fades them).
(function () {
  const mu = 'var(--muted)';
  const BOX = { collect: [286, 200], clean: [512, 200], chunk: [738, 200], embed: [964, 200], retrieve: [1456, 200], answer: [1456, 420] };
  const BW = 180, BH = 100, IDX = { x: 1200, y: 160, w: 200, h: 180 }, PX = 1772, PY = 470;
  const RECT = { sources: { x: 70, y: 180, w: 160, h: 200 }, index: IDX, ask: { x: 1690, y: 285, w: 170, h: 240 } };
  Object.entries(BOX).forEach(([k, [x, y]]) => (RECT[k] = { x, y, w: BW, h: BH }));
  const LABEL = { collect: 'collect', clean: 'clean', chunk: 'chunk', embed: 'embed', retrieve: 'retrieve', answer: 'answer' };
  function make(at, opt = {}) {
    const parts = {}, d = opt.d || 1;
    function part(name) { const g = WB.group(); const els = [];
      return (parts[name] = { g, els, o: (e = {}) => ({ w: 6, parent: g, ...e }), k: (el) => (el && els.push(el), el) }); }
    const arrow = (p, x1, y1, x2, y2, t, e = {}) => WB.arrow(x1, y1, x2, y2, t, 0.3 * d, p.o({ w: 5, head: 16, ...e }));
    const draw = {
      docLabel(t, p) { p.k(WB.text('document path', 610, 62, t, { align: 'center', size: 48, dur: opt.d ? 0.3 : undefined }));
        WB.line(440, 130, 780, 130, t + 0.55 * d, 0.4 * d, p.o({ w: 5, color: mu })); },
      qLabel(t, p) { p.k(WB.text('question path', 1658, 62, t, { align: 'center', size: 48, dur: opt.d ? 0.3 : undefined }));
        WB.line(1490, 130, 1826, 130, t + 0.55 * d, 0.4 * d, p.o({ w: 5, color: mu })); },
      sources(t, p) { DRAW.docs(84, 214, 92, 112, 3, t, p.o({ w: 5 }));
        p.k(WB.text('sources', 150, 336, t + 0.5 * d, { align: 'center', size: 40, dur: opt.d ? 0.2 : undefined })); },
      index(t, p) { WB.rect(IDX.x, IDX.y, IDX.w, IDX.h, t, 0.5 * d, p.o({ w: 7 }));
        p.k(WB.text('index', IDX.x + IDX.w / 2, IDX.y + 14, t + 0.35 * d, { align: 'center', size: 46, dur: opt.d ? 0.2 : undefined }));
        arrow(p, 1150, 250, 1194, 250, t + 0.2 * d); },
      vec(t, p) { DRAW.db(1253, 248, 62, 54, t, p.o({ w: 5 })); DRAW.db(1347, 248, 62, 54, t + 0.3 * d, p.o({ w: 5 })); },
      ask(t, p) { if (!opt.noPerson) DRAW.person(PX, PY, t, p.o({ s: 0.95, w: 6 })); arrow(p, 1722, 345, 1646, 268, t + 0.6 * d); },
      ret(t, p) { arrow(p, 1646, 470, 1722, 420, t); },
    };
    const into = { collect: [236, 250], clean: [472, 250], chunk: [698, 250], embed: [924, 250] };
    Object.keys(LABEL).forEach((k) => (draw[k] = (t, p) => {
      const [x, y] = BOX[k];
      WB.rect(x, y, BW, BH, t, 0.5 * d, p.o());
      p.k(WB.text(LABEL[k], x + BW / 2, y + BH / 2 - 26, t + 0.35 * d, { align: 'center', size: 42, dur: opt.d ? 0.2 : undefined }));
      if (into[k]) arrow(p, into[k][0], into[k][1], x - 6, y + 50, t - 0.2 * d);
      if (k === 'retrieve') arrow(p, 1404, 250, x - 6, 250, t - 0.2 * d);
      if (k === 'answer') arrow(p, 1546, 304, 1546, 414, t - 0.2 * d);
    }));
    ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret']
      .forEach((n, i) => { if (at[n] != null) { WB.seed(500 + i * 37); draw[n](at[n], part(n)); } });
    WB.seed(opt.seed || 9);
    const op = (names, f) => [].concat(names).forEach((n) => { const p = parts[n]; if (!p) return;
      p.g.style.opacity = f; p.els.forEach((el) => (el.style.opacity = f)); });
    return { parts, op, rect: (n) => RECT[n], PX, PY };
  }
  // All parts at once, fast (the strip already on the board): t0 + small offsets.
  function all(t0, d = 0.3) { const n = ['docLabel', 'qLabel', 'sources', 'collect', 'clean', 'chunk', 'embed', 'index', 'vec', 'retrieve', 'ask', 'answer', 'ret'];
    return make(Object.fromEntries(n.map((k, i) => [k, t0 + i * 0.05])), { d }); }
  window.STRIP = { make, all, RECT };
})();

// ---- Part 3: Lesson 13.1's own drawings (window.L).
// Visual threads: the house folder and its few pages (s01-s03); the kit pieces as tinted cards with one icon each
// (s04, s10, s11, s13, s14); the five-step argument (s03 house pages, s05); the map board: the design document page on the
// right with its ten section rows, numbers written only when said (s06-s09, s11, s20); body page and appendix stack
// (s12-s14); the three failures (s16-s19).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // SVG text (follows its group's transform). Revealed by the scene through opacity (o.op) or left visible.
  function stext(parent, str, x, y, o = {}) {
    const e = document.createElementNS(NS, 'text');
    Object.entries({ x, y, 'text-anchor': o.anchor || 'start', fill: o.color || 'var(--ink)', 'font-size': o.size || 40, 'font-weight': 700 }).forEach(([k, v]) => e.setAttribute(k, v));
    e.style.fontFamily = 'var(--hand)'; e.textContent = str; (parent || WB.group()).appendChild(e); return e;
  }
  // ---- the map board page (s06-s09, s11): the design document, ten section rows.
  const SECT = ['job and users', 'requirements', 'current state', 'estimates', 'design', 'deep dives', 'decisions', 'risks', 'monitoring', 'open questions'];
  const PG = { x: 1240, y: 70, w: 580, h: 800, r0: 176, rh: 68, nx: 1290, lx: 1330 };
  const rowY = (k) => PG.r0 + k * PG.rh;           // top of row k
  const rowC = (k) => rowY(k) + PG.rh / 2;         // centre
  function page(t0, o = {}) {
    const d = o.d || 1, els = [], { x, y, w, h } = PG, c = 70;
    const pg = WB.poly([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y]], t0, 0.6 * d, P(o, { w: 7 }));
    pg.setAttribute('fill', 'var(--ground)');
    WB.poly([[x + w - c, y], [x + w - c, y + c], [x + w, y + c]], t0 + 0.4 * d, 0.2 * d, P(o, { w: 5 }));
    els.push(WB.text('design document', x + 40, y + 22, t0 + 0.3 * d, { size: 46, dur: Math.max(0.2, 0.6 * d) }));
    WB.line(x + 40, y + 92, x + 420, y + 92, t0 + 0.6 * d, 0.3 * d, P(o, { w: 4, color: mu }));
    const rows = o.rows || SECT.map((_, k) => t0 + 0.5 * d + k * 0.12 * d);
    SECT.forEach((s, k) => { if (rows[k] == null) return;
      els.push(WB.text(s, PG.lx, rowY(k) + 10, rows[k], { size: 38, dur: Math.max(0.15, 0.35 * d) }));
      if (o.bullets) WB.circle(PG.nx, rowC(k), 7, rows[k] - 0.1, 0.12, P(o, { w: 5 })); });
    return els;
  }
  // The section number in front of row k (only when it is said).
  const num = (k, t0, o = {}) => WB.text(String(k + 1), PG.nx, rowY(k) + 8, t0, { align: 'center', size: 42, dur: 0.25, cls: o.cls, color: o.color });
  // Tint over row k (focus); returns the fill.
  const rowTint = (k, t0, o = {}) => WB.fill(PG.x + 10, rowY(k) + 4, PG.w - 24, PG.rh - 8, t0, 0.4, 'var(--tint)', { opacity: o.opacity || 0.3, parent: o.parent });

  // ---- kit cards: a tinted card with one icon; label below. kind: callmap, estimate, decision, monitor, placement,
  // caching, job, antipattern, reliability, catalog. (x, y) top-left; default 220 x 170.
  function kit(x, y, kind, label, t0, o = {}) {
    const w = o.w || 220, h = o.h || 170, d = o.d || 1, q = (e = {}) => P(o, { w: 5, ...e });
    const r = WB.rect(x, y, w, h, t0, 0.45 * d, P(o, { w: 6 })); r.setAttribute('fill', 'var(--ground)');
    const f = WB.fill(x + 5, y + 5, w - 10, h - 10, t0 + 0.3 * d, 0.35 * d, 'var(--tint)', { opacity: o.fill || 0.18, parent: o.parent });
    r.parentNode.insertBefore(f, r.nextSibling);
    const cx = x + w / 2, cy = y + h / 2, t1 = t0 + 0.35 * d, s = Math.min(w, h) / 170;
    icon(kind, cx, cy, s, t1, q, d);
    if (label) return WB.text(label, cx, y + h + 8, t0 + 0.4 * d, { align: 'center', size: o.size || 38, dur: Math.max(0.15, 0.45 * d), color: o.lc });
  }
  function icon(kind, cx, cy, s, t1, q, d = 1) {
    const D = (v) => v * d;
    if (kind === 'callmap') {
      [[-60, -35], [10, -35], [10, 35]].forEach(([dx, dy], k) => WB.rect(cx + dx * s - 22 * s, cy + dy * s - 18 * s, 44 * s, 36 * s, t1 + D(k * 0.12), D(0.2), q()));
      WB.arrow(cx - 36 * s, cy - 35 * s, cx - 14 * s, cy - 35 * s, t1 + D(0.3), D(0.12), q({ w: 4, head: 10 }));
      WB.arrow(cx + 10 * s, cy - 15 * s, cx + 10 * s, cy + 14 * s, t1 + D(0.38), D(0.12), q({ w: 4, head: 10 }));
      WB.circle(cx + 62 * s, cy - 35 * s, 14 * s, t1 + D(0.45), D(0.15), q({ w: 4 }));
    } else if (kind === 'estimate') {
      for (let k = 0; k < 3; k++) WB.line(cx - 60 * s, cy - 40 * s + k * 30 * s, cx + 60 * s, cy - 40 * s + k * 30 * s, t1 + D(k * 0.08), D(0.15), q({ w: 3, color: mu }));
      WB.line(cx - 10 * s, cy - 55 * s, cx - 10 * s, cy + 10 * s, t1 + D(0.25), D(0.12), q({ w: 3, color: mu }));
      WB.line(cx - 60 * s, cy + 32 * s, cx + 60 * s, cy + 32 * s, t1 + D(0.35), D(0.15), q({ w: 6 }));
      WB.path(`M${cx - 20 * s} ${cy + 52 * s} q${10 * s} ${-8 * s} ${20 * s} 0 t${20 * s} 0 M${cx - 20 * s} ${cy + 64 * s} q${10 * s} ${-8 * s} ${20 * s} 0 t${20 * s} 0`, t1 + D(0.45), D(0.2), q({ w: 4 }));
    } else if (kind === 'decision' || kind === 'antipattern' || kind === 'reliability') {
      for (let k = 0; k < 3; k++) { const yy = cy - 40 * s + k * 38 * s;
        WB.rect(cx - 62 * s, yy - 12 * s, 24 * s, 24 * s, t1 + D(k * 0.1), D(0.12), q({ w: 4 }));
        WB.line(cx - 26 * s, yy, cx + 60 * s - (k % 2) * 20 * s, yy, t1 + D(0.05 + k * 0.1), D(0.12), q({ w: 3, color: mu }));
        if (kind === 'antipattern') { WB.line(cx - 58 * s, yy - 8 * s, cx - 42 * s, yy + 8 * s, t1 + D(0.35 + k * 0.08), D(0.06), q({ w: 4 })); WB.line(cx - 42 * s, yy - 8 * s, cx - 58 * s, yy + 8 * s, t1 + D(0.38 + k * 0.08), D(0.06), q({ w: 4 })); }
        else WB.poly([[cx - 58 * s, yy], [cx - 51 * s, yy + 8 * s], [cx - 38 * s, yy - 10 * s]], t1 + D(0.35 + k * 0.08), D(0.1), q({ w: 4, amp: 0.3 })); }
    } else if (kind === 'monitor') {
      const r = 52 * s, arc = [...Array(13)].map((_, k) => [cx + r * Math.cos(Math.PI + k * Math.PI / 12), cy + 24 * s + r * Math.sin(Math.PI + k * Math.PI / 12)]);
      WB.path(WB.roughD(arc, 0.8), t1, D(0.3), q());
      WB.line(cx - r - 6 * s, cy + 24 * s, cx + r + 6 * s, cy + 24 * s, t1 + D(0.2), D(0.15), q());
      WB.line(cx, cy + 24 * s, cx + 28 * s, cy - 14 * s, t1 + D(0.35), D(0.15), q({ w: 6 }));
    } else if (kind === 'placement') {
      DRAW.db(cx - 40 * s, cy - 30 * s, 50 * s, 44 * s, t1, q({ w: 4 })); DRAW.db(cx + 40 * s, cy - 30 * s, 50 * s, 44 * s, t1 + D(0.15), q({ w: 4 }));
      WB.circle(cx - 40 * s, cy + 46 * s, 8 * s, t1 + D(0.4), D(0.1), q({ w: 4 }));
      WB.path(`M${cx - 40 * s} ${cy + 66 * s} L${cx - 54 * s} ${cy + 42 * s} A${16 * s} ${16 * s} 0 1 1 ${cx - 26 * s} ${cy + 42 * s} Z`, t1 + D(0.35), D(0.2), q({ w: 4 }));
    } else if (kind === 'caching') {
      WB.rect(cx - 50 * s, cy - 50 * s, 100 * s, 100 * s, t1, D(0.25), q());
      WB.poly([[cx + 10 * s, cy - 36 * s], [cx - 14 * s, cy + 4 * s], [cx + 10 * s, cy + 4 * s], [cx - 10 * s, cy + 38 * s]], t1 + D(0.25), D(0.2), q({ w: 5, amp: 0.4 }));
    } else if (kind === 'job') {
      WB.circle(cx, cy, 30 * s, t1, D(0.25), q()); WB.circle(cx, cy, 10 * s, t1 + D(0.2), D(0.1), q({ w: 4 }));
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; WB.line(cx + Math.cos(a) * 32 * s, cy + Math.sin(a) * 32 * s, cx + Math.cos(a) * 46 * s, cy + Math.sin(a) * 46 * s, t1 + D(0.25 + k * 0.02), D(0.06), q({ w: 7 })); }
    } else if (kind === 'catalog') {
      WB.rect(cx - 50 * s, cy - 56 * s, 100 * s, 112 * s, t1, D(0.25), q());
      WB.line(cx - 34 * s, cy - 56 * s, cx - 34 * s, cy + 56 * s, t1 + D(0.2), D(0.12), q({ w: 4 }));
      [0, 1, 2].forEach((k) => WB.rect(cx + 50 * s, cy - 44 * s + k * 32 * s, 14 * s, 22 * s, t1 + D(0.3 + k * 0.06), D(0.08), q({ w: 4 })));
    } else if (kind === 'note') {
      DRAW.doc(cx - 46 * s, cy - 58 * s, 92 * s, 116 * s, t1, q({ w: 5 }));
    }
  }
  // ---- small things
  function folder(x, y, w, h, t0, o = {}) {
    const d = o.d || 1;
    const b = WB.poly([[x, y + h], [x, y], [x + w * 0.32, y], [x + w * 0.38, y + 26], [x + w, y + 26], [x + w, y + h]], t0, 0.5 * d, P(o, { closed: true, amp: 1, w: o.w || 7 }));
    b.setAttribute('fill', 'var(--ground)');
    const f = WB.poly([[x - 14, y + 60], [x + w + 14, y + 60], [x + w, y + h], [x, y + h]], t0 + 0.4 * d, 0.4 * d, P(o, { closed: true, amp: 1, w: o.w || 7 }));
    if (o.front !== false) f.setAttribute('fill', 'var(--ground)');
    return { back: b, front: f };
  }
  function house(cx, base, s, t0, o = {}) {
    const w = 220 * s, h = 150 * s;
    WB.poly([[cx - w / 2, base], [cx - w / 2, base - h], [cx + w / 2, base - h], [cx + w / 2, base]], t0, 0.45, P(o, { w: o.w || 7 }));
    WB.poly([[cx - w / 2 - 24 * s, base - h], [cx, base - h - 110 * s], [cx + w / 2 + 24 * s, base - h]], t0 + 0.35, 0.35, P(o, { w: o.w || 7, amp: 1 }));
    WB.rect(cx - 24 * s, base - 80 * s, 48 * s, 80 * s, t0 + 0.6, 0.2, P(o, { w: 5 }));
    WB.rect(cx + 44 * s, base - 120 * s, 44 * s, 40 * s, t0 + 0.7, 0.2, P(o, { w: 5 }));
  }
  function ladder(x, y, h, t0, o = {}) {
    WB.line(x, y, x + 30, y + h, t0, 0.3, P(o, { w: 5 })); WB.line(x + 50, y, x + 80, y + h, t0 + 0.1, 0.3, P(o, { w: 5 }));
    for (let k = 1; k < 6; k++) { const f = k / 6; WB.line(x + 30 * f, y + h * f, x + 50 + 30 * f, y + h * f, t0 + 0.3 + k * 0.05, 0.08, P(o, { w: 4 })); }
  }
  function floorplan(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o, { w: o.w || 6 }));
    WB.line(x + w * 0.55, y, x + w * 0.55, y + h * 0.6, t0 + 0.35, 0.15, P(o, { w: 5 }));
    WB.line(x, y + h * 0.55, x + w * 0.3, y + h * 0.55, t0 + 0.45, 0.12, P(o, { w: 5 }));
    WB.line(x + w * 0.42, y + h * 0.55, x + w * 0.55, y + h * 0.55, t0 + 0.5, 0.08, P(o, { w: 5 }));
    WB.path(`M${x + w * 0.3} ${y + h * 0.55} A${w * 0.12} ${w * 0.12} 0 0 1 ${x + w * 0.42} ${y + h * 0.55 - w * 0.12}`, t0 + 0.55, 0.12, P(o, { w: 3, color: mu }));
  }
  function balance(cx, cy, s, t0, o = {}) {
    WB.line(cx, cy - 50 * s, cx, cy + 50 * s, t0, 0.2, P(o)); WB.line(cx - 34 * s, cy + 50 * s, cx + 34 * s, cy + 50 * s, t0 + 0.15, 0.12, P(o));
    WB.line(cx - 64 * s, cy - 40 * s, cx + 64 * s, cy - 40 * s, t0 + 0.25, 0.2, P(o));
    [-1, 1].forEach((k, j) => { const x = cx + k * 64 * s;
      WB.poly([[x - 26 * s, cy + 2 * s], [x, cy - 40 * s], [x + 26 * s, cy + 2 * s]], t0 + 0.4 + j * 0.1, 0.15, P(o, { w: 4, amp: 0.4 }));
      WB.path(`M${x - 30 * s} ${cy + 2 * s} Q${x} ${cy + 26 * s} ${x + 30 * s} ${cy + 2 * s} Z`, t0 + 0.5 + j * 0.1, 0.15, P(o, { w: 4 })); });
  }
  function checklist(x, y, w, n, t0, o = {}) {
    const g = o.gap || 46;
    for (let k = 0; k < n; k++) { const yy = y + k * g;
      WB.rect(x, yy - 13, 26, 26, t0 + k * 0.12, 0.12, P(o, { w: 4 }));
      WB.line(x + 40, yy, x + w - (k % 2) * 30, yy, t0 + 0.06 + k * 0.12, 0.15, P(o, { w: 4, color: mu }));
      if (o.ticks !== false) WB.poly([[x + 4, yy], [x + 11, yy + 8], [x + 24, yy - 10]], t0 + 0.3 + k * 0.12, 0.1, P(o, { w: 4, amp: 0.3 })); }
  }
  function napkin(x, y, s, t0, o = {}) {
    const w = 170 * s, pts = []; for (let k = 0; k <= 10; k++) pts.push([x + w * k / 10, y + (k % 2 ? 5 : -5)]);
    WB.path(WB.roughD([...pts, [x + w, y + w], [x, y + w], [x, y]], 0.8), t0, 0.5, P(o, { w: o.w || 5 }));
    WB.path(WB.roughD([[x + 24, y + 50], [x + 50, y + 40], [x + 80, y + 58], [x + 110, y + 42], [x + 140, y + 54]].map(([a, b]) => [x + (a - x) * s, y + (b - y) * s]), 1), t0 + 0.4, 0.3, P(o, { w: 4, color: mu }));
    WB.path(WB.roughD([[x + 24, y + 90], [x + 60, y + 82], [x + 100, y + 96]].map(([a, b]) => [x + (a - x) * s, y + (b - y) * s]), 1), t0 + 0.6, 0.2, P(o, { w: 4, color: mu }));
  }
  function magnifier(x, y, r, t0, o = {}) {
    WB.circle(x, y, r, t0, 0.4, P(o, { w: o.w || 7 }));
    WB.line(x + r * 0.72, y + r * 0.72, x + r * 1.6, y + r * 1.6, t0 + 0.35, 0.2, P(o, { w: (o.w || 7) + 3 }));
  }
  function hardhat(cx, top, s, t0, o = {}) {   // a builder: person with a hat
    DRAW.person(cx, top + 180 * s, t0, P(o, { s }));
    WB.path(`M${cx - 34 * s} ${top + 8 * s} Q${cx} ${top - 34 * s} ${cx + 34 * s} ${top + 8 * s} Z`, t0 + 0.6, 0.25, P(o, { w: 5 }));
    WB.line(cx - 44 * s, top + 8 * s, cx + 44 * s, top + 8 * s, t0 + 0.8, 0.12, P(o, { w: 6 }));
  }
  function calendar(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.4, P(o)); WB.line(x, y + h * 0.28, x + w, y + h * 0.28, t0 + 0.3, 0.15, P(o, { w: 5 }));
    WB.line(x + w * 0.28, y - 14, x + w * 0.28, y + 14, t0 + 0.4, 0.08, P(o, { w: 6 })); WB.line(x + w * 0.72, y - 14, x + w * 0.72, y + 14, t0 + 0.45, 0.08, P(o, { w: 6 }));
  }
  function grid(x, y, cols, rh, nRows, t0, o = {}) {
    const W = cols.reduce((a, b) => a + b, 0), H = rh * (nRows + 1), d = o.d || 1;
    WB.rect(x, y, W, H, t0, 0.6 * d, P(o, { w: o.w || 6 }));
    WB.line(x, y + rh, x + W, y + rh, t0 + 0.4 * d, 0.3 * d, P(o, { w: 5 }));
    let xx = x; cols.slice(0, -1).forEach((c, i) => { xx += c; WB.line(xx, y, xx, y + H, t0 + 0.5 * d + i * 0.06 * d, 0.25 * d, P(o, { w: 3, color: mu })); });
    for (let j = 2; j <= nRows; j++) WB.line(x, y + j * rh, x + W, y + j * rh, t0 + 0.6 * d + j * 0.05 * d, 0.25 * d, P(o, { w: 3, color: mu }));
    const X = (i) => x + cols.slice(0, i).reduce((a, b) => a + b, 0);
    return { x: X, y: (j) => y + j * rh, cx: (i) => X(i) + cols[i] / 2, cy: (j) => y + j * rh + rh / 2, W, H };
  }
  const scribble = (x, y, w, t0, o = {}) => WB.path(WB.roughD([...Array(9)].map((_, k) => [x + (k / 8) * w, y + (k % 2 ? -6 : 6)]), 1), t0, o.dur || 0.3, P(o, { w: o.w || 4, color: o.color || mu }));
  function tube(x, y, w, h, t0, o = {}) {   // a queue
    WB.line(x, y, x + w, y, t0, 0.3, P(o)); WB.line(x, y + h, x + w, y + h, t0 + 0.08, 0.3, P(o));
    for (let k = 0; k < 3; k++) WB.rect(x + w - 30 - (k + 1) * (h * 0.7), y + h * 0.2, h * 0.5, h * 0.6, t0 + 0.3 + k * 0.08, 0.12, P(o, { w: 4 }));
  }
  function door(x, y, w, h, t0, o = {}) {
    WB.rect(x, y, w, h, t0, 0.35, P(o)); WB.circle(x + w * 0.78, y + h * 0.55, 6, t0 + 0.3, 0.1, P(o, { w: 5 }));
    WB.line(x - 16, y + h, x + w + 16, y + h, t0 + 0.35, 0.12, P(o, { w: 5 }));
  }
  function scissors(cx, cy, s, t0, o = {}) {
    WB.circle(cx - 40 * s, cy - 20 * s, 18 * s, t0, 0.2, P(o, { w: 5 })); WB.circle(cx - 40 * s, cy + 20 * s, 18 * s, t0 + 0.1, 0.2, P(o, { w: 5 }));
    WB.line(cx - 24 * s, cy - 12 * s, cx + 60 * s, cy + 22 * s, t0 + 0.25, 0.2, P(o, { w: 6 })); WB.line(cx - 24 * s, cy + 12 * s, cx + 60 * s, cy - 22 * s, t0 + 0.35, 0.2, P(o, { w: 6 }));
  }
  function flag(x, y, s, t0, o = {}) {
    WB.line(x, y, x, y - 130 * s, t0, 0.25, P(o, { w: 6 }));
    WB.path(`M${x} ${y - 130 * s} Q${x + 40 * s} ${y - 150 * s} ${x + 80 * s} ${y - 125 * s} T${x + 150 * s} ${y - 120 * s} L${x + 150 * s} ${y - 70 * s} Q${x + 110 * s} ${y - 80 * s} ${x + 80 * s} ${y - 72 * s} T${x} ${y - 70 * s}`, t0 + 0.2, 0.4, P(o, { w: 5 }));
  }
  function bulb(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 18 * s} ${cy + 30 * s} Q${cx - 18 * s} ${cy + 10 * s} ${cx - 32 * s} ${cy - 6 * s} A${40 * s} ${40 * s} 0 1 1 ${cx + 32 * s} ${cy - 6 * s} Q${cx + 18 * s} ${cy + 10 * s} ${cx + 18 * s} ${cy + 30 * s} Z`, t0, 0.5, P(o));
    WB.line(cx - 16 * s, cy + 44 * s, cx + 16 * s, cy + 44 * s, t0 + 0.4, 0.1, P(o, { w: 5 }));
    for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 5; WB.line(cx + Math.cos(a) * 62 * s, cy - 30 * s + Math.sin(a) * 62 * s, cx + Math.cos(a) * 80 * s, cy - 30 * s + Math.sin(a) * 80 * s, t0 + 0.5 + k * 0.05, 0.08, P(o, { w: 5 })); }
  }
  // A tag (label with a hole), left edge at x, vertical centre cy. Returns the label.
  function tag(x, cy, w, label, t0, o = {}) {
    const h = o.h || 64;
    const e = WB.poly([[x, cy], [x + 26, cy - h / 2], [x + w, cy - h / 2], [x + w, cy + h / 2], [x + 26, cy + h / 2]], t0, 0.35, P(o, { closed: true, amp: 0.6, w: o.w || 5 }));
    if (o.fill) e.setAttribute('fill', 'var(--ground)');
    WB.circle(x + 22, cy, 6, t0 + 0.3, 0.1, P(o, { w: 4 }));
    if (label) return WB.text(label, x + 26 + (w - 26) / 2, cy - (o.size || 40) * 0.62, t0 + 0.25, { align: 'center', size: o.size || 40, cls: o.cls, color: o.color, dur: 0.3 });
  }
  window.L = { stext, SECT, PG, rowY, rowC, page, num, rowTint, kit, icon, folder, house, ladder, floorplan, balance, checklist, napkin,
    magnifier, hardhat, calendar, grid, scribble, tube, door, scissors, flag, bulb, tag };
})();

// ---- Part 4: Lesson 13.3's own drawings (window.C).
// Visual threads: the driving test road (s01, s02, cut; back in s22 at the finish flag); the three option cards
// A, B, C (s06, s10); the design document with its kit cards (s03, s11-s13, s21, s24); the rubric board, nine tiles
// (s16, s20) and its meets / strong table (s17-s19).
(function () {
  const NS = 'http://www.w3.org/2000/svg', mu = 'var(--muted)', ac = 'var(--accent)';
  const P = (o, e = {}) => ({ w: 6, ...o, ...e });
  // A car, side view, facing right; wheels on y = 0 around x = 0 (draw it into a group and translate the group).
  function car(t0, o = {}) {
    const s = o.s || 1, d = o.d || 1, X = (v) => v * s, q = (e = {}) => P(o, { w: 7, ...e });
    const b = WB.path(`M${X(-160)} ${X(-14)} L${X(-160)} ${X(-62)} Q${X(-156)} ${X(-74)} ${X(-120)} ${X(-78)} L${X(-82)} ${X(-82)} L${X(-46)} ${X(-130)} L${X(54)} ${X(-130)} L${X(98)} ${X(-82)} L${X(150)} ${X(-72)} Q${X(166)} ${X(-66)} ${X(166)} ${X(-40)} L${X(166)} ${X(-14)} Z`, t0, 0.7 * d, q());
    b.setAttribute('fill', 'var(--ground)');
    WB.poly([[X(-62), X(-84)], [X(-34), X(-118)], [X(4), X(-118)], [X(4), X(-84)]], t0 + 0.5 * d, 0.25 * d, q({ w: 5, closed: true, amp: 0.4 }));
    WB.poly([[X(20), X(-84)], [X(20), X(-118)], [X(48), X(-118)], [X(78), X(-84)]], t0 + 0.6 * d, 0.25 * d, q({ w: 5, closed: true, amp: 0.4 }));
    [-92, 100].forEach((x, k) => { const c = WB.circle(X(x), X(-14), X(30), t0 + (0.6 + k * 0.1) * d, 0.3 * d, q()); c.setAttribute('fill', 'var(--ground)');
      WB.circle(X(x), X(-14), X(9), t0 + (0.8 + k * 0.1) * d, 0.12 * d, q({ w: 4 })); });
  }
  // A bicycle with its rider, side view facing left; wheels on y = 0 around x = 0 (group-translated).
  function cyclist(t0, o = {}) {
    const s = o.s || 1, X = (v) => v * s, q = (e = {}) => P(o, { w: 6, ...e });
    WB.circle(X(-56), X(-36), X(36), t0, 0.3, q()); WB.circle(X(56), X(-36), X(36), t0 + 0.1, 0.3, q());
    WB.poly([[X(-56), X(-36)], [X(-30), X(-96)], [X(30), X(-96)], [X(56), X(-36)], [X(0), X(-36)], [X(-30), X(-96)]], t0 + 0.3, 0.4, q({ amp: 0.4 }));
    WB.line(X(-36), X(-96), X(-40), X(-120), t0 + 0.5, 0.1, q({ w: 5 }));
    WB.circle(X(0), X(-196), X(18), t0 + 0.55, 0.2, q());
    WB.poly([[X(4), X(-178)], [X(18), X(-110)], [X(0), X(-36)]], t0 + 0.6, 0.25, q({ amp: 0.4 }));
    WB.line(X(8), X(-160), X(-40), X(-124), t0 + 0.75, 0.15, q({ w: 5 }));
  }
  // A road seen from the side: kerb line and dashed centre line from x0 to x1 at y.
  function road(x0, x1, y, t0, o = {}) {
    WB.line(x0, y, x1, y, t0, 0.6, P(o, { w: 6 }));
    WB.line(x0, y + 70, x1, y + 70, t0 + 0.2, 0.6, P(o, { w: 6 }));
    for (let x = x0 + 20, k = 0; x < x1 - 40; x += 120, k++) WB.line(x, y + 35, x + 60, y + 35, t0 + 0.3 + k * 0.03, 0.08, P(o, { w: 4, color: mu, amp: 0.3 }));
  }
  // A rear-view mirror: rounded box on a stem; (cx, cy) its centre.
  function mirror(cx, cy, s, t0, o = {}) {
    WB.circle(cx, cy, 70 * s, t0, 0.4, P(o, { ry: 38 * s, amp: 1, turns: 1.02 }));
    WB.line(cx, cy + 38 * s, cx, cy + 80 * s, t0 + 0.35, 0.15, P(o));
    WB.line(cx - 34 * s, cy - 10 * s, cx + 10 * s, cy - 18 * s, t0 + 0.45, 0.15, P(o, { w: 4, color: mu }));
  }
  // A road sign on a pole (round), pole foot at (x, y).
  function sign(x, y, t0, o = {}) {
    WB.line(x, y, x, y - 130, t0, 0.25, P(o)); WB.circle(x, y - 170, 40, t0 + 0.2, 0.3, P(o));
  }
  // A small bird (the canary) facing right, body centre (cx, cy), s scale. (Lesson 9.1)
  function bird(cx, cy, s, t0, o = {}) {
    const k = (dx, dy) => `${(cx + dx * s).toFixed(1)} ${(cy + dy * s).toFixed(1)}`;
    WB.path(`M${k(-44, -4)} L${k(-22, -2)} C${k(-16, -22)} ${k(10, -24)} ${k(18, -14)} C${k(20, -32)} ${k(44, -32)} ${k(42, -12)} L${k(56, -8)} L${k(40, -2)} C${k(36, 16)} ${k(4, 24)} ${k(-14, 14)} L${k(-44, -4)}`, t0, 0.6, P(o, { w: o.w || 5 }));
    WB.circle(cx + 32 * s, cy - 18 * s, 3 * s, t0 + 0.5, 0.1, P(o, { w: 4 }));
    WB.path(`M${k(-6, 0)} C${k(2, 10)} ${k(14, 8)} ${k(20, -2)}`, t0 + 0.55, 0.2, P(o, { w: 4 }));
  }
  // A hand-drawn numeral one (the hand font's "1" reads like an "l"): top-left (x, y), height h. (Lesson 12.1)
  function one(x, y, h, t0, o = {}) {
    WB.poly([[x, y + h * 0.28], [x + h * 0.26, y + h * 0.05], [x + h * 0.26, y + h]], t0, 0.25, P(o, { w: o.w || 6, amp: 0.4 }));
  }
  // A paper clip, upright, top at (x, y), height h.
  function clip(x, y, h, t0, o = {}) {
    const w = h * 0.34;
    WB.path(`M${x + w * 0.75} ${y + h * 0.3} L${x + w * 0.75} ${y + h * 0.82} A${w * 0.25} ${w * 0.25} 0 0 1 ${x + w * 0.25} ${y + h * 0.82} L${x + w * 0.25} ${y + h * 0.15} A${w * 0.37} ${w * 0.37} 0 0 1 ${x + w} ${y + h * 0.15} L${x + w} ${y + h * 0.9} A${w / 2} ${w / 2} 0 0 1 ${x} ${y + h * 0.9} L${x} ${y + h * 0.3}`, t0, 0.5, P(o, { w: o.w || 5 }));
  }
  // A toolbox (the design kit): box, lid line, handle. (x, y) top-left of the box.
  function toolbox(x, y, w, h, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, 0.45, P(o)); if (o.opaque) r.setAttribute('fill', 'var(--ground)');
    WB.line(x, y + h * 0.32, x + w, y + h * 0.32, t0 + 0.35, 0.2, P(o, { w: 5 }));
    WB.poly([[x + w * 0.34, y], [x + w * 0.38, y - h * 0.28], [x + w * 0.62, y - h * 0.28], [x + w * 0.66, y]], t0 + 0.45, 0.25, P(o, { amp: 0.4 }));
    WB.rect(x + w * 0.44, y + h * 0.24, w * 0.12, h * 0.18, t0 + 0.6, 0.12, P(o, { w: 4 }));
  }
  // A sparkle (four-point star), centre (cx, cy), radius r.
  function sparkle(cx, cy, r, t0, o = {}) {
    const k = r * 0.22;
    WB.poly([[cx, cy - r], [cx + k, cy - k], [cx + r, cy], [cx + k, cy + k], [cx, cy + r], [cx - k, cy + k], [cx - r, cy], [cx - k, cy - k]], t0, 0.4, P(o, { closed: true, amp: 0.3, w: o.w || 5 }));
  }
  // A five-point star, centre (cx, cy), radius r.
  function star(cx, cy, r, t0, o = {}) {
    const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    return WB.poly(pts, t0, o.dur || 0.5, P(o, { closed: true, amp: 0.5 }));
  }
  // A big letter card (option A / B / C): card with the letter as SVG text (so it follows a group), returns the text.
  function letterCard(parent, x, y, w, h, letter, t0, o = {}) {
    const r = WB.rect(x, y, w, h, t0, 0.5, P(o, { parent, w: o.w || 7 })); r.setAttribute('fill', 'var(--ground)');
    const e = document.createElementNS(NS, 'text');
    Object.entries({ x: x + w / 2, y: y + h * 0.66, 'text-anchor': 'middle', fill: o.color || 'var(--ink)', 'font-size': o.size || 150, 'font-weight': 700 }).forEach(([k, v]) => e.setAttribute(k, v));
    e.style.fontFamily = 'var(--hand)'; e.textContent = letter; e.style.opacity = 0; parent.appendChild(e);
    return { r, e, t0: t0 + 0.3 };
  }
  // A small leaf (freshness).
  function leaf(cx, cy, s, t0, o = {}) {
    WB.path(`M${cx - 40 * s} ${cy + 30 * s} Q${cx - 40 * s} ${cy - 40 * s} ${cx + 40 * s} ${cy - 40 * s} Q${cx + 40 * s} ${cy + 30 * s} ${cx - 40 * s} ${cy + 30 * s}`, t0, 0.45, P(o));
    WB.line(cx - 46 * s, cy + 36 * s, cx + 14 * s, cy - 14 * s, t0 + 0.4, 0.2, P(o, { w: 4 }));
  }
  window.C = { car, cyclist, road, mirror, sign, bird, one, clip, toolbox, sparkle, star, letterCard, leaf };
})();
