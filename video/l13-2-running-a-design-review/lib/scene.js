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
    if (o.blank) return;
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


  // ---- the four role seats (s05-s08): top row, one column each. seat(G, i, t0, o) draws role i into fader group G.
  // o.muted: grey placeholder person, no label; o.d: speed factor (redraws).
  const RX = [270, 730, 1190, 1650], RFY = 380, RLAB = ['author', 'reviewers', 'note-taker', 'decider'];
  const REVX = [600, 690, 780, 870];
  function seat(G, i, t0, o = {}) {
    const d = o.d || 1, col = o.muted ? mu : 'var(--ink)';
    if (i === 1 && !o.muted) {
      REVX.forEach((x, k) => DRAW.person(x, RFY, t0 + k * 0.15 * d, { s: 0.85, w: 6, parent: G.g, color: k < 2 ? 'var(--ink)' : mu }));
    } else DRAW.person(RX[i], RFY, t0, { s: 1.0, w: 6, parent: G.g, color: col });
    if (!o.muted) G.text(RLAB[i], RX[i], RFY + 14, (o.tl == null ? t0 + 0.2 * d : o.tl), { align: 'center', size: 48, dur: o.d ? 0.25 : undefined });
  }

  // A short highlight tint for still stretches: area x opacity about 65,000 px (MARK.hl from marks.js).
  function tint(x, y, w, h, t0, parent, hold = 0.5) { return MARK.hl(x, y, w, h, t0, { hold, opacity: Math.min(0.45, 65000 / (w * h)), parent }); }

  window.SC = { mu, ac, P, fader, shift, dashLine, arc, glow, dot, along, card, sbox, bubble, thought, warn, tick, cross, coin, heart, pulse,
    lock, key, wall, robot, breaker, eye, stopwatch, magnifier, sun, person, headY, hardhat, cap, flame, plan, eraser, pencil, docPage, table,
    calendar, clipboard, gavel, ballot, exam, stopSign, wrench, sticky, logBook, megaphone, sectorD, sector, RX, RFY, RLAB, REVX, seat, tint };
})();
